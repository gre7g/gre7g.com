"""Check if all source files have been properly formatted"""

import os
from pathlib import Path
from subprocess import check_call
import sys
from unittest import TestCase

from constants import CONSTANTS


class TestBlack(TestCase):
    """Check if all source files have been properly formatted"""

    def test_code_is_blackened(self):
        """Check if all source files have been properly formatted"""

        # Run from the repo root so black picks up [tool.black] settings from pyproject.toml
        root_path = Path(__file__).resolve().parents[2]
        os.chdir(str(root_path))

        # check_call raises CalledProcessError (failing the test) if any file would be reformatted
        for path in [CONSTANTS.PATHS.SCRIPTS, CONSTANTS.PATHS.SOURCE, CONSTANTS.PATHS.TESTS, CONSTANTS.PATHS.LIB]:
            check_call([sys.executable, "-m", "black", "--check", str(path)])
