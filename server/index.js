const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const app = express();

const examsFilePath = path.join(__dirname, '..', 'exams.json');
let exams = [];

// Função para carregar os exames do JSON
async function loadExams() {
    try {
        const data = await fs.readFile(examsFilePath, 'utf-8');
        exams = JSON.parse(data);
    } catch (error) {
        console.error("Erro ao carregar exams.json:", error);
        // Se o arquivo não existir, começa com uma lista vazia
        exams = [];
    }
}

// Função para salvar os exames no JSON
async function saveExams() {
    try {
        await fs.writeFile(examsFilePath, JSON.stringify(exams, null, 4), 'utf-8');
    } catch (error) {
        console.error("Erro ao salvar exams.json:", error);
    }
}

app.use(cors());
app.use(express.json());

// Servir arquivos estáticos da pasta 'public'
app.use(express.static(path.join(__dirname, '..', 'public')));

// Rota para obter todos os exames
app.get('/api/exams', (req, res) => {
    res.json(exams);
});

// Rota para adicionar um novo exame
app.post('/api/exams', async (req, res) => {
    const newExam = req.body;
    // Adicionar um ID simples (em um app real, use algo mais robusto)
    newExam.id = Date.now();
    exams.push(newExam);
    await saveExams();
    res.status(201).json(newExam);
});

// Carrega os exames ao iniciar o servidor e inicia o servidor
const port = process.env.PORT || 3000;
loadExams().then(() => {
    app.listen(port, () => {
        console.log(`Servidor rodando na porta ${port}`);
    });
});

module.exports = app;
