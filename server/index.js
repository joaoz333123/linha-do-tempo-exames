const express = require('express');
const cors = require('cors');
const { saveExam, getExams } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Rota para listar exames
app.get('/api/exams', async (req, res) => {
    try {
        const exams = await getExams();
        res.json(exams);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar exames.' });
    }
});

// Rota para adicionar exame
app.post('/api/exams', async (req, res) => {
    try {
        const newExam = req.body;
        await saveExam(newExam);
        res.status(201).json({ message: 'Exame salvo!' });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao salvar exame.' });
    }
});

module.exports = app;
