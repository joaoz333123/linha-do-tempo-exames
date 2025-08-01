// Dados dos exames (serão carregados do exams.json)
let exams = [];

// Elementos da página
const timeline = document.getElementById("timeline");
const addExamBtn = document.getElementById("addExamBtn");
const modal = document.getElementById("modal");
const closeBtn = document.querySelector(".close");
const examForm = document.getElementById("examForm");

// Carrega os exames do arquivo JSON
async function loadExams() {
    const response = await fetch("exams.json");
    exams = await response.json();
    renderTimeline();
}

// Renderiza a linha do tempo
function renderTimeline() {
    timeline.innerHTML = "";
    exams.sort((a, b) => new Date(b.date) - new Date(a.date)); // Ordena por data
    
    exams.forEach(exam => {
        const examElement = document.createElement("div");
        examElement.className = "timeline-item";
        
        examElement.innerHTML = `
            <h3>${exam.type}</h3>
            <p class="date">📅 ${formatDate(exam.date)}</p>
            <p>${exam.summary}</p>
            ${exam.pdf ? `<a href="${exam.pdf}" class="pdf-link" target="_blank">🔗 Ver PDF</a>` : ""}
        `;
        
        timeline.appendChild(examElement);
    });
}

// Formata a data para DD/MM/AAAA
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR");
}

// Abre o modal para adicionar exame
addExamBtn.addEventListener("click", () => {
    modal.style.display = "flex";
});

// Fecha o modal
closeBtn.addEventListener("click", () => {
    modal.style.display = "none";
});

// Submissão do formulário
examForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const newExam = {
        date: document.getElementById("examDate").value,
        type: document.getElementById("examType").value,
        summary: document.getElementById("examSummary").value,
        pdf: "" // Você pode implementar upload depois
    };
    
    exams.push(newExam);
    renderTimeline();
    modal.style.display = "none";
    examForm.reset();
    
    // Atualiza o JSON (simulação)
    console.log("Novo exame adicionado:", newExam);
    // Em um sistema real, você salvaria no exams.json
});

// Inicializa a página
loadExams();
