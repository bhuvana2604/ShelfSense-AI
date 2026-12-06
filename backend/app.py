
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
import json

app = FastAPI(title="ShelfSense AI")

# =====================================
# CORS CONFIGURATION
# =====================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# =====================================
# PROJECT FOLDERS
# =====================================

PROJECT_DIR = Path(__file__).resolve().parent.parent

DATA_DIR = PROJECT_DIR / "data"

SCENES_DIR = DATA_DIR / "scenes"
QUESTIONS_DIR = DATA_DIR / "questions"
GROUND_TRUTH_DIR = DATA_DIR / "ground_truth"
RESULTS_DIR = PROJECT_DIR / "results"

# =====================================
# SERVE SCENE IMAGES
# =====================================

if not SCENES_DIR.exists():
    raise RuntimeError(f"Scenes folder not found: {SCENES_DIR}")

app.mount(
    "/scenes",
    StaticFiles(directory=str(SCENES_DIR)),
    name="scenes"
)

# =====================================
# HELPER FUNCTION
# =====================================

def read_json(file_path):
    if not file_path.exists():
        return None

    with open(file_path, "r", encoding="utf-8") as file:
        return json.load(file)


# =====================================
# HOME API
# =====================================

@app.get("/")
def home():
    return {
        "message": "Welcome to ShelfSense AI!",
        "status": "Backend is running"
    }


# =====================================
# GET ALL SCENES
# =====================================

@app.get("/api/scenes")
def get_scenes():
    scenes = []

    for image_file in sorted(SCENES_DIR.iterdir()):

        if image_file.suffix.lower() not in [
            ".png", ".jpg", ".jpeg", ".webp"
        ]:
            continue

        json_file = image_file.with_suffix(".json")

        metadata = read_json(json_file) or {}

        scenes.append({
            "image": image_file.name,
            "image_url": f"/scenes/{image_file.name}",
            "metadata": metadata
        })

    return {
        "total_scenes": len(scenes),
        "scenes": scenes
    }


# =====================================
# GET QUESTIONS FOR A SCENE
# =====================================

@app.get("/api/scenes/{scene_id}/questions")
def get_scene_questions(scene_id: str):

    if Path(scene_id).name != scene_id:
        raise HTTPException(
            status_code=400,
            detail="Invalid scene ID"
        )

    filename = f"{scene_id}_questions.json"

    file_path = QUESTIONS_DIR / filename

    data = read_json(file_path)

    if data is None:
        raise HTTPException(
            status_code=404,
            detail=f"Questions not found for {scene_id}"
        )

    if isinstance(data, list):
        questions = data

    elif isinstance(data, dict):
        questions = data.get("questions", [])

    else:
        questions = []

    return {
        "scene_id": scene_id,
        "total_questions": len(questions),
        "questions": questions
    }


# =====================================
# GET GROUND-TRUTH ANSWERS
# =====================================

@app.get("/api/scenes/{scene_id}/ground-truth")
def get_scene_ground_truth(scene_id: str):

    if Path(scene_id).name != scene_id:
        raise HTTPException(
            status_code=400,
            detail="Invalid scene ID"
        )

    filename = f"{scene_id}_answers.json"

    file_path = GROUND_TRUTH_DIR / filename

    data = read_json(file_path)

    if data is None:
        raise HTTPException(
            status_code=404,
            detail=f"Ground-truth answers not found for {scene_id}"
        )

    return data


# =====================================
# EVALUATION RESULTS
# =====================================

@app.get("/api/scenes/{scene_id}/evaluation")
def get_scene_evaluation(scene_id: str):
    evaluation_file = RESULTS_DIR / f"{scene_id}_evaluation.json"

    if not evaluation_file.exists():
        raise HTTPException(
            status_code=404,
            detail="Evaluation results not found"
        )

    return read_json(evaluation_file)

print("ShelfSense AI backend configuration loaded.")
print(f"Scenes folder: {SCENES_DIR}")
print(f"Questions folder: {QUESTIONS_DIR}")
print(f"Ground truth folder: {GROUND_TRUTH_DIR}")
print(f"Evaluation folder: {RESULTS_DIR}")
