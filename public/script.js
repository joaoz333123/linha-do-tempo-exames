document.addEventListener('DOMContentLoaded', () => {
    const timeline = document.getElementById("timeline");
    const addExamBtn = document.getElementById("addExamBtn");
    const modal = document.getElementById("modal");
    const closeBtn = document.querySelector(".close");
    const examForm = document.getElementById("examForm");
    const examPdfInput = document.getElementById("examPdf");
    const searchInput = document.getElementById("searchInput");
    const notificationArea = document.getElementById("notification-area");

    let allExams = []; // Cache para todos os exames

    function showNotification(message, isError = true) {
        notificationArea.textContent = message;
        notificationArea.className = isError ? 'error' : 'success';

        // Ocultar após 4 segundos
        setTimeout(() => {
            notificationArea.className = '';
        }, 4000);
    }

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
            // Trata a data como local para evitar problemas de fuso horário com datas 'YYYY-MM-DD'
            const localDate = new Date(exam.date.replace(/-/g, '/'));

            const year = localDate.getFullYear();
            const month = localDate.toLocaleString("pt-BR", { month: 'long' });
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
                    examCard.className = "exam-card";

                    // --- Construção segura do card para evitar XSS ---

                    // Botão de deletar
                    const deleteBtn = document.createElement('button');
                    deleteBtn.className = 'delete-btn';
                    deleteBtn.dataset.id = exam.id;
                    deleteBtn.innerHTML = '&times;'; // Seguro, pois é um caractere HTML e não vem do usuário
                    examCard.appendChild(deleteBtn);

                    // Cabeçalho do card
                    const cardHeader = document.createElement('div');
                    cardHeader.className = 'card-header';
                    const h4 = document.createElement('h4');
                    h4.textContent = exam.type; // Usa textContent para evitar XSS
                    const examDate = document.createElement('span');
                    examDate.className = 'exam-date';
                    examDate.textContent = formatDate(exam.date);
                    cardHeader.appendChild(h4);
                    cardHeader.appendChild(examDate);
                    examCard.appendChild(cardHeader);

                    // Corpo do card
                    const cardBody = document.createElement('div');
                    cardBody.className = 'card-body';
                    const p = document.createElement('p');
                    p.textContent = exam.summary; // Usa textContent para evitar XSS
                    cardBody.appendChild(p);
                    examCard.appendChild(cardBody);

                    // Rodapé do card
                    const cardFooter = document.createElement('div');
                    cardFooter.className = 'card-footer';
                    if (exam.pdf_path) {
                        const pdfLink = document.createElement('a');
                        pdfLink.className = 'pdf-link';
                        pdfLink.href = exam.pdf_path;
                        pdfLink.target = '_blank';
                        pdfLink.textContent = '📄 Ver Anexo';
                        cardFooter.appendChild(pdfLink);
                    } else {
                        const noAttachment = document.createElement('span');
                        noAttachment.textContent = 'Sem anexo';
                        cardFooter.appendChild(noAttachment);
                    }
                    examCard.appendChild(cardFooter);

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
                showNotification('Exame deletado com sucesso!', false);
                loadExams(searchInput.value); // Recarrega a lista
            } else {
                const { error } = await response.json();
                showNotification(error || 'Falha ao deletar o exame.');
            }
        } catch (error) {
            console.error('Erro ao deletar exame:', error);
            showNotification('Ocorreu um erro ao tentar deletar o exame.');
        }
    }

    function formatDate(dateString) {
        // Trata a data como local para evitar problemas de fuso horário
        const localDate = new Date(dateString.replace(/-/g, '/'));
        return localDate.toLocaleDateString("pt-BR");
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
                const result = await uploadResponse.json();
                if (!uploadResponse.ok) {
                    // Usa a mensagem de erro do servidor, se disponível
                    throw new Error(result.error || 'Falha no upload do PDF.');
                }
                pdfPath = result.filePath;
            } catch (error) {
                console.error('Erro no upload:', error);
                showNotification(error.message);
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
                showNotification('Exame salvo com sucesso!', false);
                await loadExams();
                modal.style.display = "none";
                examForm.reset();
            } else {
                const { error } = await response.json();
                showNotification(error || 'Não foi possível salvar o exame.');
            }
        } catch (error) {
            console.error('Erro ao salvar exame:', error);
            showNotification('Ocorreu um erro ao enviar o formulário.');
        }
    });

    // --- Otimização da Busca com Debounce ---
    function debounce(func, delay) {
        let timeoutId;
        return function(...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                func.apply(this, args);
            }, delay);
        };
    }

    const debouncedLoadExams = debounce(loadExams, 300);

    searchInput.addEventListener('input', (e) => {
        debouncedLoadExams(e.target.value);
    });

    // Carga inicial
    loadExams();
});
