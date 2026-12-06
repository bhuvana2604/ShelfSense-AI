
const API_URL = "http://127.0.0.1:8000";

let allScenes = [];


// =====================================
// BACKEND CONNECTION
// =====================================

async function checkBackend() {
    const systemStatus = document.getElementById("systemStatus");

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Backend is not responding");
        }

        const data = await response.json();

        console.log("Backend connected:", data);

        if (systemStatus) {
            systemStatus.textContent = "Online";
        }

        updateSystemStatus("sceneStatus", "Connected");

        addActivity(
            "Backend connected",
            "ShelfSense AI backend is online."
        );

        return true;

    } catch (error) {
        console.error("Backend connection failed:", error);

        if (systemStatus) {
            systemStatus.textContent = "Offline";
        }

        updateSystemStatus("sceneStatus", "Disconnected");

        addActivity(
            "Backend connection failed",
            "Unable to connect to the backend."
        );

        return false;
    }
}


// =====================================
// DASHBOARD HELPERS
// =====================================

function updateCard(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

function updateSystemStatus(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

function addActivity(title, description) {
    const activityList = document.getElementById("activityList");

    if (!activityList) return;

    const item = document.createElement("div");
    item.className = "activity-item";

    const icon = document.createElement("span");
    icon.className = "activity-icon";
    icon.textContent = "✓";

    const content = document.createElement("div");

    const heading = document.createElement("h4");
    heading.textContent = title;

    const paragraph = document.createElement("p");
    paragraph.textContent = description;

    content.append(heading, paragraph);
    item.append(icon, content);

    activityList.prepend(item);
}


// =====================================
// LOAD QUESTIONS FOR A SCENE
// =====================================

async function loadSceneQuestions(sceneId) {
    const response = await fetch(
        `${API_URL}/api/scenes/${encodeURIComponent(sceneId)}/questions`
    );

    if (!response.ok) {
        throw new Error("Unable to load scene questions");
    }

    const data = await response.json();

    if (!Array.isArray(data.questions)) {
        throw new Error("Invalid questions format");
    }

    return data.questions;
}


// =====================================
// DASHBOARD STATISTICS
// =====================================

async function loadDashboardStats(scenes) {
    let totalBoxes = 0;
    let totalQuestions = 0;

    const questionResults = await Promise.allSettled(
        scenes.map(scene => {
            const sceneId = scene.metadata?.scene_id;

            if (!sceneId) {
                return Promise.resolve([]);
            }

            return loadSceneQuestions(sceneId);
        })
    );

    questionResults.forEach(result => {
        if (result.status === "fulfilled") {
            totalQuestions += result.value.length;
        }
    });

    scenes.forEach(scene => {
        const metadata = scene.metadata || {};
        const boxes = metadata.boxes || [];

        totalBoxes += Number(
            metadata.total_boxes ?? boxes.length
        );
    });

    updateCard("totalScenes", scenes.length);
    updateCard("totalQuestions", totalQuestions);
    updateCard("totalBoxes", totalBoxes);

    updateSystemStatus(
        "sceneStatus",
        `${scenes.length} scenes loaded`
    );

    const successfulQuestionFiles = questionResults.filter(
        result => result.status === "fulfilled"
    ).length;

    updateSystemStatus(
        "questionStatus",
        `${successfulQuestionFiles}/${scenes.length} scene files loaded`
    );

    updateSystemStatus(
        "evaluationStatus",
        "Awaiting AI integration"
    );

    addActivity(
        "Dashboard statistics updated",
        `${scenes.length} scenes, ${totalQuestions} questions and ${totalBoxes} boxes loaded.`
    );
}


// =====================================
// SCENE ANALYTICS
// =====================================

function renderSceneAnalytics(scenes) {
    const colorContainer = document.getElementById("colorAnalytics");
    const shelfContainer = document.getElementById("shelfAnalytics");
    const sceneContainer = document.getElementById("sceneAnalytics");

    if (!colorContainer || !shelfContainer || !sceneContainer) {
        return;
    }

    const colors = {
        red: 0,
        blue: 0,
        green: 0,
        yellow: 0
    };

    const shelves = {
        "1": 0,
        "2": 0,
        "3": 0
    };

    const sceneCounts = [];

    scenes.forEach(scene => {
        const metadata = scene.metadata || {};
        const boxes = metadata.boxes || [];

        const sceneColors = {
            red: 0,
            blue: 0,
            green: 0,
            yellow: 0
        };

        boxes.forEach(box => {
            const color = String(box.color || "").toLowerCase();
            const shelf = String(box.shelf_number);

            if (Object.prototype.hasOwnProperty.call(colors, color)) {
                colors[color]++;
                sceneColors[color]++;
            }

            if (Object.prototype.hasOwnProperty.call(shelves, shelf)) {
                shelves[shelf]++;
            }
        });

        sceneCounts.push({
            name: metadata.scene_id || scene.image,
            count: Number(metadata.total_boxes ?? boxes.length),
            colors: sceneColors
        });
    });

    renderBarChart(
        colorContainer,
        colors,
        "boxes",
        {
            red: "#ef5350",
            blue: "#4285f4",
            green: "#34a853",
            yellow: "#fbbc04"
        }
    );

    renderBarChart(
        shelfContainer,
        shelves,
        "boxes",
        {
            "1": "#4285f4",
            "2": "#6366f1",
            "3": "#8b5cf6"
        },
        "Shelf "
    );

    renderSceneComparison(sceneContainer, sceneCounts);

    console.log("Scene analytics updated:", {
        colors,
        shelves,
        sceneCounts
    });
}


// =====================================
// SCENE COMPARISON - ENHANCED
// =====================================

function renderSceneComparison(container, sceneCounts) {
    container.innerHTML = "";

    if (sceneCounts.length === 0) {
        container.textContent = "No scene data available.";
        return;
    }

    const heading = document.createElement("h3");
    heading.textContent = "Warehouse Scene Comparison";
    heading.style.marginBottom = "15px";

    // Total box comparison
    const chartHeading = document.createElement("h4");
    chartHeading.textContent = "Total Boxes per Scene";

    const maxValue = Math.max(
        ...sceneCounts.map(scene => scene.count),
        1
    );

    const chart = document.createElement("div");

    chart.style.display = "flex";
    chart.style.flexDirection = "column";
    chart.style.gap = "12px";
    chart.style.marginBottom = "25px";

    sceneCounts.forEach(scene => {
        const row = document.createElement("div");

        const label = document.createElement("div");

        label.style.display = "flex";
        label.style.justifyContent = "space-between";
        label.style.marginBottom = "5px";
        label.style.fontSize = "13px";
        label.style.fontWeight = "600";

        const name = document.createElement("span");
        name.textContent = scene.name;

        const count = document.createElement("span");
        count.textContent = `${scene.count} boxes`;

        label.append(name, count);

        const track = document.createElement("div");

        track.style.height = "12px";
        track.style.background = "#edf1f8";
        track.style.borderRadius = "20px";
        track.style.overflow = "hidden";

        const bar = document.createElement("div");

        bar.style.height = "100%";
        bar.style.width = `${(scene.count / maxValue) * 100}%`;
        bar.style.background = "#5278ed";
        bar.style.borderRadius = "20px";

        track.appendChild(bar);
        row.append(label, track);
        chart.appendChild(row);
    });

    // Colour distribution comparison table
    const tableHeading = document.createElement("h4");
    tableHeading.textContent = "Colour Distribution by Scene";

    const table = document.createElement("table");
    table.className = "box-table";

    table.innerHTML = `
        <thead>
            <tr>
                <th>Scene</th>
                <th>Red</th>
                <th>Blue</th>
                <th>Green</th>
                <th>Yellow</th>
                <th>Total</th>
            </tr>
        </thead>
        <tbody></tbody>
    `;

    const tbody = table.querySelector("tbody");

    sceneCounts.forEach(scene => {
        const row = document.createElement("tr");

        const values = [
            scene.name,
            scene.colors.red,
            scene.colors.blue,
            scene.colors.green,
            scene.colors.yellow,
            scene.count
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value ?? 0;
            row.appendChild(cell);
        });

        tbody.appendChild(row);
    });

    container.append(
        heading,
        chartHeading,
        chart,
        tableHeading,
        table
    );
}


// =====================================
// REUSABLE BAR CHART
// =====================================

function renderBarChart(container, data, label, colors, prefix = "") {
    container.innerHTML = "";

    const entries = Object.entries(data);

    const maxValue = Math.max(
        ...entries.map(item => item[1]),
        1
    );

    entries.forEach(([name, value]) => {
        const row = document.createElement("div");

        row.style.marginBottom = "20px";

        const heading = document.createElement("div");

        heading.style.display = "flex";
        heading.style.justifyContent = "space-between";
        heading.style.marginBottom = "7px";
        heading.style.fontSize = "14px";
        heading.style.fontWeight = "600";

        const nameLabel = document.createElement("span");
        nameLabel.textContent = prefix + name;

        const valueLabel = document.createElement("span");
        valueLabel.textContent = `${value} ${label}`;

        heading.append(nameLabel, valueLabel);

        const track = document.createElement("div");

        track.style.width = "100%";
        track.style.height = "13px";
        track.style.background = "#edf1f8";
        track.style.borderRadius = "20px";
        track.style.overflow = "hidden";

        const bar = document.createElement("div");

        bar.style.width = `${(value / maxValue) * 100}%`;
        bar.style.height = "100%";
        bar.style.background = colors[name];
        bar.style.borderRadius = "20px";
        bar.style.transition = "width 0.5s ease";

        track.appendChild(bar);
        row.append(heading, track);

        container.appendChild(row);
    });
}


// =====================================
// DISPLAY SCENE CARDS
// =====================================

function displayScenes(scenes) {
    const galleryGrid = document.getElementById("galleryGrid");
    const galleryStatus = document.getElementById("galleryStatus");

    if (!galleryGrid || !galleryStatus) return;

    galleryGrid.innerHTML = "";

    if (scenes.length === 0) {
        galleryGrid.textContent = "No matching scenes found.";
        galleryStatus.textContent = "0 scenes found";
        return;
    }

    scenes.forEach(scene => {
        const metadata = scene.metadata || {};
        const boxes = metadata.boxes || [];

        const card = document.createElement("div");
        card.className = "scene-card";

        const image = document.createElement("img");

        image.src = `${API_URL}${scene.image_url}`;
        image.alt = metadata.scene_id || scene.image;

        const info = document.createElement("div");
        info.className = "scene-card-info";

        const heading = document.createElement("h3");

        heading.textContent =
            metadata.scene_id || scene.image;

        const count = document.createElement("p");

        count.textContent =
            `Total boxes: ${metadata.total_boxes ?? boxes.length}`;

        const instruction = document.createElement("p");
        instruction.textContent = "Click to view scene details";

        info.append(heading, count, instruction);
        card.append(image, info);

        card.addEventListener("click", () => {
            document.querySelectorAll(".scene-card")
                .forEach(item => item.classList.remove("selected"));

            card.classList.add("selected");

            showSceneDetails(scene);
        });

        galleryGrid.appendChild(card);
    });

    galleryStatus.textContent =
        `${scenes.length} scenes found`;
}


// =====================================
// SEARCH AND FILTER SCENES
// =====================================

function filterScenes() {
    const searchValue =
        document.getElementById("sceneSearch")?.value
            .trim()
            .toLowerCase() || "";

    const selectedColor =
        document.getElementById("colorFilter")?.value || "all";

    const selectedShelf =
        document.getElementById("shelfFilter")?.value || "all";

    const filteredScenes = allScenes.filter(scene => {
        const metadata = scene.metadata || {};

        const sceneId = (
            metadata.scene_id || scene.image
        ).toLowerCase();

        const boxes = metadata.boxes || [];

        const matchesSearch =
            sceneId.includes(searchValue);

        const matchesColor =
            selectedColor === "all" ||
            boxes.some(box =>
                String(box.color || "").toLowerCase() === selectedColor
            );

        const matchesShelf =
            selectedShelf === "all" ||
            boxes.some(box =>
                String(box.shelf_number) === selectedShelf
            );

        return matchesSearch && matchesColor && matchesShelf;
    });

    displayScenes(filteredScenes);
}


// =====================================
// LOAD WAREHOUSE SCENES
// =====================================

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

        allScenes = data.scenes || [];

        displayScenes(allScenes);

        renderSceneAnalytics(allScenes);

        await loadDashboardStats(allScenes);
        await loadEvaluationDashboard();

        addActivity(
            "Warehouse scenes loaded",
            `${allScenes.length} warehouse scenes are available.`
        );

    } catch (error) {
        console.error("Scene loading failed:", error);

        if (galleryStatus) {
            galleryStatus.textContent = "Unable to load scenes";
        }

        if (galleryGrid) {
            galleryGrid.textContent =
                "Could not load warehouse scenes.";
        }

        updateCard("totalScenes", "0");
        updateCard("totalQuestions", "0");
        updateCard("totalBoxes", "0");

        updateSystemStatus("sceneStatus", "Unavailable");
        updateSystemStatus("questionStatus", "Unavailable");
        updateSystemStatus("evaluationStatus", "Unavailable");
    }
}


