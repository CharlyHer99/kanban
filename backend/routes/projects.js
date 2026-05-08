const express = require("express");
const router = express.Router();
const { pool } = require("../db");

// Obtener proyectos
router.get("/", async (req, res) => {
    const result = await (await pool).request().query("SELECT * FROM Projects");
    res.json(result.recordset);
});

// Crear proyecto
router.post("/", async (req, res) => {
    const { project, description } = req.body;


    await (await pool).request()
        .input("name", project)
        .input("description", description)
        .query(`
            INSERT INTO Projects (name, description, created_at)
            VALUES (@name, @description, getDate())
        `);

    res.send("Proyecto creado");
});

module.exports = router;