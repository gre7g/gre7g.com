import json
import logging
import os
from playwright.sync_api import sync_playwright
import re

from constants import CONSTANTS

# Constants:
LOG = logging.getLogger(__name__)
COOKIE_STORAGE = CONSTANTS.PATHS.AUDIT_LOG / "storage.json"
STORY_DATA = CONSTANTS.PATHS.SOURCE / "typescripts" / "story_data.ts"
LOGIN_EMAIL = os.environ.get("PATREON_EMAIL")
LOGIN_PASSWORD = os.environ.get("PATREON_PASSWORD")
SEARCH_URL = re.compile(r'url: "([^"]+)"')

logging.basicConfig(level=logging.INFO)

# Extract URLs from story_data.ts
with STORY_DATA.open("rt", encoding="utf-8") as file_obj:
    urls = SEARCH_URL.findall(file_obj.read())

url = urls[0]

with sync_playwright() as playwright:
    # Launch a browser
    browser = playwright.chromium.launch()
    context = browser.new_context(storage_state=COOKIE_STORAGE if COOKIE_STORAGE.exists() else None)
    page = context.new_page()

    # Check page for a button with text "I am 18+ and want to continue"
    button = page.locator("text=I am 18+ and want to continue")
    if button.count() > 0:
        button.click()

    # Check page for a button with text "Log in"
    button = page.locator("text=Log in")
    if button.count() > 0:
        button.click()

    # Check page for an input field with name "email"
    input_field = page.locator("input[name=email]")
    if input_field.count() > 0:
        input_field.fill(LOGIN_EMAIL)
        page.locator("text=Continue").click()

    # Check page for an input field with the name "current-password"
    input_field = page.locator("input[name=current-password]")
    if input_field.count() > 0:
        input_field.fill(LOGIN_PASSWORD)

        # Find the checkbox input associated with the label text "Remember me" and set it

        page.locator("text=Continue").click()

    page.goto(url)
    print(page.locator("body").inner_html())
    context.storage_state(path=COOKIE_STORAGE)
    browser.close()
