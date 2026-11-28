
import json
import os


def save_scene_data(scene_id, boxes):
    scene_data = {
        "scene_id": scene_id,
        "image": f"{scene_id}.png",
        "total_boxes": len(boxes),
        "boxes": boxes
    }

    os.makedirs("data/scenes", exist_ok=True)

    file_path = f"data/scenes/{scene_id}.json"

    with open(file_path, "w") as file:
        json.dump(scene_data, file, indent=4)

    print(f"Scene data saved: {file_path}")


if __name__ == "__main__":

    boxes = [
        {
            "box_id": "B001",
            "color": "red",
            "shelf_number": 1,
            "position": {"x": 140, "y": 80}
        },
        {
            "box_id": "B002",
            "color": "blue",
            "shelf_number": 1,
            "position": {"x": 300, "y": 80}
        },
        {
            "box_id": "B003",
            "color": "green",
            "shelf_number": 1,
            "position": {"x": 460, "y": 80}
        }
    ]

    save_scene_data("scene_001", boxes)
