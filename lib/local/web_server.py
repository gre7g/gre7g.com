import boto3
from dataclasses import dataclass
from http import HTTPStatus
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import json
import logging
from mimetypes import guess_type
import os
from pathlib import Path
import re
from subprocess import check_call
import sys
from threading import Thread
from time import sleep
from urllib.parse import urlsplit

# Constants:
LOG = logging.getLogger(__name__)
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
ROOT_PATH = Path(__file__).parents[2]
LOCAL_CONFIG_PATH = ROOT_PATH / "tests" / "resources" / "config.json"
DIST_PATH = ROOT_PATH / "dist"
ASSETS_PATH = DIST_PATH / "assets"
INDEX_PATH = DIST_PATH / "index.html"
TEST_PATH = ROOT_PATH / "tests" / "typescript" / "assets"
DELAY_SERVER_START = 0.2


class HttpRequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs) -> None:  # type: ignore [no-untyped-def]
        super().__init__(*args, directory=ROOT_PATH, **kwargs)  # noqa

    @staticmethod
    def get_config() -> str:
        with LOCAL_CONFIG_PATH.open("rt") as file_obj:
            config = json.load(file_obj) | {"vacation": os.getenv("VACATION")}
        return json.dumps(config)

    def call_func(self, method: str) -> None:
        content = self.rfile.read(int(self.headers["Content-Length"] or 0))
        parsed = urlsplit(self.path)
        # Call the hacked boto3 library
        response = boto3.resource.call_func(  # type: ignore[attr-defined]
            parsed.path, method, self.headers, content, parsed.query
        )
        if (response["statusCode"] == HTTPStatus.NOT_FOUND) and (method == "get"):
            super().do_GET()
        else:
            self.send_response(response["statusCode"], response.get("message"))
            for key, value in response["headers"].items():
                self.send_header(key, value)
            self.end_headers()
            self.wfile.write(response["body"].encode())

    def do_GET(self) -> None:
        if self.path == "/config.json":
            self.send_response(HTTPStatus.OK, "Success")
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(self.get_config().encode())
        elif self.path.startswith("/test/"):
            path = TEST_PATH / self.path[6:]
            if path.exists():
                self.send_response(HTTPStatus.OK, "Success")
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                with path.open("rb") as file_obj:
                    self.wfile.write(file_obj.read())
            else:
                self.send_response(HTTPStatus.NOT_FOUND, "Not found")
        elif self.path.startswith("/assets/"):
            path = ASSETS_PATH / self.path[8:]
            if path.exists():
                self.send_response(HTTPStatus.OK, "Success")
                content_type, _ = guess_type(path)
                assert content_type
                self.send_header("Content-Type", content_type)
                self.end_headers()
                with path.open("rb") as file_obj:
                    self.wfile.write(file_obj.read())
            else:
                self.send_response(HTTPStatus.NOT_FOUND, "Not found")
        elif (
            self.path.startswith("/static/") or self.path.startswith("/api/") or self.path.startswith("/cold-storage/")
        ):
            self.call_func("get")
        else:
            self.send_response(HTTPStatus.OK, "Success")
            self.send_header("Content-Type", "text/html")
            self.end_headers()
            with INDEX_PATH.open("rb") as file_obj:
                self.wfile.write(file_obj.read())

    def do_POST(self) -> None:
        self.call_func("post")

    def do_DELETE(self) -> None:
        self.call_func("delete")

    def do_PUT(self) -> None:
        self.call_func("put")

    def send_head(self):
        """Handle streaming files (header portion)"""
        # Try to open the file
        path = self.translate_path(self.path)
        if os.path.isdir(path) or ("Range" not in self.headers):
            return super().send_head()

        try:
            file_obj = open(path, "rb")
        except OSError:
            self.send_error(HTTPStatus.NOT_FOUND, "File not found")
            return None

        # Validate the range
        fs = os.fstat(file_obj.fileno())
        size = fs.st_size
        match = re.match(r"bytes=(\d+)-(\d*)", self.headers["Range"])
        if not match:
            file_obj.close()
            return super().send_head()

        start = int(match.group(1))
        end = int(match.group(2)) if match.group(2) else size - 1
        if start >= size or end >= size or start > end:
            file_obj.close()
            self.send_error(HTTPStatus.RANGE_NOT_SATISFIABLE, "Requested Range Not Satisfiable")
            return None

        # Send the headers
        self.send_response(HTTPStatus.PARTIAL_CONTENT)
        self.send_header("Content-type", self.guess_type(path))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(end - start + 1))
        self.end_headers()
        file_obj.seek(start)
        self.range = (start, end)

        # Return the file object
        return file_obj

    def copyfile(self, source, outputfile):
        """Handle streaming files (data portion)"""
        if hasattr(self, "range"):
            start, end = self.range
            remaining = end - start + 1
            while remaining > 0:
                chunk = source.read(min(65536, remaining))
                if not chunk:
                    break
                outputfile.write(chunk)
                remaining -= len(chunk)
            del self.range
        else:
            super().copyfile(source, outputfile)


class QuietThreadingHTTPServer(ThreadingHTTPServer):
    def handle_error(self, request, client_address):
        exc_type, exc_value, _ = sys.exc_info()
        if isinstance(exc_value, (ConnectionResetError, BrokenPipeError, ConnectionAbortedError)):
            return
        super().handle_error(request, client_address)


@dataclass
class WebBrowser:
    port: int

    def run_main_thread(self, user_id: str | None = None) -> None:
        if user_id:
            # Launch chrome as if logged in
            check_call([CHROME, f"http://localhost:{self.port}/?auth={user_id}"])

        # Launch webserver. It's okay if the browser starts a little early... probably.
        QuietThreadingHTTPServer(("", self.port), HttpRequestHandler).serve_forever()

    def launch_daemon(self) -> None:
        httpd = QuietThreadingHTTPServer(("", self.port), HttpRequestHandler)
        thread = Thread(target=httpd.serve_forever, daemon=True)
        thread.start()
        sleep(DELAY_SERVER_START)
