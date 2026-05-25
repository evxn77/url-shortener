from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
import json
import asyncio
from concurrent.futures import ThreadPoolExecutor

from app import crud
from app.database import get_db, get_redis
from app.utils import parse_user_agent, get_location_from_ip, build_short_url
from app.config import settings

router = APIRouter(tags=["Redirect"])
executor = ThreadPoolExecutor(max_workers=4)


@router.get("/{short_code}")
async def redirect_url(short_code: str, request: Request, db: Session = Depends(get_db)):
    redis = get_redis()
    original_url = None

    # Try cache first
    if redis:
        try:
            cached = redis.get(f"url:{short_code}")
            if cached:
                data = json.loads(cached)
                original_url = data.get("original_url")
        except Exception:
            pass

    if not original_url:
        url = crud.get_url_by_code(db, short_code)
        if not url:
            raise HTTPException(status_code=404, detail="Short URL not found")
        if url.is_expired:
            raise HTTPException(status_code=410, detail="This link has expired")
        original_url = url.original_url

        # Cache it
        if redis:
            try:
                redis.setex(
                    f"url:{short_code}",
                    settings.REDIS_CACHE_TTL,
                    json.dumps({"original_url": original_url, "url_id": url.id}),
                )
            except Exception:
                pass

        url_id = url.id
    else:
        cached_data = json.loads(redis.get(f"url:{short_code}")) if redis else {}
        url_obj = crud.get_url_by_code(db, short_code)
        url_id = url_obj.id if url_obj else None

    # Record analytics asynchronously
    if url_id:
        ip = request.client.host if request.client else "unknown"
        ua_string = request.headers.get("user-agent", "")
        referrer = request.headers.get("referer", "")
        ua_data = parse_user_agent(ua_string)

        # Non-blocking location lookup
        loop = asyncio.get_event_loop()
        location = await loop.run_in_executor(executor, get_location_from_ip, ip)

        crud.record_click(
            db,
            url_id=url_id,
            ip_address=ip,
            user_agent=ua_string,
            browser=ua_data["browser"],
            os=ua_data["os"],
            device_type=ua_data["device_type"],
            country=location["country"],
            city=location["city"],
            referrer=referrer,
        )

    return RedirectResponse(url=original_url, status_code=302)
