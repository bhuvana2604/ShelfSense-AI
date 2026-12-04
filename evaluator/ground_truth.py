import json
import os
def calculate_total_boxes(scene):
    return len(scene["boxes"])


def calculate_color_count(scene, color):
    boxes = scene["boxes"]

    count = sum(
        1 for box in boxes
        if box["color"] == color
    )

    return count


def calculate_shelf_count(scene, shelf_number):
    boxes = scene["boxes"]

    count = sum(
        1 for box in boxes
        if box["shelf_number"] == shelf_number
    )

    return count


def calculate_ground_truth(scene):
    results = []

    boxes = scene["boxes"]

    results.append({
        "question": "How many boxes are present?",
        "correct_answer": calculate_total_boxes(scene)
    })

    colors = ["red", "blue", "green", "yellow"]

    for color in colors:
        results.append({
            "question": f"How many {color} boxes are present?",
            "correct_answer": calculate_color_count(scene, color)
        })

    for shelf in [1, 2, 3]:
        results.append({
            "question": f"How many boxes are on shelf {shelf}?",
            "correct_answer": calculate_shelf_count(scene, shelf)
        })

    return results

import os

output_folder = "data/ground_truth"
os.makedirs(output_folder, exist_ok=True)

for i in range(1, 11):

    filename = f"data/scenes/scene_{i:03}.json"

    with open(filename, "r") as file:
        scene = json.load(file)

    results = calculate_ground_truth(scene)

    output = {
        "scene_id": scene["scene_id"],
        "answers": results
    }

    output_file = f"{output_folder}/scene_{i:03}_answers.json"

    with open(output_file, "w") as file:
        json.dump(output, file, indent=4)

    print(f"Ground truth calculated for scene {i:03}")

print("All ground truth answers saved successfully!")

# Testing GitHub push