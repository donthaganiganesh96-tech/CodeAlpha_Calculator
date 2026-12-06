/* ==========================================
   CALCPRO STUDIO - INTERACTIVE LOGIC
========================================== */

let tokens = [];
let currentInput = "0";
let justEvaluated = false;
let history = JSON.parse(localStorage.getItem("calcpro_history") || "[]");

// DOM Elements
const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const livePreviewEl = document.getElementById("live-preview");
const historyListEl = document.getElementById("history-list");
const historyPanel = document.getElementById("history-panel");
const sciKeypad = document.getElementById("sci-keypad");
const sciToggle = document.getElementById("sci-toggle");
const historyToggle = document.getElementById("history-toggle");
const themeToggle = document.getElementById("theme-toggle");
const copyBtn = document.getElementById("copy-btn");
const clearHistoryBtn = document.getElementById("clear-history");
const toastEl = document.getElementById("toast");

const opSymbols = { "+": "+", "-": "−", "*": "×", "/": "÷" };

function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    setTimeout(() => toastEl.classList.remove("show"), 2000);
}

function formatNumber(num) {
    if (!Number.isFinite(num)) return "Cannot divide by 0";
    const rounded = Math.round(num * 1e10) / 1e10;
    return rounded.toString();
}

// Safe Expression Evaluator (Respects Operator Precedence)
function evaluateTokens(tokenList) {
    if (tokenList.length === 0) return null;
    const nums = [];
    const ops = [];

    const precedence = { "+": 1, "-": 1, "*": 2, "/": 2 };

    function applyOp() {
        const op = ops.pop();
        const b = nums.pop();
        const a = nums.pop();
        if (op === "+") nums.push(a + b);
        if (op === "-") nums.push(a - b);
        if (op === "*") nums.push(a * b);
        if (op === "/") nums.push(b === 0 ? Infinity : a / b);
    }

    for (const token of tokenList) {
        if (typeof token === "number") {
            nums.push(token);
        } else if (token in precedence) {
            while (ops.length && precedence[ops[ops.length - 1]] >= precedence[token]) {
                applyOp();
            }
            ops.push(token);
        }
    }

    while (ops.length) applyOp();
    return nums[0];
}

function updateDisplay() {
    const formattedExp = tokens
        .map(t => (typeof t === "number" ? t : opSymbols[t] || t))
        .join(" ");

    expressionEl.textContent = formattedExp;
    resultEl.textContent = currentInput;

    // Show real-time preview when at least one operator is active
    if (tokens.length >= 2 && currentInput !== "" && !isNaN(Number(currentInput))) {
        const previewVal = evaluateTokens([...tokens, Number(currentInput)]);
        if (previewVal !== null) {
            livePreviewEl.textContent = `= ${formatNumber(previewVal)}`;
            return;
        }
    }
    livePreviewEl.textContent = "";
}

function inputNumber(digit) {
    if (currentInput === "Cannot divide by 0") {
        tokens = [];
        currentInput = "0";
    }

    if (justEvaluated) {
        tokens = [];
        currentInput = digit === "." ? "0." : digit;
        justEvaluated = false;
        updateDisplay();
        return;
    }

    if (digit === ".") {
        if (!currentInput.includes(".")) {
            currentInput += ".";
        }
    } else {
        currentInput = currentInput === "0" ? digit : currentInput + digit;
    }
    updateDisplay();
}

function inputOperator(op) {
    if (currentInput === "Cannot divide by 0") return;

    if (justEvaluated) {
        tokens = [Number(currentInput), op];
        currentInput = "0";
        justEvaluated = false;
        updateDisplay();
        return;
    }

    if (currentInput === "0" && tokens.length >= 2 && typeof tokens[tokens.length - 1] === "string") {
        tokens[tokens.length - 1] = op;
    } else {
        tokens.push(Number(currentInput), op);
        currentInput = "0";
    }
    updateDisplay();
}

function calculateEquals() {
    if (tokens.length < 2) return;
    const fullTokens = [...tokens, Number(currentInput)];
    const expString = fullTokens
        .map(t => (typeof t === "number" ? t : opSymbols[t] || t))
        .join(" ");

    const rawResult = evaluateTokens(fullTokens);
    const finalResult = formatNumber(rawResult);

    if (finalResult !== "Cannot divide by 0") {
        addToHistory(expString, finalResult);
    }

    expressionEl.textContent = `${expString} =`;
    currentInput = finalResult;
    tokens = [];
    livePreviewEl.textContent = "";
    justEvaluated = true;
    resultEl.textContent = currentInput;
}

function clearAll() {
    tokens = [];
    currentInput = "0";
    justEvaluated = false;
    updateDisplay();
}

function backspace() {
    if (justEvaluated || currentInput === "Cannot divide by 0") {
        clearAll();
        return;
    }
    currentInput = currentInput.length > 1 ? currentInput.slice(0, -1) : "0";
    if (currentInput === "-") currentInput = "0";
    updateDisplay();
}

