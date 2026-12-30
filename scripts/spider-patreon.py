from argparse import ArgumentParser
from bs4 import BeautifulSoup
from dataclasses import dataclass, field
import logging
from pathlib import Path
from playwright.sync_api import sync_playwright, Page
import re
from time import sleep
from urllib.parse import urlsplit

from constants import CONSTANTS
from lib.local.boto3_hack import HackBoto
from lib.local.inventory import PRODUCTS
from lib.local.web_server import WebBrowser

# Constants:
LOG = logging.getLogger(__name__)
DEBUG_PATH = CONSTANTS.PATHS.ROOT / "notes" / "spider_debug"
TYPESCRIPTS = CONSTANTS.PATHS.SOURCE / "typescripts"
PATREON_INDEX = TYPESCRIPTS / "story_data.ts"
WEBSITE_INDEX = TYPESCRIPTS / "breadcrumbs.ts"
SEARCH_PATREON_INDEX = re.compile(r'url: "([^"]+)"')
SEARCH_WEBSITE_INDEX = re.compile(r'path: "([^"]+)"')
SEARCH_HIDDEN = re.compile(r"display\s*:\s*none", re.I)
SHORT_SLEEP_TIME = 200  # 250ms
LONG_SLEEP_TIME = 10  # 10s


@dataclass
class Spider:
    urls: dict[str, Path] = field(default_factory=dict)

    def get_patreon_urls(self):
        with PATREON_INDEX.open("rt", encoding="utf-8") as file_obj:
            for url in SEARCH_PATREON_INDEX.findall(file_obj.read()):
                path: str = urlsplit(url).path
                file_path = CONSTANTS.PATHS.PATREON / path.split("/")[-1]
                if not file_path.exists():
                    self.urls[url] = file_path

    def get_website_urls(self):
        with WEBSITE_INDEX.open("rt", encoding="utf-8") as file_obj:
            for path in SEARCH_WEBSITE_INDEX.findall(file_obj.read()):
                file_path = CONSTANTS.PATHS.SITE / path.split("/")[-1]
                if not file_path.exists():
                    self.urls[f"http://localhost:{CONSTANTS.TESTING.SERVER_PORT}{path}"] = file_path
            for product in PRODUCTS:
                file_path = CONSTANTS.PATHS.SITE / product.listing_path.split("/")[-1]
                if not file_path.exists():
                    self.urls[f"http://localhost:{CONSTANTS.TESTING.SERVER_PORT}{product.listing_path}"] = file_path

    @staticmethod
    def save_page_html(page: Page, path: Path):
        LOG.info("Saving page HTML to %s", path)
        with path.open("wt", encoding="utf-8") as file_obj:
            body = page.locator("body").inner_html()
            soup = BeautifulSoup(body, "html.parser")
            for tag in soup.find_all(style=SEARCH_HIDDEN):
                tag.decompose()
            file_obj.write(str(soup))

    @property
    def storage(self) -> Path:
        return CONSTANTS.PATHS.STORAGE_JSON

    @property
    def storage_if_exists(self) -> Path | None:
        return CONSTANTS.PATHS.STORAGE_JSON if CONSTANTS.PATHS.STORAGE_JSON.exists() else None

    def playwright(self, go_fast: bool = True, logged_in: bool = False):
        with sync_playwright() as playwright:
            # Launch a browser
            browser = playwright.chromium.launch(headless=False)
            context = browser.new_context(storage_state=self.storage_if_exists)
            page = context.new_page()

            for url, file_path in self.urls.items():
                LOG.info("Visiting %s", url)
                page.goto(url)
                if not logged_in:
                    input("Log in now, and hit enter when done")

                sleep_time = SHORT_SLEEP_TIME if go_fast else LONG_SLEEP_TIME
                LOG.info("Waiting %d seconds", sleep_time)
                sleep(sleep_time)

                self.save_page_html(page, file_path)
                logged_in = True
                1 / 0

            # Save cookies and close browser
            context.storage_state(path=self.storage)
            browser.close()


def main():
    logging.basicConfig(level=logging.INFO)
    HackBoto(CONSTANTS.PATHS.TEMPLATE).apply_hack()
    parser = ArgumentParser()
    parser.add_argument("-p", "--patreon", action="store_true", help="Spider Patreon entries")
    parser.add_argument("-w", "--website", action="store_true", help="Spider gre7g.com entries")
    args = parser.parse_args()
    spider = Spider()
    if args.patreon:
        spider.get_patreon_urls()
        if spider.urls:
            spider.playwright(False)
    if args.website:
        WebBrowser(CONSTANTS.TESTING.SERVER_PORT).launch_daemon()
        spider.get_website_urls()
        if spider.urls:
            spider.playwright(logged_in=True)


if __name__ == "__main__":
    main()
