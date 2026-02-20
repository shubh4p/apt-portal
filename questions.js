/* =====================================================
   FIXED UNIVERSAL QUESTIONS DATABASE
===================================================== */
function getQuestions(company, section) {
  // 1. Get the specific Test ID the user clicked in test-select.html
  const activeTestId = localStorage.getItem("currentTestId");
  
  // 2. Load the questions from the Admin database
  const adminData = JSON.parse(localStorage.getItem("customQuestions")) || [];

  // 3. Filter strictly by the linked Test ID
  // This works for TCS, Wipro, Infosys, and Accenture equally.
  const filtered = adminData.filter(q => q.testId === activeTestId);

  console.log(`Loading Test ID: ${activeTestId}. Found: ${filtered.length} questions.`);
  return filtered;
}