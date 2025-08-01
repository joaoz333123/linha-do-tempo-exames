document.addEventListener('DOMContentLoaded', () => {
    // Dados dos exames (serão carregados da API)
    let exams = [];

    // Elementos da página
    const timeline = document.getElementById("timeline");
    const addExamBtn = document.getElementById("addExamBtn");
    const modal = document.getElementById("modal");
    const closeBtn = document.querySelector(".close");
    const examForm = document.getElementById("examForm");

    // Carrega os exames da API
    async function loadExams() {
        try {
            const response = await fetch("/api/exams");
            if (!response.ok) {
                throw new Error('A resposta da rede não foi ok');
            }
            exams = await response.json();
            renderTimeline();
        } catch (error) {
            console.error('Erro ao carregar exames:', error);
            timeline.innerHTML = '<p>Erro ao carregar os exames. Tente novamente mais tarde.</p>';
        }
    }

    // Renderiza a linha do tempo
    function renderTimeline() {
        timeline.innerHTML = "";
        if (exams.length === 0) {
            timeline.innerHTML = "<p>Nenhum exame encontrado.</p>";
            return;
        }
        // Ordena por data, da mais recente para a mais antiga
        exams.sort((a, b) => new Date(b.date) - new Date(a.date));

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
        // Adiciona um dia à data para corrigir problemas de fuso horário que podem fazer a data "voltar" um dia
        const date = new Date(dateString);
        date.setUTCDate(date.getUTCDate() + 1);
        return date.toLocaleDateString("pt-BR", { timeZone: 'UTC' });
    }

    // Abre o modal para adicionar exame
    addExamBtn.addEventListener("click", () => {
        modal.style.display = "flex";
    });

    // Fecha o modal
    closeBtn.addEventListener("click", () => {
        modal.style.display = "none";
    });

    window.addEventListener("click", (event) => {
        if (event.target == modal) {
            modal.style.display = "none";
        }
    });

    // Submissão do formulário
    examForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const newExam = {
            date: document.getElementById("examDate").value,
            type: document.getElementById("examType").value,
            summary: document.getElementById("examSummary").value,
            pdf: "" // Lidar com upload de arquivos é mais complexo e fica para depois
        };

        try {
            const response = await fetch('/api/exams', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newExam)
            });

            if (response.ok) {
                await loadExams(); // Recarrega a linha do tempo com os dados atualizados
                modal.style.display = "none";
                examForm.reset();
            } else {
                console.error('Falha ao salvar o exame.');
                alert('Não foi possível salvar o exame. Tente novamente.');
            }
        } catch (error) {
            console.error('Erro ao enviar o formulário:', error);
            alert('Ocorreu um erro ao enviar o formulário.');
        }
    });

    // Inicializa a página
    loadExams();
});
