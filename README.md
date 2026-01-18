# Kirin AI 

**Transparent Desktop Intelligence Overlay**

Kirin is a lightweight, frameless, and transparent AI assistant designed to live on top of your desktop workflow. I ventured to create this tool after receiving an awesome 2-in-1 laptop from Intel Corporation! The tablet capabilities has led me to start taking digital notes as I enter my final high school semester. Using Kirin, I can quickly gain OCR + AI insight while tackling problems like LeetCode, or mastering Data Structures & Algorithms. Kirin allows me to capture screen context and get instant, streaming AI insights without switching windows.

**Demo**
![kirin_gif](https://github.com/user-attachments/assets/acfc98ef-9c17-4b0b-acb1-27f136b6857a)


---

## Key Features

* **Transparent Overlay:** A seamless UI that stays "Always on Top" but never blocks your view.
* **Context-Aware OCR:** Instantly capture any part of your screen (code, math problems, diagrams) and send it to the AI.
* **Real-Time Streaming:** Leveraging token streaming for reduced latency responses.
* **Dynamic Resizing:** The window physically shrinks and expands based on use, ensuring you can click through to your desktop when the assistant is collapsed.
* **Global Hotkey:** Summon or hide Kirin instantly with `Ctrl + Space`.

---

## Getting Started

### Prerequisites

* [Node.js](https://nodejs.org/) (Latest LTS recommended)
* A **Gemini API Key** (Get one from the [Google AI Studio](https://aistudio.google.com/))

### Installation & Setup

1. **Clone the Repository**
```bash
git clone https://github.com/yourusername/kirin.git
cd kirin

```


2. **Install Dependencies**
```bash
npm install

```


3. **Configure Environment Variables**
Create a `.env` file in the root directory:
```bash
MAIN_VITE_GEMINI_API_KEY=your_api_key_here

```


4. **Run in Development Mode**
```bash
npm run dev

```



---

## Usage

1. **Summon Kirin:** Press `Ctrl + Space` at any time to toggle the assistant's visibility.
2. **Capture Context:** Click **Take Screenshot**. Kirin will automatically hide itself, snap the screen, and reappear.
3. **Ask & Analyze:** * Type a custom prompt or use the **Quick Actions**.
* **Analyze Question:** Deep-dive into the fundamentals of the problem on screen.
* **Code Implementation:** Get a clean Python implementation and logic breakdown (for code problems).


4. **Stay Focused:** Use the **Collapse** button to keep Kirin's toolbar visible while freeing up screen real estate.

---

## Tech Stack

* **Framework:** [Electron](https://www.electronjs.org/) (Main process & IPC)
* **Bundler:** [Electron-Vite](https://electron-vite.org/)
* **Frontend:** [React](https://react.dev/) with [TypeScript](https://www.typescriptlang.org/)
* **Styling:** [Tailwind CSS](https://tailwindcss.com/)
* **AI Engine:** Google Gemini Vision (via `google-generative-ai`)
* **Markdown:** `react-markdown` for AI response rendering.

---

## Learning Notes (Project Background)

I pursued this project primarily to explore IPC (Inter-Process Communication) patterns in Electron. It implements:

* **Async Generators** for streaming AI data.
* **Functional State Updates** in React to handle high-frequency token arrival.
* **Native Window Syncing** using `useEffect` to manage OS-level window boundaries dynamically.
