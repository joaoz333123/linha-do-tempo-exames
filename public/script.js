// Substitua a função `loadExams()` por:
async function loadExams() {
    const response = await fetch('/api/exams');
    exams = await response.json();
    renderTimeline();
}

// Atualize o evento de submit do formulário:
examForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const newExam = {
        date: document.getElementById("examDate").value,
        type: document.getElementById("examType").value,
        summary: document.getElementById("examSummary").value,
        pdf: "" // Implemente upload depois
    };
    
    // Envia para o backend
    const response = await fetch('/api/exams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newExam)
    });
    
    if (response.ok) {
        loadExams(); // Recarrega a linha do tempo
        modal.style.display = "none";
        examForm.reset();
    }
});
