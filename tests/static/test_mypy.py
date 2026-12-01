"""Check static analysis on source code"""

import os
from pathlib import Path
from subprocess import check_call
from unittest import TestCase

from constants import CONSTANTS


class TestMypy(TestCase):
    """Check static analysis on source code"""

    def test_mypy(self):
        """Check static analysis on source code"""

        # Run from the repo root so mypy picks up [tool.mypy] settings (mypy_path, excludes) from pyproject.toml
        root_path = Path(__file__).resolve().parents[2]
        os.chdir(str(root_path))

        # Only the deployed code is type-checked; tests and lib/local are not
        check_call(["mypy", str(CONSTANTS.PATHS.SOURCE), str(CONSTANTS.PATHS.DEPLOY)])