function applyPercent() {
    const val = Number(currentInput);
    if (!isNaN(val)) {
        currentInput = formatNumber(val / 100);
        updateDisplay();
    }
}

function toggleSign() {
    if (currentInput === "0" || currentInput === "Cannot divide by 0") return;
    currentInput = currentInput.startsWith("-") ? currentInput.slice(1) : `-${currentInput}`;
    updateDisplay();
}

function applyScientific(fn) {
    const val = Number(currentInput);
    if (isNaN(val)) return;

    let res;
    if (fn === "sin") res = Math.sin((val * Math.PI) / 180);
    if (fn === "cos") res = Math.cos((val * Math.PI) / 180);
    if (fn === "tan") res = Math.tan((val * Math.PI) / 180);
    if (fn === "sqrt") res = val < 0 ? Infinity : Math.sqrt(val);
    if (fn === "sq") res = val * val;
    if (fn === "pi") res = Math.PI;

    currentInput = formatNumber(res);
    justEvaluated = true;
    updateDisplay();
}

// History Management
function addToHistory(exp, res) {
    history.unshift({ exp, res });
    if (history.length > 15) history.pop();
    localStorage.setItem("calcpro_history", JSON.stringify(history));
    renderHistory();
}

function renderHistory() {
    if (history.length === 0) {
        historyListEl.innerHTML = `<li class="empty-history">No calculations yet</li>`;
        return;
    }

    historyListEl.innerHTML = history
        .map(
            item => `
            <li class="history-item" data-val="${item.res}">
                <div class="h-exp">${item.exp}</div>
                <div class="h-res">= ${item.res}</div>
            </li>
        `
        )
        .join("");

    document.querySelectorAll(".history-item").forEach(el => {
        el.addEventListener("click", () => {
            currentInput = el.dataset.val;
            justEvaluated = true;
            updateDisplay();
            showToast("Loaded from history");
        });
    });
}

// Button Click Listeners
document.querySelectorAll("[data-num]").forEach(btn => {
    btn.addEventListener("click", () => inputNumber(btn.dataset.num));
});

document.querySelectorAll("[data-op]").forEach(btn => {
    btn.addEventListener("click", () => inputOperator(btn.dataset.op));
});

document.querySelectorAll("[data-sci]").forEach(btn => {
    btn.addEventListener("click", () => applyScientific(btn.dataset.sci));
});

document.querySelector('[data-action="clear"]').addEventListener("click", clearAll);
document.querySelector('[data-action="backspace"]').addEventListener("click", backspace);
document.querySelector('[data-action="percent"]').addEventListener("click", applyPercent);
document.querySelector('[data-action="sign"]').addEventListener("click", toggleSign);
document.querySelector('[data-action="equals"]').addEventListener("click", calculateEquals);

sciToggle.addEventListener("click", () => {
    sciKeypad.classList.toggle("hidden");
    sciToggle.classList.toggle("active");
});

historyToggle.addEventListener("click", () => {
    historyPanel.classList.toggle("collapsed");
});

themeToggle.addEventListener("click", () => {
    const html = document.documentElement;
    const isDark = html.getAttribute("data-theme") === "dark";
    html.setAttribute("data-theme", isDark ? "light" : "dark");
    themeToggle.textContent = isDark ? "🌙" : "☀️";
});

copyBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(resultEl.textContent);
    showToast("Result copied!");
});

clearHistoryBtn.addEventListener("click", () => {
    history = [];
    localStorage.removeItem("calcpro_history");
    renderHistory();
    showToast("History cleared");
});

// Keyboard Support + Visual Button Press Feedback
document.addEventListener("keydown", (e) => {
    const key = e.key;
    let targetSelector = null;

    if (/^[0-9.]$/.test(key)) {
        inputNumber(key);
        targetSelector = `[data-key="${key}"]`;
    } else if (["+", "-", "*", "/"].includes(key)) {
        e.preventDefault();
        inputOperator(key);
        targetSelector = `[data-key="${key}"]`;
    } else if (key === "Enter" || key === "=") {
        e.preventDefault();
        calculateEquals();
        targetSelector = `[data-key="Enter"]`;
    } else if (key === "Backspace") {
        backspace();
        targetSelector = `[data-key="Backspace"]`;
    } else if (key === "Escape") {
        clearAll();
        targetSelector = `[data-key="Escape"]`;
    } else if (key === "%") {
        applyPercent();
        targetSelector = `[data-key="%"]`;
    }

    if (targetSelector) {
        const btn = document.querySelector(targetSelector);
        if (btn) {
            btn.classList.add("key-active");
            setTimeout(() => btn.classList.remove("key-active"), 130);
        }
    }
});

// Initialize
updateDisplay();
renderHistory();