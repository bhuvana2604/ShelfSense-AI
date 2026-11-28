import random
from PIL import Image, ImageDraw
from scene_data import save_scene_data

WIDTH = 800
HEIGHT = 500

COLORS = ["red", "blue", "green", "yellow"]

SHELF_POSITIONS = [150, 270, 390]

# Available box positions on each shelf
SLOTS = [
    (130, 80), (260, 80), (390, 80), (520, 80),
    (130, 200), (260, 200), (390, 200), (520, 200),
    (130, 320), (260, 320), (390, 320), (520, 320)
]


def generate_scene(scene_number):

    scene_id = f"scene_{scene_number:03d}"

    image = Image.new("RGB", (WIDTH, HEIGHT), "#f2f2f2")
    draw = ImageDraw.Draw(image)

    # Warehouse background
    draw.rectangle(
        (50, 40, 750, 460),
        fill="#e8e8e8",
        outline="#333333",
        width=4
    )

    # Draw shelves
    for y in SHELF_POSITIONS:
        draw.rectangle(
            (100, y, 700, y + 12),
            fill="#555555"
        )

    # Randomly select box positions
    number_of_boxes = random.randint(4, 10)
    selected_slots = random.sample(SLOTS, number_of_boxes)

    boxes = []

    for index, (x, y) in enumerate(selected_slots, start=1):

        color = random.choice(COLORS)

        # Determine shelf number
        if y == 80:
            shelf_number = 1
        elif y == 200:
            shelf_number = 2
        else:
            shelf_number = 3

        box = {
            "box_id": f"B{index:03d}",
            "color": color,
            "shelf_number": shelf_number,
            "position": {
                "x": x,
                "y": y
            }
        }

        boxes.append(box)

        # Draw box
        draw.rectangle(
            (x, y, x + 80, y + 60),
            fill=color,
            outline="black",
            width=2
        )

        # Draw box ID
        text_color = "black" if color == "yellow" else "white"

        draw.text(
            (x + 15, y + 22),
            box["box_id"],
            fill=text_color
        )

    # Save image
    image.save(f"data/scenes/{scene_id}.png")

    # Save matching JSON
    save_scene_data(scene_id, boxes)

    print(f"{scene_id} generated with {number_of_boxes} boxes")


if __name__ == "__main__":

    for number in range(1, 11):
        generate_scene(number)

    print("\nAll 10 warehouse scenes generated successfully!")