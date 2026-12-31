from argparse import ArgumentParser
import asyncio
from bs4 import BeautifulSoup
from dataclasses import dataclass, field
import logging
from pagefind.index import PagefindIndex, IndexConfig
from pathlib import Path
from playwright.async_api import Page, async_playwright
import re
from time import sleep
from urllib.parse import urlsplit

from constants import CONSTANTS
from lib.local.boto3_hack import HackBoto
from lib.local.inventory import PRODUCTS
from lib.local.web_server import WebBrowser

# Constants:
LOG = logging.getLogger(__name__)
TYPESCRIPTS = CONSTANTS.PATHS.SOURCE / "typescripts"
PATREON_INDEX = TYPESCRIPTS / "story_data.ts"
WEBSITE_INDEX = TYPESCRIPTS / "breadcrumbs.ts"
SEARCH_PATREON_INDEX = re.compile(r'url: "([^"]+)"')
SEARCH_WEBSITE_INDEX = re.compile(r'path: "([^"]+)"')
SEARCH_HIDDEN = re.compile(r"display\s*:\s*none", re.I)
LONG_SLEEP_TIME = 10  # 10s


@dataclass
class Spider:
    urls: dict[str, Path] = field(default_factory=dict)

    def get_patreon_urls(self, unfiltered: bool = False):
        self.urls.clear()
        with PATREON_INDEX.open("rt", encoding="utf-8") as file_obj:
            for url in SEARCH_PATREON_INDEX.findall(file_obj.read()):
                path: str = urlsplit(url).path
                file_path = CONSTANTS.PATHS.PATREON / path.split("/")[-1]
                if unfiltered or not file_path.exists():
                    self.urls[url] = file_path

    def get_website_urls(self, unfiltered: bool = False):
        self.urls.clear()
        with WEBSITE_INDEX.open("rt", encoding="utf-8") as file_obj:
            for path in SEARCH_WEBSITE_INDEX.findall(file_obj.read()):
                if path == "/":
                    path = "/index.html"
                parts = path.split("/")
                file_path = CONSTANTS.PATHS.SITE / "-".join(parts[1:])
                if unfiltered or not file_path.exists():
                    self.urls[path] = file_path
            for product in PRODUCTS:
                parts = product.listing_path.split("/")
                if (len(parts) != 4) or (parts[:3] != ["", "shop", "books"]):
                    file_path = CONSTANTS.PATHS.SITE / "-".join(parts[1:])
                    if unfiltered or not file_path.exists():
                        self.urls[path] = file_path

    def get_book_urls(self):
        self.urls = {
            "/shop/books/skeleton-crew": CONSTANTS.PATHS.BOOKS / "skeleton-crew.html",
            "/shop/books/small-world": CONSTANTS.PATHS.BOOKS / "small-world.html",
            "/shop/books/fair-trade": CONSTANTS.PATHS.BOOKS / "fair-trade.html",
            "/shop/books/nobody-left-behind": CONSTANTS.PATHS.BOOKS / "nobody-left-behind.html",
            "/shop/books/reapers-lottery": CONSTANTS.PATHS.BOOKS / "reapers-lottery.html",
            "/shop/books/executioners-gambit": CONSTANTS.PATHS.BOOKS / "executioners-gambit.html",
            "/shop/books/long-way-home": CONSTANTS.PATHS.BOOKS / "long-way-home.html",
            "/shop/books/tales-of-hayven-celestia-1": CONSTANTS.PATHS.BOOKS / "tales-of-hayven-celestia-1.html",
            "/shop/books/tales-of-hayven-celestia-2": CONSTANTS.PATHS.BOOKS / "tales-of-hayven-celestia-2.html",
        }

    @staticmethod
    async def save_page_html(page: Page, path: Path):
        LOG.info("Saving page HTML to %s", path)
        with path.open("wt", encoding="utf-8") as file_obj:
            title = await page.title()
            html = await page.locator("main").inner_html()
            soup = BeautifulSoup(html, "html.parser")
            for tag in soup.find_all(style=SEARCH_HIDDEN):
                tag.decompose()
            file_obj.write(f"<html><head><title>{title}</title></head><body>{soup}</body></html>")

    @property
    def storage(self) -> Path:
        return CONSTANTS.PATHS.STORAGE_JSON

    @property
    def storage_if_exists(self) -> Path | None:
        return CONSTANTS.PATHS.STORAGE_JSON if CONSTANTS.PATHS.STORAGE_JSON.exists() else None

    async def playwright(self, go_fast: bool = True, logged_in: bool = False):
        async with async_playwright() as playwright:
            try:
                # Launch a browser
                browser = await playwright.chromium.launch(headless=False)
                context = await browser.new_context(storage_state=self.storage_if_exists)
                page = await context.new_page()

                for url, file_path in self.urls.items():
                    if url.startswith("/"):
                        url = f"http://localhost:{CONSTANTS.TESTING.SERVER_PORT}{url}"
                    LOG.info("Visiting %s", url)
                    await page.goto(url)
                    if not logged_in:
                        input("Log in now, and hit enter when done")

                    await self.save_page_html(page, file_path)

                    if not go_fast:
                        LOG.info("Waiting %d seconds", LONG_SLEEP_TIME)
                        sleep(LONG_SLEEP_TIME)

                    logged_in = True
            finally:
                # Save cookies and close browser
                await context.storage_state(path=self.storage)
                await browser.close()

    def add_custom_records(self, index: PagefindIndex, encoding: str = "utf-8"):
        promises = []
        for path, file_path in self.urls.items():
            with file_path.open("rt", encoding=encoding) as file_obj:
                soup = BeautifulSoup(file_obj.read(), "html.parser")
                url = f"https://gre7g.com{path}" if path.startswith("/") else path
                title: str = (soup.title.string or path) if soup.title else path
                promises.append(
                    index.add_custom_record(url=url, content=soup.get_text(), language="en", meta={"title": title})
                )
        return promises


async def main():
    logging.basicConfig(level=logging.INFO)
    HackBoto(CONSTANTS.PATHS.TEMPLATE).apply_hack()
    parser = ArgumentParser()
    parser.add_argument("-p", "--patreon", action="store_true", help="Spider Patreon entries")
    parser.add_argument("-w", "--website", action="store_true", help="Spider gre7g.com entries")
    parser.add_argument("-i", "--index", action="store_true", help="Create search index")
    args = parser.parse_args()
    spider = Spider()
    if args.patreon:
        spider.get_patreon_urls()
        if spider.urls:
            await spider.playwright(False)
    if args.website:
        WebBrowser(CONSTANTS.TESTING.SERVER_PORT).launch_daemon()
        spider.get_website_urls()
        if spider.urls:
            await spider.playwright(logged_in=True)
    if args.index:
        config = IndexConfig(output_path=str(CONSTANTS.PATHS.PAGEFIND))
        async with PagefindIndex(config=config) as index:
            promises = []
            spider.get_patreon_urls(True)
            promises.extend(spider.add_custom_records(index))
            spider.get_website_urls(True)
            promises.extend(spider.add_custom_records(index))
            spider.get_book_urls()
            promises.extend(spider.add_custom_records(index, "windows-1252"))
            await asyncio.gather(*promises)


if __name__ == "__main__":
    asyncio.run(main())
