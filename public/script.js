document.addEventListener('DOMContentLoaded', () => {
    const timeline = document.getElementById("timeline");
    const addExamBtn = document.getElementById("addExamBtn");
    const modal = document.getElementById("modal");
    const closeBtn = document.querySelector(".close");
    const examForm = document.getElementById("examForm");
    const examPdfInput = document.getElementById("examPdf");
    const searchInput = document.getElementById("searchInput");

    let allExams = []; // Cache para todos os exames

    async function loadExams(searchTerm = '') {
        try {
            const url = searchTerm ? `/api/exams?search=${encodeURIComponent(searchTerm)}` : '/api/exams';
            const response = await fetch(url);
            if (!response.ok) throw new Error('A resposta da rede não foi ok');

            allExams = await response.json();
            renderTimeline(allExams);
        } catch (error) {
            console.error('Erro ao carregar exames:', error);
            timeline.innerHTML = '<p>Erro ao carregar os exames. Tente novamente mais tarde.</p>';
        }
    }

    function renderTimeline(exams) {
        timeline.innerHTML = "";
        if (exams.length === 0) {
            timeline.innerHTML = "<p>Nenhum exame encontrado.</p>";
            return;
        }

        exams.forEach(exam => {
            const examElement = document.createElement("div");
            examElement.className = "timeline-item";

            examElement.innerHTML = `
                <button class="delete-btn" data-id="${exam.id}">&times;</button>
                <h3>${exam.type}</h3>
                <p class="date">📅 ${formatDate(exam.date)}</p>
                <p>${exam.summary}</p>
                ${exam.pdf_path ? `<a href="${exam.pdf_path}" class="pdf-link" target="_blank">🔗 Ver PDF</a>` : ""}
            `;

            timeline.appendChild(examElement);
        });

        // Adicionar event listeners para os novos botões de deletar
        document.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener('click', handleDeleteExam);
        });
    }

    async function handleDeleteExam(event) {
        const examId = event.target.dataset.id;
        if (!confirm('Tem certeza que deseja deletar este exame?')) {
            return;
        }

        try {
            const response = await fetch(`/api/exams/${examId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                loadExams(searchInput.value); // Recarrega a lista
            } else {
                alert('Falha ao deletar o exame.');
            }
        } catch (error) {
            console.error('Erro ao deletar exame:', error);
            alert('Ocorreu um erro ao tentar deletar o exame.');
        }
    }

    function formatDate(dateString) {
        const date = new Date(dateString);
        date.setUTCDate(date.getUTCDate() + 1);
        return date.toLocaleDateString("pt-BR", { timeZone: 'UTC' });
    }

    addExamBtn.addEventListener("click", () => {
        modal.style.display = "flex";
    });

    closeBtn.addEventListener("click", () => {
        modal.style.display = "none";
    });

    window.addEventListener("click", (event) => {
        if (event.target == modal) {
            modal.style.display = "none";
        }
    });

    examForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        let pdfPath = null;
        const pdfFile = examPdfInput.files[0];

        if (pdfFile) {
            const formData = new FormData();
            formData.append('examPdf', pdfFile);

            try {
                const uploadResponse = await fetch('/api/upload', { method: 'POST', body: formData });
                if (!uploadResponse.ok) throw new Error('Falha no upload do PDF.');
                const result = await uploadResponse.json();
                pdfPath = result.filePath;
            } catch (error) {
                console.error('Erro no upload:', error);
                alert('Ocorreu um erro ao enviar o PDF.');
                return;
            }
        }

        const examData = {
            date: document.getElementById("examDate").value,
            type: document.getElementById("examType").value,
            summary: document.getElementById("examSummary").value,
            pdf_path: pdfPath
        };

        try {
            const response = await fetch('/api/exams', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(examData)
            });

            if (response.ok) {
                await loadExams();
                modal.style.display = "none";
                examForm.reset();
            } else {
                alert('Não foi possível salvar o exame.');
            }
        } catch (error) {
            alert('Ocorreu um erro ao enviar o formulário.');
        }
    });

    searchInput.addEventListener('input', (e) => {
        loadExams(e.target.value);
    });

    loadExams();
});
