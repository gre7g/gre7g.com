import json
import logging
from playwright.sync_api import sync_playwright
import re

from constants import CONSTANTS

# Constants:
LOG = logging.getLogger(__name__)
COOKIE_STORAGE = CONSTANTS.PATHS.AUDIT_LOG / "storage.json"
STORY_DATA = CONSTANTS.PATHS.SOURCE / "typescripts" / "story_data.ts"
SEARCH_URL = re.compile(r'url: "([^"]+)"')

logging.basicConfig(level=logging.INFO)

with STORY_DATA.open("rt", encoding="utf-8") as file_obj:
    urls = SEARCH_URL.findall(file_obj.read())

url = urls[0]

with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    context = browser.new_context(storage_state=COOKIE_STORAGE if COOKIE_STORAGE.exists() else None)
    page = context.new_page()
    page.goto(url)
    print(page.locator("body").inner_html())
    context.storage_state(path=COOKIE_STORAGE)
    browser.close()
