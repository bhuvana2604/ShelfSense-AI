import json
from pathlib import Path

def load_json(path):
    with open(path, "r", encoding="utf-8-sig") as f:
        return json.load(f)

def test_output_exists():
    assert Path("/app/answer.json").exists()

def test_answers_are_correct():
    actual = load_json("/app/answer.json")
    expected = load_json("/tests/ground_truth.json")

    assert actual["scene_id"] == expected["scene_id"]

    actual_answers = actual["answers"]
    expected_answers = expected["answers"]

    assert len(actual_answers) == len(expected_answers) == 8

    actual_map = {
        item["question"]: item["answer"]
        for item in actual_answers
    }

    expected_map = {
        item["question"]: item["correct_answer"]
        for item in expected_answers
    }

    assert len(actual_map) == 8
    assert set(actual_map) == set(expected_map)

    for question, correct_answer in expected_map.items():
        answer = actual_map[question]
        assert type(answer) is int
        assert answer == correct_answer, (
            f"Incorrect answer for: {question}"
        )
