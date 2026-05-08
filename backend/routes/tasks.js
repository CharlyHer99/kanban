const express = require("express");
const router = express.Router();
const { pool } = require("../db");

// Obtener tareas
router.get("/", async (req, res) => {
    console.log("🔥 ESTA RUTA SE ESTA EJECUTANDO");

    const result = await (await pool).request().query(`
        SELECT t.*, p.name as project_name 
        FROM Tasks t 
        LEFT JOIN Projects p ON t.project_id = p.id
    `);

    res.json(result.recordset);
});

// Crear tarea
router.post("/", async (req, res) => {
    const { title, description, start_date, due_date, priority, project_id } = req.body;

    await (await pool).request()
        .input("title", title)
        .input("description", description)
        .input("start_date", start_date)
        .input("due_date", due_date)
        .input("priority", priority)
        .input("project_id", project_id)
        .query(`
            INSERT INTO Tasks (title, description, status, start_date, due_date, priority, project_id)
            VALUES (@title, @description, 'pending', @start_date, @due_date, @priority, @project_id)
        `);

    res.send("Tarea creada");
});

// Actualizar estado
router.put("/:id", async (req, res) => {
    const { status } = req.body;

    if(status == 'done'){
        await (await pool).request()
            .input("id", req.params.id)
            .input("status", status)
            .query(`
                UPDATE Tasks SET status=@status, end_date = getdate() WHERE id=@id
        `);
    }else{
        await (await pool).request()
            .input("id", req.params.id)
            .input("status", status)
            .query(`
                UPDATE Tasks SET status=@status WHERE id=@id
            `);
    }


    res.send("Actualizado");
});

// Eliminar tarea
router.delete("/:id", async (req, res) => {
    await (await pool).request()
        .input("id", req.params.id)
        .query("DELETE FROM Tasks WHERE id = @id");

    res.send("Eliminado");
});


// Actualizar tarea
router.put("/edit/:id", async (req, res) => {
    const { title, description, start_date, due_date, priority, project_id } = req.body;

    await (await pool).request()
        .input("id", req.params.id)
        .input("title", title)
        .input("description", description)
        .input("start_date", start_date)
        .input("due_date", due_date)
        .input("priority", priority)
        .input("project_id", project_id)
        .query(`
            UPDATE Tasks
            SET title=@title,
                description=@description,
                start_date=@start_date,
                due_date=@due_date,
                priority=@priority,
                project_id=@project_id
            WHERE id=@id
        `);

    res.send("Actualizado");
});


module.exports = router;