from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from datetime import datetime
from typing import Optional, List
from collections import Counter
import logging

from app import models, schemas
from app.utils import generate_short_code, build_short_url

logger = logging.getLogger(__name__)


def get_url_by_code(db: Session, code: str) -> Optional[models.URL]:
    return (
        db.query(models.URL)
        .filter(
            (models.URL.short_code == code) | (models.URL.custom_alias == code),
            models.URL.is_active == True,
        )
        .first()
    )


def get_url_by_id(db: Session, url_id: int) -> Optional[models.URL]:
    return db.query(models.URL).filter(models.URL.id == url_id).first()


def get_all_urls(
    db: Session,
    page: int = 1,
    page_size: int = 10,
    search: Optional[str] = None,
    active_only: bool = True,
) -> dict:
    query = db.query(models.URL)
    if active_only:
        query = query.filter(models.URL.is_active == True)
    if search:
        query = query.filter(
            models.URL.original_url.contains(search)
            | models.URL.short_code.contains(search)
            | (models.URL.custom_alias != None and models.URL.custom_alias.contains(search))
            | (models.URL.title != None and models.URL.title.contains(search))
        )
    total = query.count()
    items = (
        query.order_by(desc(models.URL.created_at))
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size,
    }


def create_url(db: Session, url_data: schemas.URLCreate, creator_ip: str = None) -> models.URL:
    short_code = generate_short_code()
    while get_url_by_code(db, short_code):
        short_code = generate_short_code()

    if url_data.custom_alias:
        existing = get_url_by_code(db, url_data.custom_alias)
        if existing:
            raise ValueError(f"Custom alias '{url_data.custom_alias}' is already taken")

    db_url = models.URL(
        original_url=str(url_data.original_url),
        short_code=short_code,
        custom_alias=url_data.custom_alias,
        title=url_data.title,
        expires_at=url_data.expires_at,
        creator_ip=creator_ip,
    )
    db.add(db_url)
    db.commit()
    db.refresh(db_url)
    return db_url


def record_click(
    db: Session,
    url_id: int,
    ip_address: str,
    user_agent: str,
    browser: str,
    os: str,
    device_type: str,
    country: str,
    city: str,
    referrer: str = None,
) -> models.Click:
    is_unique = not db.query(models.Click).filter(
        models.Click.url_id == url_id,
        models.Click.ip_address == ip_address,
    ).first()

    click = models.Click(
        url_id=url_id,
        ip_address=ip_address,
        user_agent=user_agent,
        browser=browser,
        os=os,
        device_type=device_type,
        country=country,
        city=city,
        referrer=referrer,
        is_unique=is_unique,
    )
    db.add(click)

    db.query(models.URL).filter(models.URL.id == url_id).update(
        {"total_clicks": models.URL.total_clicks + 1}
    )
    db.commit()
    db.refresh(click)
    return click


def get_analytics(db: Session, url_id: int) -> dict:
    clicks = db.query(models.Click).filter(models.Click.url_id == url_id).all()
    total = len(clicks)
    unique = sum(1 for c in clicks if c.is_unique)

    browsers = dict(Counter(c.browser for c in clicks if c.browser))
    os_stats = dict(Counter(c.os for c in clicks if c.os))
    devices = dict(Counter(c.device_type for c in clicks if c.device_type))
    countries = dict(Counter(c.country for c in clicks if c.country))

    # Clicks over time (last 30 days, grouped by date)
    from collections import defaultdict
    daily = defaultdict(int)
    for c in clicks:
        day = c.clicked_at.strftime("%Y-%m-%d")
        daily[day] += 1
    clicks_over_time = [{"date": k, "clicks": v} for k, v in sorted(daily.items())]

    return {
        "total_clicks": total,
        "unique_clicks": unique,
        "browsers": browsers,
        "os_stats": os_stats,
        "devices": devices,
        "countries": countries,
        "clicks_over_time": clicks_over_time,
    }


def delete_url(db: Session, url_id: int) -> bool:
    url = get_url_by_id(db, url_id)
    if not url:
        return False
    url.is_active = False
    db.commit()
    return True


def get_global_stats(db: Session) -> dict:
    total_urls = db.query(models.URL).filter(models.URL.is_active == True).count()
    total_clicks = db.query(func.sum(models.URL.total_clicks)).scalar() or 0
    unique_clicks = db.query(models.Click).filter(models.Click.is_unique == True).count()
    return {
        "total_urls": total_urls,
        "total_clicks": total_clicks,
        "unique_clicks": unique_clicks,
    }