// =====================================
// DISPLAY SCENE DETAILS - ENHANCED
// =====================================

async function showSceneDetails(scene) {
    const panel = document.getElementById("sceneDetails");

    if (!panel) return;

    const metadata = scene.metadata || {};
    const boxes = metadata.boxes || [];
    const sceneId = metadata.scene_id || scene.image;

    panel.innerHTML = "";

    // Scene heading
    const heading = document.createElement("h3");
    heading.textContent = `Scene Details: ${sceneId}`;

    const total = document.createElement("p");

    total.textContent =
        `Total Boxes: ${metadata.total_boxes ?? boxes.length}`;

    total.style.fontWeight = "700";
    total.style.marginBottom = "20px";

    // =====================================
    // SHELF-WISE SUMMARY
    // =====================================

    const shelfHeading = document.createElement("h3");
    shelfHeading.textContent = "Shelf-wise Box Summary";

    const shelfSummary = document.createElement("div");

    shelfSummary.style.display = "grid";
    shelfSummary.style.gridTemplateColumns =
        "repeat(auto-fit, minmax(120px, 1fr))";
    shelfSummary.style.gap = "12px";
    shelfSummary.style.marginBottom = "25px";

    const shelfCounts = {
        "1": 0,
        "2": 0,
        "3": 0
    };

    boxes.forEach(box => {
        const shelf = String(box.shelf_number);

        if (shelfCounts[shelf] !== undefined) {
            shelfCounts[shelf]++;
        }
    });

    Object.entries(shelfCounts).forEach(([shelf, count]) => {
        const card = document.createElement("div");

        card.style.background = "#eef2ff";
        card.style.border = "1px solid #dce5ff";
        card.style.borderRadius = "10px";
        card.style.padding = "15px";
        card.style.textAlign = "center";

        const label = document.createElement("p");
        label.textContent = `Shelf ${shelf}`;
        label.style.marginBottom = "6px";
        label.style.fontWeight = "600";

        const value = document.createElement("h3");
        value.textContent = count;
        value.style.color = "#4361ee";
        value.style.margin = "0";

        card.append(label, value);
        shelfSummary.appendChild(card);
    });

    // =====================================
    // INDIVIDUAL BOX DETAILS
    // =====================================

    const tableHeading = document.createElement("h3");
    tableHeading.textContent = "Individual Box Details";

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

    const colorStyles = {
        red: {
            background: "#fee2e2",
            color: "#b91c1c"
        },
        blue: {
            background: "#dbeafe",
            color: "#1d4ed8"
        },
        green: {
            background: "#dcfce7",
            color: "#15803d"
        },
        yellow: {
            background: "#fef3c7",
            color: "#a16207"
        }
    };

    boxes.forEach(box => {
        const row = document.createElement("tr");

        const idCell = document.createElement("td");
        idCell.textContent = box.box_id ?? "-";

        // Colour badge
        const colorCell = document.createElement("td");
        const badge = document.createElement("span");

        const color = String(box.color || "").toLowerCase();
        const style = colorStyles[color];

        badge.textContent = box.color || "Unknown";

        badge.style.display = "inline-block";
        badge.style.padding = "5px 12px";
        badge.style.borderRadius = "20px";
        badge.style.fontSize = "12px";
        badge.style.fontWeight = "700";
        badge.style.textTransform = "capitalize";

        if (style) {
            badge.style.background = style.background;
            badge.style.color = style.color;
        } else {
            badge.style.background = "#e2e8f0";
            badge.style.color = "#334155";
        }

        colorCell.appendChild(badge);

        const shelfCell = document.createElement("td");
        shelfCell.textContent = box.shelf_number ?? "-";

        const xCell = document.createElement("td");
        xCell.textContent = box.position?.x ?? "-";

        const yCell = document.createElement("td");
        yCell.textContent = box.position?.y ?? "-";

        row.append(
            idCell,
            colorCell,
            shelfCell,
            xCell,
            yCell
        );

        tbody.appendChild(row);
    });

    panel.append(
        heading,
        total,
        shelfHeading,
        shelfSummary,
        tableHeading,
        table
    );

    // =====================================
    // SCENE QUESTIONS
    // =====================================

    const questionHeading = document.createElement("h3");
    questionHeading.textContent = "Scene Questions";

    const questionStatus = document.createElement("p");
    questionStatus.textContent = "Loading questions...";

    const questionList = document.createElement("div");
    questionList.className = "question-list";

    panel.append(
        questionHeading,
        questionStatus,
        questionList
    );

    try {
        const questions = await loadSceneQuestions(sceneId);

        questionStatus.textContent =
            `${questions.length} questions available for this scene`;

        questions.forEach((item, index) => {
            const questionCard = document.createElement("div");

            questionCard.className = "question-card";

            const number = document.createElement("strong");
            number.textContent = `Question ${index + 1}`;

            const question = document.createElement("p");
            question.textContent = item.question;

            questionCard.append(number, question);
            questionList.appendChild(questionCard);
        });

    } catch (error) {
        console.error("Question loading failed:", error);

        questionStatus.textContent =
            "Questions could not be loaded for this scene.";
    }

    panel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// =====================================
// INITIALIZE DASHBOARD
// =====================================

async function initializeDashboard() {
    console.log("Initializing ShelfSense AI...");

    const connected = await checkBackend();

    if (connected) {
        await loadScenes();
    }
}


// =====================================
// EVENT LISTENERS
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    initializeDashboard();

    // Explore button
    const startButton = document.getElementById("startButton");

    if (startButton) {
        startButton.addEventListener("click", () => {
            document.getElementById("gallery").scrollIntoView({
                behavior: "smooth"
            });
        });
    }

    // Search
    const sceneSearch = document.getElementById("sceneSearch");

    if (sceneSearch) {
        sceneSearch.addEventListener("input", filterScenes);
    }

    // Colour filter
    const colorFilter = document.getElementById("colorFilter");

    if (colorFilter) {
        colorFilter.addEventListener("change", filterScenes);
    }

    // Shelf filter
    const shelfFilter = document.getElementById("shelfFilter");

    if (shelfFilter) {
        shelfFilter.addEventListener("change", filterScenes);
    }

});


