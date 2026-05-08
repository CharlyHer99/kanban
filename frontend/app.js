const API = "/api/tasks";
const APIProject = "/api/projects";

let editingId = null;
let editingIdProject = null;
let projectFilterChoices;

/* ================================
   INIT
================================ */
window.onload = async () => {
    await loadProjects(); // primero proyectos
    await loadTasks();    // luego tareas
};

/* ================================
   CHOICES (BUSCADOR DE PROYECTOS)
================================ */
function initProjectFilterSearch() {
    const filter = document.getElementById("filterProject");

    projectFilterChoices = new Choices(filter, {
        searchEnabled: true,
        itemSelectText: '',
        shouldSort: false
    });
}

/* ================================
   LOAD TASKS (FILTRO + AGRUPACIÓN)
================================ */
async function loadTasks() {
    const res = await fetch(API);
    const tasks = await res.json();

    const selectedProject = document.getElementById("filterProject").value;
    const selectedStatus = document.getElementById("filterStatus").value;
    const selectedPriority = document.getElementById("filterPriority").value;

    const board = document.getElementById("board");
    board.innerHTML = "";

    // 🔥 FILTRO MÚLTIPLE
    let filteredTasks = tasks.filter(t => {
        const matchProject =
            selectedProject === "all" ||
            String(t.project_id) === String(selectedProject);

        const matchStatus =
            selectedStatus === "all" ||
            t.status === selectedStatus;

        const matchPriority =
            selectedPriority === "all" ||
            String(t.priority) === String(selectedPriority);

        return matchProject && matchStatus && matchPriority;
    });

    // 🔥 AGRUPAR POR PROYECTO
    if (selectedProject === "all") {
        const grouped = {};

        filteredTasks.forEach(t => {
            const key = t.project_name || "Sin proyecto";
            if (!grouped[key]) grouped[key] = [];
            grouped[key].push(t);
        });

        Object.keys(grouped).forEach(projectName => {
            renderProjectRow(board, projectName, grouped[projectName]);
        });

    } else {
        renderProjectRow(board, null, filteredTasks);
    }
}

/* ================================
   RENDER
================================ */
function getStatusName(status) {
    return {
        pending: "Pendiente",
        in_progress: "En proceso",
        done: "Terminado"
    }[status];
}

function renderProjectRow(board, projectName, tasks) {
    const row = document.createElement("div");
    row.className = "project-row";

    if (projectName) {
        const title = document.createElement("h3");
        title.innerText = projectName;
        row.appendChild(title);
    }

    const columns = document.createElement("div");
    columns.className = "project-columns";

    ["pending", "in_progress", "done"].forEach(status => {
        const col = document.createElement("div");
        col.className = "column";

        const colTitle = document.createElement("h4");
        colTitle.innerText = getStatusName(status);
        col.appendChild(colTitle);

        tasks
            .filter(t => t.status === status)
            .forEach(t => col.appendChild(createTaskElement(t)));

        columns.appendChild(col);
    });

    row.appendChild(columns);
    board.appendChild(row);
}

function createTaskElement(t) {
    const div = document.createElement("div");
    div.className = `task ${t.status}`;

    const colors = { 1: "red", 2: "orange", 3: "green" };
    const labels = { 1: "Alta", 2: "Media", 3: "Baja" };

    div.innerHTML = `
        <div class="task-header">
            <b>${t.title}</b>
            <div class="task-menu">
                <span onclick="editTask(${t.id})"><i class="fa fa-pen"></i></span>
                <span onclick="deleteTask(${t.id})"><i class="fa fa-trash"></i></span>
            </div>
        </div>

        <small>${t.project_name || "Sin proyecto"}</small><br>
        ${t.description || ""}<br>

        <small>Inicio: ${formatDate(t.start_date)}</small><br>
        <small>Compromiso: ${formatDate(t.due_date)}</small><br>

        <small style="color:${colors[t.priority]}">
            ${labels[t.priority]}
        </small>

        <div class="task-actions">
            <button onclick="changeStatus(${t.id}, 'pending')">P</button>
            <button onclick="changeStatus(${t.id}, 'in_progress')">IP</button>
            <button onclick="changeStatus(${t.id}, 'done')">✔</button>
        </div>
    `;

    return div;
}

/* ================================
   TASK CRUD
================================ */
async function createTask() {
    const data = {
        title: title.value,
        description: description.value,
        start_date: start_date.value,
        due_date: due_date.value,
        priority: priority.value,
        project_id: project.value
    };

    if (editingId !== null) {
        await fetch(`${API}/edit/${editingId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        editingId = null;
    } else {
        await fetch(API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
    }

    closeModal();
    loadTasks();
}

async function changeStatus(id, status) {
    await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
    });

    loadTasks();
}

async function deleteTask(id) {
    if (!confirm("¿Eliminar tarea?")) return;

    await fetch(`${API}/${id}`, {
        method: "DELETE"
    });

    loadTasks();
}

async function editTask(id) {
    const res = await fetch(API);
    const tasks = await res.json();

    const task = tasks.find(t => Number(t.id) === Number(id));
    if (!task) return;

    editingId = id;

    title.value = task.title;
    description.value = task.description;
    start_date.value = task.start_date?.split("T")[0] || "";
    due_date.value = task.due_date?.split("T")[0] || "";
    priority.value = task.priority;
    project.value = task.project_id;

    openModal(true);
}

/* ================================
   PROJECTS
================================ */
async function loadProjects() {
    const res = await fetch(APIProject);
    const projects = await res.json();

    const select = document.getElementById("project");
    const filter = document.getElementById("filterProject");

    select.innerHTML = '<option value="">Seleccionar</option>';

    if (projectFilterChoices) {
        projectFilterChoices.destroy();
    }

    filter.innerHTML = '<option value="all">Todos</option>';

    projects.forEach(p => {
        select.innerHTML += `<option value="${p.id}">${p.name}</option>`;
        filter.innerHTML += `<option value="${p.id}">${p.name}</option>`;
    });

    initProjectFilterSearch();
}

async function createProject() {
    const data = {
        project: project_name.value,
        description: project_desc.value
    };

    await fetch(APIProject, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });

    closeProjectModal();
    loadProjects();
}

/* ================================
   MODALS
================================ */
function openModal(isEdit = false) {
    modal.style.display = "flex";

    if (!isEdit) {
        editingId = null;
        title.value = "";
        description.value = "";
        start_date.value = "";
        due_date.value = "";
        priority.value = "2";
        project.value = "";
    }
}

function closeModal() {
    modal.style.display = "none";
}

function openProjectModal() {
    projectModal.style.display = "flex";
}

function closeProjectModal() {
    projectModal.style.display = "none";
}

/* ================================
   UTILS
================================ */
function formatDate(date) {
    if (!date) return "";
    return new Date(date).toLocaleDateString();
}