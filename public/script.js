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

        // 1. Agrupar exames por ano e mês
        const groupedExams = exams.reduce((acc, exam) => {
            const date = new Date(exam.date);
            // Ajuste de fuso horário para garantir que a data não mude
            date.setUTCDate(date.getUTCDate() + 1);

            const year = date.getUTCFullYear();
            const month = date.toLocaleString("pt-BR", { month: 'long', timeZone: 'UTC' });
            // Capitaliza o nome do mês
            const capitalizedMonth = month.charAt(0).toUpperCase() + month.slice(1);

            if (!acc[year]) {
                acc[year] = {};
            }
            if (!acc[year][capitalizedMonth]) {
                acc[year][capitalizedMonth] = [];
            }
            acc[year][capitalizedMonth].push(exam);
            return acc;
        }, {});

        // Ordenar os anos em ordem decrescente
        const sortedYears = Object.keys(groupedExams).sort((a, b) => b - a);

        // Mapear o nome do mês para um número para ordenação correta
        const monthOrder = { "Janeiro": 1, "Fevereiro": 2, "Março": 3, "Abril": 4, "Maio": 5, "Junho": 6, "Julho": 7, "Agosto": 8, "Setembro": 9, "Outubro": 10, "Novembro": 11, "Dezembro": 12 };

        // 2. Renderizar a timeline agrupada
        for (const year of sortedYears) {
            const yearElement = document.createElement('div');
            yearElement.className = 'year-group';
            yearElement.innerHTML = `<h2 class="year-title">${year}</h2>`;

            const months = groupedExams[year];
            const sortedMonths = Object.keys(months).sort((a, b) => monthOrder[b] - monthOrder[a]);

            for (const month of sortedMonths) {
                const monthElement = document.createElement('div');
                monthElement.className = 'month-group';
                monthElement.innerHTML = `<h3 class="month-title">${month}</h3>`;

                const monthExams = months[month];
                monthExams.forEach(exam => {
                    const examCard = document.createElement("div");
                    examCard.className = "exam-card"; // Nova classe para o card

                    examCard.innerHTML = `
                        <button class="delete-btn" data-id="${exam.id}">&times;</button>
                        <div class="card-header">
                            <h4>${exam.type}</h4>
                            <span class="exam-date">${formatDate(exam.date)}</span>
                        </div>
                        <div class="card-body">
                            <p>${exam.summary}</p>
                        </div>
                        <div class="card-footer">
                            ${exam.pdf_path ? `<a href="${exam.pdf_path}" class="pdf-link" target="_blank">📄 Ver Anexo</a>` : "<span>Sem anexo</span>"}
                        </div>
                    `;
                    monthElement.appendChild(examCard);
                });
                yearElement.appendChild(monthElement);
            }
            timeline.appendChild(yearElement);
        }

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
