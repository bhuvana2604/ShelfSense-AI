
import json
import os
from pathlib import Path

# Project folders
BASE_DIR = Path(__file__).resolve().parent.parent

SCENES_DIR = BASE_DIR / "data" / "scenes"
QUESTIONS_DIR = BASE_DIR / "data" / "questions"

QUESTIONS_DIR.mkdir(parents=True, exist_ok=True)


def generate_questions(scene_data):

    questions = []

    # Read scene information
    metadata = scene_data.get("metadata", scene_data)

    scene_id = metadata.get("scene_id", "unknown")
    image = metadata.get("image", f"{scene_id}.png")
    boxes = metadata.get("boxes", [])

    # Question 1: Total number of boxes
    questions.append({
        "question_id": f"{scene_id}_Q001",
        "scene_id": scene_id,
        "image": image,
        "question": "How many boxes are present in this warehouse scene?",
        "answer": len(boxes),
        "question_type": "count"
    })

    # Question 2: Count boxes by colour
    colors = sorted(set(
        box.get("color", "unknown") for box in boxes
    ))

    for index, color in enumerate(colors, start=2):

        count = sum(
            1 for box in boxes
            if box.get("color") == color
        )

        questions.append({
            "question_id": f"{scene_id}_Q{index:03d}",
            "scene_id": scene_id,
            "image": image,
            "question": f"How many {color} boxes are present?",
            "answer": count,
            "question_type": "color_count"
        })

    # Question: Count boxes on each shelf
    shelves = sorted(set(
        box.get("shelf_number") for box in boxes
        if box.get("shelf_number") is not None
    ))

    for shelf in shelves:

        count = sum(
            1 for box in boxes
            if box.get("shelf_number") == shelf
        )

        questions.append({
            "question_id": f"{scene_id}_S{shelf}",
            "scene_id": scene_id,
            "image": image,
            "question": f"How many boxes are on shelf {shelf}?",
            "answer": count,
            "question_type": "shelf_count"
        })

    # Question: Find each box's position
    for index, box in enumerate(boxes, start=1):

        position = box.get("position", {})

        questions.append({
            "question_id": f"{scene_id}_P{index:03d}",
            "scene_id": scene_id,
            "image": image,
            "question": f"What is the position of box {box.get('box_id')}?",
            "answer": {
                "x": position.get("x"),
                "y": position.get("y")
            },
            "question_type": "position"
        })

    return questions


def main():

    scene_files = sorted(SCENES_DIR.glob("*.json"))

    if not scene_files:
        print("No scene JSON files found!")
        return

    total_questions = 0

    for scene_file in scene_files:

        try:
            with open(scene_file, "r", encoding="utf-8") as file:
                scene_data = json.load(file)

            questions = generate_questions(scene_data)

            output_file = QUESTIONS_DIR / (
                f"{scene_file.stem}_questions.json"
            )

            with open(output_file, "w", encoding="utf-8") as file:
                json.dump(questions, file, indent=4)

            total_questions += len(questions)

            print(
                f"{scene_file.stem}: "
                f"{len(questions)} questions generated"
            )

        except (json.JSONDecodeError, OSError, TypeError) as error:
            print(f"Error processing {scene_file.name}: {error}")

    print("\n------------------------------")
    print("QUESTION GENERATION COMPLETED")
    print("------------------------------")
    print(f"Scenes processed: {len(scene_files)}")
    print(f"Total questions: {total_questions}")
    print(f"Saved in: {QUESTIONS_DIR}")


if __name__ == "__main__":
    main()
