const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// O disco do Render será montado em /app/data
const dataDir = process.env.RENDER_DISK_PATH || path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'database.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Erro ao abrir o banco de dados', err.message);
    } else {
        console.log('Conectado ao banco de dados SQLite.');
        db.run(`CREATE TABLE IF NOT EXISTS exams (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,
            type TEXT NOT NULL,
            summary TEXT NOT NULL,
            pdf_path TEXT
        )`, (err) => {
            if (err) {
                console.error('Erro ao criar a tabela', err.message);
            }
        });
    }
});

module.exports = db;
