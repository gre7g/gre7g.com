import json
import logging
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, Page
import re

from constants import CONSTANTS

# Constants:
LOG = logging.getLogger(__name__)
DEBUG_PATH = CONSTANTS.PATHS.ROOT / "notes" / "spider_debug"
COOKIE_STORAGE = DEBUG_PATH / "storage.json"
STORY_DATA = CONSTANTS.PATHS.SOURCE / "typescripts" / "story_data.ts"
LOGIN_EMAIL = os.environ.get("PATREON_EMAIL")
LOGIN_PASSWORD = os.environ.get("PATREON_PASSWORD")
SEARCH_URL = re.compile(r'url: "([^"]+)"')


def save_page_html(page: Page, path: Path):
    LOG.info("Saving page HTML to %s", path)
    with path.open("wt", encoding="utf-8") as file_obj:
        file_obj.write(page.locator("body").inner_html())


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
    page.goto(url)
    save_page_html(page, DEBUG_PATH / "initial-page.html")

    # Check page for a button with text "I am 18+ and want to continue"
    button = page.locator("text=I am 18+ and want to continue")
    if button.count() > 0:
        LOG.info("Found 18+ button")
        button.click()
        save_page_html(page, DEBUG_PATH / "18-button.html")

    # Check page for a button with text "Log in"
    button = page.locator("text=Log in")
    if button.count() > 0:
        LOG.info("Found login button")
        button.click()
        save_page_html(page, DEBUG_PATH / "login-button.html")

    # Check page for an input field with name "email"
    input_field = page.locator("input[name=email]")
    if input_field.count() > 0:
        LOG.info("Found email input field")
        input_field.fill(LOGIN_EMAIL)
        page.locator("text=Continue").click()
        save_page_html(page, DEBUG_PATH / "email-filled.html")

    # Check page for an input field with the name "current-password"
    input_field = page.locator("input[name=current-password]")
    if input_field.count() > 0:
        LOG.info("Found password input field")
        input_field.fill(LOGIN_PASSWORD)

        # Find the checkbox input associated with the label text "Remember me" and set it
        page.locator("label:has-text('Remember me') + input").set_checked(True)

        page.locator("text=Continue").click()
        save_page_html(page, DEBUG_PATH / "password-filled.html")

    save_page_html(page, DEBUG_PATH / "end.html")

    # Save cookies and close browser
    context.storage_state(path=COOKIE_STORAGE)
    browser.close()
