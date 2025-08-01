// Simulando um banco de dados (em produção, use MongoDB, PostgreSQL, etc.)
let exams = [];

async function getExams() {
    return exams;
}

async function saveExam(exam) {
    exams.push(exam);
    return exam;
}

module.exports = { getExams, saveExam };
