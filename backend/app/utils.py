import shortuuid
import qrcode
import io
import base64
import requests
import logging
from user_agents import parse as ua_parse
from app.config import settings

logger = logging.getLogger(__name__)


def generate_short_code(length: int = 7) -> str:
    return shortuuid.ShortUUID().random(length=length)


def build_short_url(short_code: str) -> str:
    return f"{settings.BASE_URL}/{short_code}"


def parse_user_agent(user_agent_string: str) -> dict:
    try:
        ua = ua_parse(user_agent_string)
        device_type = "desktop"
        if ua.is_mobile:
            device_type = "mobile"
        elif ua.is_tablet:
            device_type = "tablet"
        elif ua.is_bot:
            device_type = "bot"
        return {
            "browser": ua.browser.family,
            "os": ua.os.family,
            "device_type": device_type,
        }
    except Exception:
        return {"browser": "Unknown", "os": "Unknown", "device_type": "desktop"}


def get_location_from_ip(ip: str) -> dict:
    if not ip or ip in ("127.0.0.1", "localhost", "::1"):
        return {"country": "Local", "city": "Local"}
    try:
        response = requests.get(f"{settings.IP_API_URL}/{ip}", timeout=3)
        data = response.json()
        if data.get("status") == "success":
            return {"country": data.get("country", "Unknown"), "city": data.get("city", "Unknown")}
    except Exception as e:
        logger.warning(f"IP lookup failed for {ip}: {e}")
    return {"country": "Unknown", "city": "Unknown"}


def generate_qr_code(url: str) -> str:
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    buffer = io.BytesIO()
    img.save(buffer, format="PNG")
    buffer.seek(0)
    return base64.b64encode(buffer.read()).decode("utf-8")