// =====================================
// EXPORT SCENE REPORT AS CSV
// =====================================

function exportSceneReport() {
    const status = document.getElementById("exportStatus");

    if (!allScenes || allScenes.length === 0) {
        if (status) {
            status.textContent = "No scenes available.";
        }
        return;
    }

    const headers = [
        "Scene ID",
        "Total Boxes",
        "Red Boxes",
        "Blue Boxes",
        "Green Boxes",
        "Yellow Boxes",
        "Shelf 1",
        "Shelf 2",
        "Shelf 3"
    ];

    const rows = allScenes.map(scene => {
        const metadata = scene.metadata || {};
        const boxes = metadata.boxes || [];

        const colors = {
            red: 0,
            blue: 0,
            green: 0,
            yellow: 0
        };

        const shelves = {
            "1": 0,
            "2": 0,
            "3": 0
        };

        boxes.forEach(box => {
            const color = String(box.color || "").toLowerCase();
            const shelf = String(box.shelf_number);

            if (colors[color] !== undefined) {
                colors[color]++;
            }

            if (shelves[shelf] !== undefined) {
                shelves[shelf]++;
            }
        });

        return [
            metadata.scene_id || scene.image,
            metadata.total_boxes ?? boxes.length,
            colors.red,
            colors.blue,
            colors.green,
            colors.yellow,
            shelves["1"],
            shelves["2"],
            shelves["3"]
        ];
    });

    const escapeCSV = value =>
        `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [headers, ...rows]
        .map(row => row.map(escapeCSV).join(","))
        .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "shelfsense_scene_report.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    if (status) {
        status.textContent =
            `Successfully exported ${allScenes.length} scenes!`;
    }

    addActivity(
        "Scene report exported",
        `${allScenes.length} scenes exported as CSV.`
    );
}


// =====================================
// EXPORT BUTTON EVENT LISTENER
// =====================================

document.addEventListener("DOMContentLoaded", () => {
    const exportButton =
        document.getElementById("exportReportButton");

    if (exportButton) {
        exportButton.addEventListener("click", exportSceneReport);
    }
});

// =====================================
// AI EVALUATION DASHBOARD INTEGRATION
// =====================================

async function loadEvaluationDashboard() {
    const summary = document.getElementById("evaluationSummary");
    const sceneList = document.getElementById("evaluationSceneList");

    if (!summary || !sceneList) return;

    try {
        summary.textContent = "Loading evaluation results...";

        const evaluationData = await Promise.all(
            allScenes.map(async (scene) => {
                const sceneId = scene.metadata?.scene_id;

                if (!sceneId) return null;

                const response = await fetch(
                    `${API_URL}/api/scenes/${encodeURIComponent(sceneId)}/evaluation`
                );

                if (!response.ok) {
                    throw new Error(`Evaluation unavailable for ${sceneId}`);
                }

                return await response.json();
            })
        );

        const evaluations = evaluationData.filter(Boolean);

        if (evaluations.length === 0) {
            summary.textContent = "No evaluation results available.";
            return;
        }

        const totalQuestions = evaluations.reduce(
            (sum, item) => sum + Number(item.total_questions || 0), 0
        );

        const correct = evaluations.reduce(
            (sum, item) => sum + Number(item.correct_answers || 0), 0
        );

        const incorrect = evaluations.reduce(
            (sum, item) => sum + Number(item.incorrect_answers || 0), 0
        );

        const accuracy = totalQuestions
            ? (correct / totalQuestions) * 100
            : 0;

        updateCard("totalEvaluated", totalQuestions);
        updateCard("correctAnswers", correct);
        updateCard("incorrectAnswers", incorrect);
        updateCard("accuracy", `${accuracy.toFixed(2)}%`);

        updateSystemStatus(
            "evaluationStatus",
            `${evaluations.length} scenes evaluated`
        );

        summary.innerHTML = `
            <div class="stats">
                <div class="stat-card">
                    <span>Scenes Evaluated</span>
                    <h2>${evaluations.length}</h2>
                </div>
                <div class="stat-card">
                    <span>Total Questions</span>
                    <h2>${totalQuestions}</h2>
                </div>
                <div class="stat-card">
                    <span>Correct Answers</span>
                    <h2>${correct}</h2>
                </div>
                <div class="stat-card">
                    <span>Incorrect Answers</span>
                    <h2>${incorrect}</h2>
                </div>
                <div class="stat-card">
                    <span>Overall Accuracy</span>
                    <h2>${accuracy.toFixed(2)}%</h2>
                </div>
            </div>
            <p><strong>Evaluation type:</strong> Simulated sample evaluation, not real AI model evaluation.</p>
        `;

        sceneList.innerHTML = "<h3>Scene-wise Evaluation Results</h3>";

        evaluations.forEach(item => {
            const card = document.createElement("div");
            card.className = "analytics-card";

            const heading = document.createElement("h3");
            heading.textContent = item.scene_id;

            const stats = document.createElement("p");
            stats.textContent =
                `Questions: ${item.total_questions} | Correct: ${item.correct_answers} | Incorrect: ${item.incorrect_answers} | Accuracy: ${Number(item.accuracy).toFixed(2)}%`;

            const details = document.createElement("details");
            const summaryText = document.createElement("summary");
            summaryText.textContent = "View question-level results";

            details.appendChild(summaryText);

            (item.results || []).forEach((result, index) => {
                const question = document.createElement("p");
                question.textContent =
                    `Q${index + 1}: ${result.question} | Correct answer: ${result.correct_answer} | Sample answer: ${result.sample_ai_answer} | ${result.is_correct ? "Correct" : "Incorrect"}`;

                details.appendChild(question);
            });

            card.append(heading, stats, details);
            sceneList.appendChild(card);
        });

        addActivity(
            "Evaluation results loaded",
            `${evaluations.length} scenes evaluated with ${accuracy.toFixed(2)}% simulated accuracy.`
        );

    } catch (error) {
        console.error("Evaluation loading failed:", error);
        summary.textContent =
            "Could not load evaluation results. Check the backend.";
        updateSystemStatus("evaluationStatus", "Evaluation unavailable");
    }
}
