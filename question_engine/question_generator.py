import json
import os

questions_folder = "data/questions"

os.makedirs(questions_folder, exist_ok=True)

for i in range(1, 11):

    filename = f"data/scenes/scene_{i:03}.json"

    with open(filename, "r") as file:
        scene = json.load(file)

    boxes = scene["boxes"]
    questions = []

    # Total boxes
    questions.append({
        "question": "How many boxes are present?",
        "answer": len(boxes)
    })

    # Colour questions
    colors = ["red", "blue", "green", "yellow"]

    for color in colors:
        count = sum(1 for box in boxes if box["color"] == color)

        questions.append({
            "question": f"How many {color} boxes are present?",
            "answer": count
        })

    # Shelf questions
    for shelf in [1, 2, 3]:
        count = sum(1 for box in boxes if box["shelf_number"] == shelf)

        questions.append({
            "question": f"How many boxes are on shelf {shelf}?",
            "answer": count
        })

    output = {
        "scene_id": scene["scene_id"],
        "questions": questions
    }

    output_file = f"{questions_folder}/scene_{i:03}_questions.json"

    with open(output_file, "w") as file:
        json.dump(output, file, indent=4)

    print(f"Generated questions for scene {i:03}")

print("All questions generated successfully!")