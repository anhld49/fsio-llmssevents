import pytest
from .exec_python import (
    preprocess_code,
)  # Adjust this import based on your actual file organization


def test_empty_input():
    code = ""
    assert preprocess_code(code) == ""


def test_whitespace_input():
    code = "   \n\t"
    assert preprocess_code(code) == ""


def test_valid_expression():
    code = "x = 5\n2 + 3"
    assert preprocess_code(code) == "x = 5\nprint(2 + 3)"


def test_invalid_expression():
    code = "x = 5\ny = x + 2"
    assert preprocess_code(code) == "x = 5\ny = x + 2\nprint(y)"


def test_existing_print_statement():
    code = "x = 10\nprint(x)"
    assert preprocess_code(code) == "x = 10\nprint(x)"


def test_multiline_input():
    code = "x = 1\ny = 2\nz = x + y"
    expected_output = "x = 1\ny = 2\nz = x + y\nprint(z)"
    assert preprocess_code(code) == expected_output
