const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

// 🔥 Servir frontend
app.use(express.static(path.join(__dirname, "../frontend")));

// 🔥 Rutas Proyectos
const projectsRoutes = require("./routes/projects");
app.use("/api/projects", projectsRoutes);


// 🔥 Rutas API
const taskRoutes = require("./routes/tasks");
app.use("/api/tasks", taskRoutes);


// 🔥 Ruta principal (IMPORTANTE)
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

app.listen(3000, () => {
    console.log("Servidor corriendo en http://localhost:3000");
});