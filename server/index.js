const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const db = require('./database');
const app = express();

app.use(cors());
app.use(express.json());

// --- Configuração de Pastas ---
// A pasta 'data' conterá os uploads e o banco de dados.
const dataDir = process.env.RENDER_DISK_PATH || path.join(__dirname, '..', 'data');
const uploadDir = path.join(dataDir, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// --- Configuração do Multer ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        // Aceitar apenas arquivos PDF
        if (file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(new Error('Tipo de arquivo inválido. Apenas PDFs são permitidos.'), false);
        }
    },
    limits: {
        fileSize: 10 * 1024 * 1024 // Limite de 10MB
    }
});

// Middleware para tratamento de erros do Multer
const handleUpload = (req, res, next) => {
    const uploadSingle = upload.single('examPdf');

    uploadSingle(req, res, function (err) {
        if (err instanceof multer.MulterError) {
            // Erro do Multer (ex: arquivo muito grande)
            return res.status(400).json({ error: `Erro no upload: ${err.message}` });
        } else if (err) {
            // Erro customizado (ex: tipo de arquivo)
            return res.status(400).json({ error: err.message });
        }
        // Se tudo correu bem
        next();
    });
};

// --- Servir Arquivos Estáticos ---
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/uploads', express.static(uploadDir));


// --- Rotas da API ---

// Upload de PDF com tratamento de erro
app.post('/api/upload', handleUpload, (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
    }
    // Retorna o caminho do arquivo para ser salvo no banco de dados
    res.status(201).json({ filePath: `/uploads/${req.file.filename}` });
});

// Obter todos os exames (com busca)
app.get('/api/exams', (req, res) => {
    const searchTerm = req.query.search || '';
    const sql = `
        SELECT * FROM exams
        WHERE type LIKE ? OR summary LIKE ?
        ORDER BY date DESC
    `;
    const params = [`%${searchTerm}%`, `%${searchTerm}%`];

    db.all(sql, params, (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// Adicionar novo exame
app.post('/api/exams', (req, res) => {
    const { date, type, summary, pdf_path } = req.body;
    const sql = `INSERT INTO exams (date, type, summary, pdf_path) VALUES (?, ?, ?, ?)`;
    const params = [date, type, summary, pdf_path];

    db.run(sql, params, function(err) {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        res.status(201).json({ id: this.lastID, ...req.body });
    });
});

// Deletar um exame
app.delete('/api/exams/:id', (req, res) => {
    const { id } = req.params;

    db.get("SELECT pdf_path FROM exams WHERE id = ?", [id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (row && row.pdf_path) {
            // O caminho do arquivo é relativo à pasta de 'uploads'
            const filePath = path.join(uploadDir, path.basename(row.pdf_path));
            fs.unlink(filePath, (unlinkErr) => {
                if (unlinkErr) console.error("Erro ao deletar o arquivo PDF:", unlinkErr);
            });
        }

        db.run('DELETE FROM exams WHERE id = ?', id, function(err) {
            if (err) {
                return res.status(400).json({ error: err.message });
            }
            if (this.changes === 0) {
                return res.status(404).json({ message: "Exame não encontrado." });
            }
            res.status(200).json({ message: 'Exame deletado com sucesso.' });
        });
    });
});


// --- Inicialização do Servidor ---
const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Servidor rodando na porta ${port}`);
});

module.exports = app;
