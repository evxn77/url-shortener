from fastapi import APIRouter, Depends, HTTPException, Request, Query
from sqlalchemy.orm import Session
from typing import Optional
import json

from app import crud, schemas
from app.database import get_db, get_redis
from app.utils import build_short_url, generate_qr_code
from app.config import settings

router = APIRouter(prefix="/api/urls", tags=["URLs"])


def url_to_response(url) -> dict:
    return {
        "id": url.id,
        "original_url": url.original_url,
        "short_code": url.short_code,
        "custom_alias": url.custom_alias,
        "short_url": build_short_url(url.effective_short_code),
        "title": url.title,
        "created_at": url.created_at,
        "expires_at": url.expires_at,
        "is_active": url.is_active,
        "total_clicks": url.total_clicks,
        "is_expired": url.is_expired,
    }


@router.post("/", response_model=schemas.URLResponse, status_code=201)
async def create_short_url(
    url_data: schemas.URLCreate,
    request: Request,
    db: Session = Depends(get_db),
):
    creator_ip = request.client.host if request.client else None
    try:
        url = crud.create_url(db, url_data, creator_ip=creator_ip)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return url_to_response(url)


@router.get("/", response_model=schemas.PaginatedURLs)
async def list_urls(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    search: Optional[str] = None,
    db: Session = Depends(get_db),
):
    result = crud.get_all_urls(db, page=page, page_size=page_size, search=search)
    result["items"] = [url_to_response(u) for u in result["items"]]
    return result


@router.get("/stats")
async def global_stats(db: Session = Depends(get_db)):
    return crud.get_global_stats(db)


@router.get("/{url_id}", response_model=schemas.URLResponse)
async def get_url(url_id: int, db: Session = Depends(get_db)):
    url = crud.get_url_by_id(db, url_id)
    if not url:
        raise HTTPException(status_code=404, detail="URL not found")
    return url_to_response(url)


@router.get("/{url_id}/analytics", response_model=schemas.URLWithAnalytics)
async def get_url_analytics(url_id: int, db: Session = Depends(get_db)):
    url = crud.get_url_by_id(db, url_id)
    if not url:
        raise HTTPException(status_code=404, detail="URL not found")
    analytics = crud.get_analytics(db, url_id)
    return {"url": url_to_response(url), "analytics": analytics}


@router.get("/{url_id}/qr")
async def get_qr_code(url_id: int, db: Session = Depends(get_db)):
    url = crud.get_url_by_id(db, url_id)
    if not url:
        raise HTTPException(status_code=404, detail="URL not found")
    short_url = build_short_url(url.effective_short_code)
    qr_base64 = generate_qr_code(short_url)
    return {"short_code": url.effective_short_code, "qr_code_base64": qr_base64}


@router.delete("/{url_id}")
async def delete_url(url_id: int, db: Session = Depends(get_db)):
    redis = get_redis()
    url = crud.get_url_by_id(db, url_id)
    if not url:
        raise HTTPException(status_code=404, detail="URL not found")
    if redis:
        try:
            redis.delete(f"url:{url.effective_short_code}")
        except Exception:
            pass
    success = crud.delete_url(db, url_id)
    return {"success": success, "message": "URL deleted successfully"}
