
const resultDisplay = document.getElementById("result");
const expressionDisplay = document.getElementById("expression");
const historyPanel = document.getElementById("historyPanel");
const historyList = document.getElementById("historyList");

let current = "0";
let previous = null;
let operator = null;
let waitingForNumber = false;
let history = [];

function updateDisplay() {
  resultDisplay.textContent = current;
  expressionDisplay.textContent =
    previous !== null && operator
      ? `${previous} ${operator}`
      : "";
}

function formatNumber(number) {
  if (!Number.isFinite(number)) return "Error";

  const rounded = Number.parseFloat(number.toPrecision(12));
  return String(rounded);
}

function enterNumber(number) {
  if (current === "Error") clearAll();

  if (waitingForNumber) {
    current = number;
    waitingForNumber = false;
  } else {
    current = current === "0" ? number : current + number;
  }

  updateDisplay();
}

function enterDecimal() {
  if (current === "Error") clearAll();

  if (waitingForNumber) {
    current = "0.";
    waitingForNumber = false;
  } else if (!current.includes(".")) {
    current += ".";
  }

  updateDisplay();
}

function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  waitingForNumber = false;
  updateDisplay();
  updateOperatorButtons();
}

function chooseOperator(nextOperator) {
  if (current === "Error") return;

  const inputValue = Number(current);

  if (operator && !waitingForNumber) {
    calculate();
  } else {
    previous = inputValue;
  }

  operator = nextOperator;
  waitingForNumber = true;
  updateDisplay();
  updateOperatorButtons();
}

function calculate() {
  if (operator === null || previous === null || waitingForNumber) {
    return;
  }

  const first = previous;
  const second = Number(current);
  let answer;

  switch (operator) {
    case "+":
      answer = first + second;
      break;
    case "−":
      answer = first - second;
      break;
    case "×":
      answer = first * second;
      break;
    case "÷":
      if (second === 0) {
        current = "Error";
        previous = null;
        operator = null;
        waitingForNumber = true;
        updateDisplay();
        updateOperatorButtons();
        return;
      }
      answer = first / second;
      break;
    default:
      return;
  }

  const expression = `${first} ${operator} ${second}`;
  current = formatNumber(answer);

  history.unshift({
    expression,
    result: current
  });

  if (history.length > 50) history.pop();

  previous = null;
  operator = null;
  waitingForNumber = true;

  expressionDisplay.textContent = expression + " =";
  resultDisplay.textContent = current;
  updateOperatorButtons();
}

function changeSign() {
  if (current === "0" || current === "Error") return;

  current = current.startsWith("-")
    ? current.slice(1)
    : "-" + current;

  updateDisplay();
}

function percentage() {
  if (current === "Error") return;

  current = formatNumber(Number(current) / 100);
  updateDisplay();
}

function deleteLast() {
  if (current === "Error") {
    clearAll();
    return;
  }

  if (waitingForNumber) return;

  current = current.length > 1
    ? current.slice(0, -1)
    : "0";

  if (current === "-") current = "0";

  updateDisplay();
}

function updateOperatorButtons() {
  document.querySelectorAll("[data-operator]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.operator === operator
    );
  });
}

document.querySelector(".keys").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.number !== undefined) {
    enterNumber(button.dataset.number);
  }

  if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
  }

  switch (button.dataset.action) {
    case "clear":
      clearAll();
      break;
    case "sign":
      changeSign();
      break;
    case "percent":
      percentage();
      break;
    case "decimal":
      enterDecimal();
      break;
    case "equals":
      calculate();
      break;
  }
});

document.addEventListener("keydown", event => {
  if (/^[0-9]$/.test(event.key)) {
    enterNumber(event.key);
  } else if (event.key === ".") {
    enterDecimal();
  } else if (event.key === "+") {
    chooseOperator("+");
  } else if (event.key === "-") {
    chooseOperator("−");
  } else if (event.key === "*") {
    chooseOperator("×");
  } else if (event.key === "/") {
    event.preventDefault();
    chooseOperator("÷");
  } else if (event.key === "Enter" || event.key === "=") {
    calculate();
  } else if (event.key === "Escape") {
    clearAll();
  } else if (event.key === "Backspace") {
    deleteLast();
  } else if (event.key === "%") {
    percentage();
  }
});

// History
function renderHistory() {
  if (history.length === 0) {
    historyList.innerHTML =
      '<p class="empty-history">No calculations yet</p>';
    return;
  }

  historyList.replaceChildren();

  history.forEach(item => {
    const row = document.createElement("div");
    row.className = "history-item";

    const expression = document.createElement("div");
    expression.className = "old-expression";
    expression.textContent = item.expression;

    const answer = document.createElement("div");
    answer.className = "old-result";
    answer.textContent = item.result;

    row.append(expression, answer);
    historyList.appendChild(row);
  });
}

document.querySelector(".history-button").addEventListener("click", () => {
  renderHistory();
  historyPanel.classList.remove("hidden");
});

document.getElementById("closeHistory").addEventListener("click", () => {
  historyPanel.classList.add("hidden");
});

document.getElementById("clearHistory").addEventListener("click", () => {
  history = [];
  renderHistory();
});

updateDisplay();

// Register offline support
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch(error => console.log("Offline support error:", error));
  });
}
