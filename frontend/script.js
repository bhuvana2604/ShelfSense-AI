
const API_URL = "http://127.0.0.1:8000";


async function checkBackend() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Backend is not responding");
        }

        const data = await response.json();

        console.log("Backend connected:", data);
        return true;

    } catch (error) {
        console.error("Backend connection failed:", error);
        return false;
    }
}



async function loadScenes() {
    const galleryGrid = document.getElementById("galleryGrid");
    const galleryStatus = document.getElementById("galleryStatus");

    try {
        galleryGrid.textContent = "Loading warehouse scenes...";

        const response = await fetch(`${API_URL}/api/scenes`);

        if (!response.ok) {
            throw new Error("Unable to fetch scenes");
        }

        const data = await response.json();

        console.log("Scenes loaded successfully:", data);

        galleryGrid.innerHTML = "";

        data.scenes.forEach(scene => {

            const metadata = scene.metadata;
            const boxes = metadata.boxes || [];

            // Create scene card
            const card = document.createElement("div");
            card.className = "scene-card";

            // Warehouse image
            const image = document.createElement("img");
            image.src = `${API_URL}${scene.image_url}`;
            image.alt = metadata.scene_id;

            // Card information
            const info = document.createElement("div");
            info.className = "scene-card-info";

            const heading = document.createElement("h3");
            heading.textContent = metadata.scene_id;

            const count = document.createElement("p");
            count.textContent = `Total boxes: ${metadata.total_boxes ?? boxes.length}`;

            const instruction = document.createElement("p");
            instruction.textContent = "Click to view scene details";

            info.appendChild(heading);
            info.appendChild(count);
            info.appendChild(instruction);

            card.appendChild(image);
            card.appendChild(info);

            // Click event
            card.addEventListener("click", () => {

                console.log("Scene clicked:", metadata.scene_id);

                // Highlight selected card
                document.querySelectorAll(".scene-card")
                    .forEach(item => item.classList.remove("selected"));

                card.classList.add("selected");

                // Display selected scene information
                showSceneDetails(scene);
            });

            galleryGrid.appendChild(card);
        });

        galleryStatus.textContent = `${data.total_scenes} scenes loaded`;

    } catch (error) {
        console.error("Scene loading failed:", error);

        galleryStatus.textContent = "Unable to load scenes";
        galleryGrid.textContent = "Could not load warehouse scenes.";
    }
}



function showSceneDetails(scene) {

    const panel = document.getElementById("sceneDetails");

    const metadata = scene.metadata;
    const boxes = metadata.boxes || [];

    // Clear only the details panel.
    // The gallery remains visible.
    panel.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = `Scene Details: ${metadata.scene_id}`;

    const total = document.createElement("p");
    total.textContent = `Total Boxes: ${metadata.total_boxes ?? boxes.length}`;

    const table = document.createElement("table");
    table.className = "box-table";

    table.innerHTML = `
        <thead>
            <tr>
                <th>Box ID</th>
                <th>Color</th>
                <th>Shelf Number</th>
                <th>X Position</th>
                <th>Y Position</th>
            </tr>
        </thead>
        <tbody></tbody>
    `;

    const tbody = table.querySelector("tbody");

    boxes.forEach(box => {

        const row = document.createElement("tr");

        const values = [
            box.box_id,
            box.color,
            box.shelf_number,
            box.position?.x,
            box.position?.y
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value ?? "-";
            row.appendChild(cell);
        });

        tbody.appendChild(row);
    });

    panel.appendChild(heading);
    panel.appendChild(total);
    panel.appendChild(table);

    // Scroll to details without removing the gallery
    panel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}



async function initializeDashboard() {

    console.log("Initializing ShelfSense AI...");

    const connected = await checkBackend();

    if (connected) {
        await loadScenes();
    }
}




document.addEventListener("DOMContentLoaded", initializeDashboard);
