"""
Run this to verify your environment is set up correctly:
    python check_env.py
"""
import sys
import importlib

print(f"Python: {sys.executable}")
print(f"Version: {sys.version}")
print()

required = [
    ("fastapi", "fastapi"),
    ("uvicorn", "uvicorn"),
    ("sqlalchemy", "sqlalchemy"),
    ("pydantic", "pydantic"),
    ("pydantic_settings", "pydantic-settings"),  # common miss
    ("dotenv", "python-dotenv"),
    ("redis", "redis"),
    ("qrcode", "qrcode"),
    ("PIL", "Pillow"),
    ("shortuuid", "shortuuid"),
    ("user_agents", "user-agents"),
    ("aiofiles", "aiofiles"),
    ("requests", "requests"),
]

all_ok = True
for module, package in required:
    try:
        importlib.import_module(module)
        print(f"  ✅  {package}")
    except ImportError:
        print(f"  ❌  {package}  ← MISSING  →  pip install {package}")
        all_ok = False

print()
if all_ok:
    print("All dependencies found. You're good to go!")
else:
    print("Fix missing packages above, then re-run.")
    print()
    print("Make sure your venv is active first:")
    print("  Windows:     venv\\Scripts\\activate")
    print("  Mac/Linux:   source venv/bin/activate")
