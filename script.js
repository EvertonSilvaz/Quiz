let questions = [];
let currentIndex = 0;
let score = 0;
let userAnswers = [];

const quizTitle = document.getElementById("quiz-title");
const quizSubtitle = document.getElementById("quiz-subtitle");
const progressText = document.getElementById("progress-text");
const scoreText = document.getElementById("score-text");
const progressBar = document.getElementById("progress-bar");
const categoryTag = document.getElementById("category-tag");
const questionText = document.getElementById("question-text");
const codeBlock = document.getElementById("code-block");
const codeContent = document.getElementById("code-content");
const optionsContainer = document.getElementById("options-container");
const feedbackEl = document.getElementById("feedback");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const shuffleBtn = document.getElementById("shuffle-btn");
const quizCard = document.getElementById("quiz-card");
const resultCard = document.getElementById("result-card");
const finalScore = document.getElementById("final-score");
const restartBtn = document.getElementById("restart-btn");

async function loadQuiz() {
  try {
    const response = await fetch("perguntas.json?t=" + Date.now());
    const data = await response.json();
    quizTitle.textContent = data.titulo || "Quiz de Estudo";
    quizSubtitle.textContent = data.descricao || "Base persistente via GitHub Pages";
    questions = data.questoes || [];
    resetState();
    renderQuestion();
  } catch (err) {
    quizSubtitle.textContent = "Erro ao carregar perguntas.json.";
    console.error(err);
  }
}

function resetState() {
  currentIndex = 0;
  score = 0;
  userAnswers = new Array(questions.length).fill(null);
  quizCard.classList.remove("hidden");
  resultCard.classList.add("hidden");
  updateHeader();
}

function updateHeader() {
  const total = questions.length;
  progressText.textContent = `${Math.min(currentIndex + 1, total)} / ${total}`;
  scoreText.textContent = `Acertos: ${score}`;
  const pct = total > 0 ? ((currentIndex + 1) / total) * 100 : 0;
  progressBar.style.width = `${pct}%`;
}

function renderQuestion() {
  if (questions.length === 0) return;
  const q = questions[currentIndex];
  const answeredIndex = userAnswers[currentIndex];

  updateHeader();
  categoryTag.textContent = q.categoria || "Geral";
  questionText.textContent = `${currentIndex + 1}. ${q.pergunta}`;

  if (q.codigo && q.codigo.trim() !== "") {
    codeContent.textContent = q.codigo;
    codeBlock.classList.remove("hidden");
  } else {
    codeBlock.classList.add("hidden");
  }

  optionsContainer.innerHTML = "";
  q.alternativas.forEach((alt, idx) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = alt;

    if (answeredIndex !== null) {
      btn.disabled = true;
      if (idx === q.correta) btn.classList.add("correct");
      if (idx === answeredIndex && idx !== q.correta) btn.classList.add("wrong");
    } else {
      btn.addEventListener("click", () => handleAnswer(idx));
    }

    optionsContainer.appendChild(btn);
  });

  if (answeredIndex !== null) {
    showFeedback(q, answeredIndex === q.correta);
    nextBtn.disabled = false;
  } else {
    feedbackEl.classList.add("hidden");
    nextBtn.disabled = true;
  }

  prevBtn.disabled = currentIndex === 0;
  nextBtn.textContent = currentIndex === questions.length - 1 ? "Finalizar" : "Próxima";
}

function handleAnswer(selectedIndex) {
  if (userAnswers[currentIndex] !== null) return;
  userAnswers[currentIndex] = selectedIndex;
  const q = questions[currentIndex];
  if (selectedIndex === q.correta) {
    score++;
  }
  renderQuestion();
}

function showFeedback(q, isCorrect) {
  feedbackEl.classList.remove("hidden");
  const prefix = isCorrect ? "Correto! " : "Incorreto. ";
  feedbackEl.innerHTML = `<strong>${prefix}</strong>${q.explicacao || ""}`;
}

prevBtn.addEventListener("click", () => {
  if (currentIndex > 0) {
    currentIndex--;
    renderQuestion();
  }
});

nextBtn.addEventListener("click", () => {
  if (currentIndex < questions.length - 1) {
    currentIndex++;
    renderQuestion();
  } else {
    showResults();
  }
});

shuffleBtn.addEventListener("click", () => {
  for (let i = questions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [questions[i], questions[j]] = [questions[j], questions[i]];
  }
  resetState();
  renderQuestion();
});

restartBtn.addEventListener("click", () => {
  resetState();
  renderQuestion();
});

function showResults() {
  quizCard.classList.add("hidden");
  resultCard.classList.remove("hidden");
  const pct = Math.round((score / questions.length) * 100);
  finalScore.textContent = `Você acertou ${score} de ${questions.length} questões (${pct}%).`;
}

loadQuiz();
