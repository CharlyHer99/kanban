const sql = require("mssql");
require('dotenv').config();   

// const config = {
//     user: "django",
//     password: "django",
//     server: "localhost",
//     database: "KanbanDB",
//     options: {
//         encrypt: false,
//         trustServerCertificate: true
//     }
// };
const config = {
    user: process.env.usr,
    password: process.env.pwd,
    server: process.env.host,
    database: process.env.db,
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

const pool = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log("Conectado a SQL Server");
        return pool;
    })
    .catch(err => console.log(err));

module.exports = { sql, pool };