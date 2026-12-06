#!/bin/bash
set -e

cat > /app/answer.json <<'JSON'
{
  "scene_id": "scene_001",
  "answers": [
    {"question": "How many boxes are present?", "answer": 10},
    {"question": "How many red boxes are present?", "answer": 2},
    {"question": "How many blue boxes are present?", "answer": 3},
    {"question": "How many green boxes are present?", "answer": 5},
    {"question": "How many yellow boxes are present?", "answer": 0},
    {"question": "How many boxes are on shelf 1?", "answer": 2},
    {"question": "How many boxes are on shelf 2?", "answer": 4},
    {"question": "How many boxes are on shelf 3?", "answer": 4}
  ]
}
JSON
