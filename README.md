# CalcPro Studio | CodeAlpha Frontend Internship (Task 2)

A modern, responsive, and keyboard-accessible calculator built with **HTML5**, **CSS3**, and **Vanilla JavaScript**. Developed as **Task 2** for the **CodeAlpha Frontend Development Internship**, this project combines clean operator-precedence math with a glassmorphic UI and productivity tools[cite: 5].

🔗 **Live Demo:** [https://donthaganiganesh96-tech.github.io/CodeAlpha_Calculator/](https://donthaganiganesh96-tech.github.io/CodeAlpha_Calculator/)

---

## ✨ Key Features

* **Real-Time Live Preview:** Displays the formatted equation alongside a live calculated result as you type.
* **Safe Precedence Engine:** Evaluates multi-step expressions accurately (`×` and `÷` before `+` and `−`) without relying on `eval()`.
* **Full Keyboard Support & Tactile Feedback:** Type directly using `0–9`, `+`, `-`, `*`, `/`, `.`, `%`, `Enter`, `Backspace`, and `Escape` with simultaneous on-screen button animations[cite: 5].
* **Collapsible Scientific Mode:** Toggle quick access to `sin`, `cos`, `tan`, `√`, `x²`, and `π` functions.
* **Persistent Calculation History (`localStorage`):** Automatically saves past equations in a side drawer—click any previous entry to reload its result or clear history anytime.
* **Adaptive Dark & Light Themes + One-Click Copy:** Switch effortlessly between dark and light themes and copy results to your clipboard in one click.

---

## 🛠️ Tech Stack

* **HTML5:** Semantic structure and accessible ARIA live regions for screen readers
* **CSS3:** CSS Grid keypad layout, CSS Custom Properties (`:root` theming), Flexbox, and smooth micro-interactions
* **JavaScript (ES6+):** Custom Shunting-Yard expression evaluator, `localStorage` persistence, Clipboard API, and keyboard event mapping

---

## 📂 Project Structure

```text
CodeAlpha_Calculator/
├── index.html      # Calculator layout, display screen, keypad & history drawer
├── style.css       # Dark/Light theme variables, responsive grid & animations
├── script.js       # Math precedence engine, keyboard support & history logic
└── README.md       # Project documentation
