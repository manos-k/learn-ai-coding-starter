from sloperator.runner import run_source


def test_multiplication_before_addition():
    result = run_source("hallucinate(1 + 2 * 3)✨")
    assert result.exit_code == 0, result.stderr
    assert result.stdout == "7\n"
