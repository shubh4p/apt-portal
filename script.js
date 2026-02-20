/* =====================================================
   GLOBAL STATE & INITIALIZATION
===================================================== */
let questions = [];
let currentQuestion = 0;
let userAnswers = [];

document.addEventListener("DOMContentLoaded", () => {
  displayUsername();
  applySavedTheme();

  // Initialize Quiz Engine if on the Quiz page
  if (document.getElementById("questionText")) {
    initQuiz();
    
    // ATTACH BUTTON LISTENERS (Fixes non-working buttons)
    const nextBtn = document.getElementById('nextBtn');
    const prevBtn = document.getElementById('prevBtn');
    
    if (nextBtn) nextBtn.onclick = () => changeQuestion(1);
    if (prevBtn) prevBtn.onclick = () => changeQuestion(-1);
  }

  // Initialize Results Dashboard if on the Result page
  if (document.getElementById("resultDashboard")) {
    renderResultDashboard();
  }
});

/* =====================================================
   USER & NAVIGATION
===================================================== */
function displayUsername() {
  const username = localStorage.getItem("username");
  const display = document.getElementById("usernameDisplay");
  if (display && username) {
    display.innerText = username;
  }
}

function logout() {
  localStorage.removeItem("username");
  localStorage.removeItem("adminLoggedIn");
  window.location.href = "login.html";
}

// Redirects to Test Selection instead of directly to quiz
function startQuiz(company, section) {
  localStorage.setItem("currentCompany", company);
  localStorage.setItem("currentSection", section);
  window.location.href = "test-select.html"; 
}

/* =====================================================
   DARK MODE
===================================================== */
function toggleDarkMode() {
  const body = document.body;
  const isDark = body.getAttribute("data-theme") === "dark";
  body.setAttribute("data-theme", isDark ? "light" : "dark");
  localStorage.setItem("theme", isDark ? "light" : "dark");
}

function applySavedTheme() {
  if (localStorage.getItem("theme") === "dark") {
    document.body.setAttribute("data-theme", "dark");
  }
}

/* =====================================================
   QUIZ ENGINE (Synchronized with Admin)
===================================================== */
function initQuiz() {
  const company = localStorage.getItem("currentCompany");
  const section = localStorage.getItem("currentSection");
  
  // Use getQuestions from questions.js to handle subject mapping
  if (typeof getQuestions === "function") {
    questions = getQuestions(company, section);
  }

  if (!questions || questions.length === 0) {
    document.getElementById("questionText").innerText = "⚠️ No questions found. Add them in Admin Panel!";
    return;
  }

  userAnswers = new Array(questions.length).fill(null);
  generatePalette();
  loadQuestion();
}

function loadQuestion() {
  const q = questions[currentQuestion];
  
  // Update Question UI
  const qNum = document.getElementById("qNum");
  if (qNum) qNum.innerText = currentQuestion + 1;
  
  const qText = document.getElementById("questionText");
  if (qText) qText.innerText = q.text; // Matches 'text' key from Admin

  const optionsDiv = document.getElementById("optionsContainer");
  if (!optionsDiv) return;
  optionsDiv.innerHTML = "";

  // Render Options
  q.options.forEach((opt, index) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    if (userAnswers[currentQuestion] === index) btn.classList.add("selected");
    btn.innerText = opt;
    btn.onclick = () => selectOption(index);
    optionsDiv.appendChild(btn);
  });

  updatePalette();
}

/* =====================================================
   INTERACTIONS
===================================================== */
function selectOption(index) {
  userAnswers[currentQuestion] = index;
  const btns = document.querySelectorAll(".option-btn");
  btns.forEach(b => b.classList.remove("selected"));
  if (btns[index]) btns[index].classList.add("selected");
  updatePalette();
}

function changeQuestion(step) {
  currentQuestion += step;
  if (currentQuestion < 0) currentQuestion = 0;
  
  if (currentQuestion >= questions.length) {
    submitQuiz();
  } else {
    loadQuestion();
  }
}

/* =====================================================
   UI UPDATES (Palette & Progress)
===================================================== */
function generatePalette() {
  const palette = document.getElementById("paletteGrid");
  if (!palette) return;
  palette.innerHTML = "";
  
  questions.forEach((_, i) => {
    const div = document.createElement("div");
    div.className = "palette-num";
    div.innerText = i + 1;
    div.onclick = () => { 
      currentQuestion = i; 
      loadQuestion(); 
    };
    palette.appendChild(div);
  });
}

function updatePalette() {
  const nums = document.querySelectorAll(".palette-num");
  nums.forEach((div, i) => {
    div.classList.remove("current", "answered");
    if (i === currentQuestion) div.classList.add("current");
    if (userAnswers[i] !== null) div.classList.add("answered");
  });
}

/* =====================================================
   SUBMISSION & RESULTS
===================================================== */
function submitQuiz() {
  let score = 0;
  questions.forEach((q, i) => {
    if (userAnswers[i] === q.correct) score++; // Matches 'correct' key from Admin
  });
  
  localStorage.setItem("finalScore", score);
  localStorage.setItem("totalQuestions", questions.length);
  window.location.href = "result.html";
}

function renderResultDashboard() {
  const total = parseInt(localStorage.getItem("totalQuestions")) || 0;
  const correct = parseInt(localStorage.getItem("finalScore")) || 0;
  const wrong = total - correct;
  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;

  const dashboardDiv = document.getElementById("resultDashboard");
  if (!dashboardDiv) return;

  dashboardDiv.innerHTML = `
    <div style="display: flex; justify-content: space-around; flex-wrap: wrap; gap: 20px; margin: 2rem 0;">
      <div class="card" style="width: 150px; padding: 1.5rem;">
        <h2 style="font-size: 2.5rem; color: var(--primary);">${total}</h2>
        <p style="font-weight: 600;">Questions</p>
      </div>
      <div class="card" style="width: 150px; padding: 1.5rem;">
        <h2 style="font-size: 2.5rem; color: var(--success);">${correct}</h2>
        <p style="font-weight: 600;">Correct</p>
      </div>
      <div class="card" style="width: 150px; padding: 1.5rem;">
        <h2 style="font-size: 2.5rem; color: var(--danger);">${wrong}</h2>
        <p style="font-weight: 600;">Wrong</p>
      </div>
      <div class="card" style="width: 150px; padding: 1.5rem;">
        <h2 style="font-size: 2.5rem; color: var(--warning);">${percent}%</h2>
        <p style="font-weight: 600;">Score</p>
      </div>
    </div>
  `;
}