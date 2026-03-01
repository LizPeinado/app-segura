const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');

const app = express();
const db = new sqlite3.Database('./database.db');

app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static('public'));

db.run(`
CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    correo TEXT NOT NULL
)
`);

function validarEntrada(nombre, correo) {
    const nombreRegex = /^[a-zA-Z\s]{2,50}$/;
    const correoRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return nombreRegex.test(nombre) && correoRegex.test(correo);
}

app.post('/registro', (req, res) => {
    const { nombre, correo } = req.body;

    if (!validarEntrada(nombre, correo)) {
        return res.send("Datos inválidos.");
    }

    const stmt = db.prepare("INSERT INTO usuarios (nombre, correo) VALUES (?, ?)");
    stmt.run(nombre, correo, function(err) {
        if (err) {
            return res.send("Error al guardar.");
        }
        res.redirect('/');
    });
    stmt.finalize();
});


app.get('/usuarios', (req, res) => {
    db.all("SELECT nombre, correo FROM usuarios", [], (err, rows) => {
        if (err) {
            return res.send("Error al consultar.");
        }

        let html = "<h2>Usuarios</h2><ul>";
        rows.forEach(row => {
            html += `<li>${row.nombre} - ${row.correo}</li>`;
        });
        html += "</ul><a href='/'>Volver</a>";
        res.send(html);
    });
});

app.listen(3000, () => {
    console.log("Servidor en http://localhost:3000");
});