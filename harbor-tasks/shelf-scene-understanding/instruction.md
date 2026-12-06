# Shelf Scene Understanding

You are given a synthetic warehouse shelf image at:

/app/scene_001.png

Inspect the image and answer all eight questions:

1. How many boxes are present?
2. How many red boxes are present?
3. How many blue boxes are present?
4. How many green boxes are present?
5. How many yellow boxes are present?
6. How many boxes are on shelf 1?
7. How many boxes are on shelf 2?
8. How many boxes are on shelf 3?

Write your answers to /app/answer.json.

Use this exact JSON structure:

{
  "scene_id": "scene_001",
  "answers": [
    {
      "question": "How many boxes are present?",
      "answer": 0
    }
  ]
}

Include all eight questions. Answers must be integers.
Do not include explanations or additional fields.
