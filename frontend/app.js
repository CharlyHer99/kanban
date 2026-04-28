//const API = "http://localhost:3000/api/tasks";
const API = "/api/tasks";

let editingId = null;

// Cargar tareas
async function loadTasks() {
    const res = await fetch(API);
    const tasks = await res.json();

    tasks.sort((a, b) => a.priority - b.priority);

    document.querySelectorAll(".column").forEach(c => {
        while (c.children.length > 1) {
            c.removeChild(c.lastChild);
        }
    });

    tasks.forEach(t => {
        const div = document.createElement("div");
        div.className = `task ${t.status} priority-${t.priority}`;
        div.className = `task ${t.status}`;

        let priorityText = "";
        let textColorPriority = "";

        if (t.priority == 1) {
            priorityText = "Alta";
            textColorPriority = "Red";
        } else if (t.priority == 2) {
            priorityText = "Media";
            textColorPriority = "orange";
        } else {
            priorityText = "Baja";
            textColorPriority = "Green";
        }

        div.innerHTML = `
            <div class="task-header">
                <b>${t.title}</b>

                <div class="task-menu">
                    <span onclick="editTask(${t.id})"><i class="fa fa-pen"></i></span>
                    <span onclick="deleteTask(${t.id})"><i class="fa fa-trash"></i></span>
                </div>
            </div>

            ${t.description || ""}<br>

            <small>Inicio: ${formatDate(t.start_date)}</small><br>
            <small>Compromiso: ${formatDate(t.due_date)}</small><br>
            <small>Prioridad: <b style="color: ${textColorPriority}">${priorityText}</b></small><br>

            <div class="task-actions">
                <button class="btn-status btn-pending" onclick="changeStatus(${t.id}, 'pending')">P</button>
                <button class="btn-status btn-progress" onclick="changeStatus(${t.id}, 'in_progress')">IP</button>
                <button class="btn-status btn-done" onclick="changeStatus(${t.id}, 'done')">✔</button>
            </div>
        `;

        document.getElementById(t.status).appendChild(div);
    });
}

// Limpiar modal
function closeModal() {
    document.getElementById("modal").style.display = "none";

    document.getElementById("title").value = "";
    document.getElementById("description").value = "";
    document.getElementById("start_date").value = "";
    document.getElementById("due_date").value = "";

    editingId = null;
}
// Modal
function openModal(isEdit = false) {

    document.getElementById("modal").style.display = "flex";

    if (!isEdit) {
        editingId = null;

        document.getElementById("title").value = "";
        document.getElementById("description").value = "";
        document.getElementById("start_date").value = "";
        document.getElementById("due_date").value = "";
        document.getElementById("priority").value = "2";
    }
}


// Crear tarea
async function createTask() {
    const data = {
        title: document.getElementById("title").value,
        description: document.getElementById("description").value,
        start_date: document.getElementById("start_date").value,
        due_date: document.getElementById("due_date").value,
        priority: document.getElementById("priority").value
    };

    if (editingId !== null) {
        // EDITAR
        await fetch(`${API}/edit/${editingId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        editingId = null;

    } else {
        // CREAR
        await fetch(API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
    }

    closeModal();
    loadTasks();
}


function closeModal() {
    document.getElementById("modal").style.display = "none";

    document.getElementById("title").value = "";
    document.getElementById("description").value = "";
    document.getElementById("start_date").value = "";
    document.getElementById("due_date").value = "";
    document.getElementById("priority").value = "2";

    editingId = null;
}

// Formato fecha
function formatDate(date) {
    if (!date) return "";
    return new Date(date).toLocaleDateString();
}

// Cambiar estatus
async function changeStatus(id, status) {
    await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
    });

    loadTasks();
}

// Eliminar tarea
async function deleteTask(id) {
    if (!confirm("¿Eliminar tarea?")) return;

    await fetch(`${API}/${id}`, {
        method: "DELETE"
    });

    loadTasks();
}


// Editar Tarea
async function editTask(id) {
    const res = await fetch(API);
    const tasks = await res.json();

    const task = tasks.find(t => Number(t.id) === Number(id));

    if (!task) {
        console.error("Tarea no encontrada");
        return;
    }

    editingId = id;

    document.getElementById("title").value = task.title;
    document.getElementById("description").value = task.description;
    document.getElementById("start_date").value = task.start_date ? task.start_date.split("T")[0] : "";
    document.getElementById("due_date").value = task.due_date ? task.due_date.split("T")[0] : "";
    document.getElementById("priority").value = task.priority || task.priority;

    openModal(true);

}


// OPCIONES PARA CREAR EL PROYECTO

// Modal
function openProjectModal(isEdit = false) {

    document.getElementById("projectModal").style.display = "flex";

    if (!isEdit) {
        editingId = null;

        document.getElementById("title").value = "";
        document.getElementById("description").value = "";
        document.getElementById("start_date").value = "";
        document.getElementById("due_date").value = "";
        document.getElementById("priority").value = "2";
    }
}

// Limpiar modal
function closeProjectModal() {
    document.getElementById("projectModal").style.display = "none";

    document.getElementById("project_name").value = "";
    document.getElementById("project_desc").value = "";

    editingId = null;
}


// Crear Proyecto
async function createProject() {
    window.alert("Hola");
    // const data = {
    //     title: document.getElementById("title").value,
    //     description: document.getElementById("description").value,
    //     start_date: document.getElementById("start_date").value,
    //     due_date: document.getElementById("due_date").value,
    //     priority: document.getElementById("priority").value
    // };

    // if (editingId !== null) {
    //     // EDITAR
    //     await fetch(`${API}/edit/${editingId}`, {
    //         method: "PUT",
    //         headers: { "Content-Type": "application/json" },
    //         body: JSON.stringify(data)
    //     });

    //     editingId = null;

    // } else {
    //     // CREAR
    //     await fetch(API, {
    //         method: "POST",
    //         headers: { "Content-Type": "application/json" },
    //         body: JSON.stringify(data)
    //     });
    // }

    // closeModal();
    // loadTasks();
}



// Inicial
loadTasks();