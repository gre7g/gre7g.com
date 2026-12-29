from dataclasses import dataclass, field
import logging
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, Page
import re
from time import sleep
from urllib.parse import urlsplit

from constants import CONSTANTS

# Constants:
LOG = logging.getLogger(__name__)
DEBUG_PATH = CONSTANTS.PATHS.ROOT / "notes" / "spider_debug"
STORY_DATA = CONSTANTS.PATHS.SOURCE / "typescripts" / "story_data.ts"
LOGIN_EMAIL = os.environ.get("PATREON_EMAIL")
LOGIN_PASSWORD = os.environ.get("PATREON_PASSWORD")
SEARCH_URL = re.compile(r'url: "([^"]+)"')
MIN_FILE_SIZE = 8192
SLEEP_TIME = 10  # 10s


class LoggedOutError(Exception):
    pass


@dataclass
class Spider:
    urls: dict[str, Path] = field(default_factory=dict)

    def get_urls(self):
        with STORY_DATA.open("rt", encoding="utf-8") as file_obj:
            for url in SEARCH_URL.findall(file_obj.read()):
                path: str = urlsplit(url).path
                file_path = CONSTANTS.PATHS.PATREON / path.split("/")[-1]
                if file_path.exists():
                    self.urls[url] = file_path

    @staticmethod
    def save_page_html(page: Page, path: Path):
        LOG.info("Saving page HTML to %s", path)
        with path.open("wt", encoding="utf-8") as file_obj:
            body = page.locator("body").inner_html()
            if len(body) < MIN_FILE_SIZE:
                raise LoggedOutError("Page HTML is too small")
            file_obj.write(page.locator("body").inner_html())

    @property
    def storage(self) -> Path :
        return CONSTANTS.PATHS.STORAGE_JSON

    @property
    def storage_if_exists(self) -> Path | None:
        return CONSTANTS.PATHS.STORAGE_JSON if CONSTANTS.PATHS.STORAGE_JSON.exists() else None

    def playwright(self, headless: bool):
        initial = True
        with sync_playwright() as playwright:
            # Launch a browser
            browser = playwright.chromium.launch(headless=headless)
            context = browser.new_context(storage_state=self.storage_if_exists)
            page = context.new_page()

            for url, file_path in self.urls.items():
                LOG.info("Visiting %s", url)
                page.goto(url)
                if initial and not headless:
                    input("Log in now, and hit enter when done")
                initial = False
                self.save_page_html(page, file_path)
                sleep(SLEEP_TIME)

            # Save cookies and close browser
            context.storage_state(path=self.storage)
            browser.close()


def main():
    logging.basicConfig(level=logging.INFO)
    spider = Spider()
    spider.get_urls()
    try:
        spider.playwright(True)
    except LoggedOutError:
        spider.playwright(False)
