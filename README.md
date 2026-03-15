<div align="center">
## 🌐 Live Demo

🔗 [Open the Network Routing Visualizer](https://daa-project-whom-to-send.vercel.app/)
# 🌐 Network Routing Visualizer
**Project: "Whom To Send" (DAA PS12)**

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![C++](https://img.shields.io/badge/C++-00599C?style=for-the-badge&logo=c%2B%2B&logoColor=white)](https://isocpp.org/)
[![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)](https://vitejs.dev/)

A high-performance, full-stack network simulation and visualization platform. Blending the computational speed of a custom C++ routing engine with an interactive, Bloomberg-terminal-inspired React user interface.

[Features](#-features) • [Tech Stack](#-tech-stack) • [Installation](#-installation) • [Usage](#-usage)
</div>

---

## ✨ Features

- **⚡ Blazing Fast C++ Engine**: A custom C++ application computes routing paths, simulates packet traversal, and processes source/target mappings in real-time.
- **📈 Interactive Graph Visualization**: Powered by ReactFlow, watch nodes dynamically react and edges light up as packets are routed.
- **🖥️ Minimalist Tech Aesthetic**: A sleek dark-mode interface inspired by elite developer environments and Bloomberg terminals with precise color coding (Green for success, Orange for transit).
- **📝 Real-time Synchronized Log Terminal**: A grid-like terminal displaying the raw, synchronous C++ standard output right alongside the graph visualizer.
- **🔗 RESTful API Backend**: A Node.js / Express proxy that securely spawns the C++ processes, pipes standard inputs, and parses stdout buffers into structured React events.

## 🛠 Tech Stack

### Frontend (`/routing-visualizer/frontend`)
- **React 19** with **Vite**
- **ReactFlow** for Graph rendering
- **Lucide React** for crisp, scalable icons
- Pure Modular CSS (no bulky UI frameworks)

### Backend (`/routing-visualizer/backend`)
- **Node.js** & **Express** Server
- Child Process API (`spawn`) for executing compiled code securely
- `cors` & JSON parsing middleware

### Core Algorithms (`Root`)
- **C++ (g++)**: Implements the intricate rulesets for DAA (Design and Analysis of Algorithms) Problem Statement 12.

## 📁 Folder Structure

```text
DAA_PROJECT/
├── CH.SC.U4CSE24051_PS12_DAA_WHOM_TO_SEND.cpp # Core algorithmic engine source code
├── README.md                                  # You are here
├── routing-visualizer/                        # Full-Stack Application
│   ├── backend/                               # Express.js REST API
│   │   ├── server.js                          # Node server & process manager
│   │   └── router.exe                         # Compiled C++ execution binary
│   └── frontend/                              # React.js SPA Client
│       ├── src/                               # UI Components, Styles, and Hooks
│       └── vite.config.js                     # Vite build configuration
```

## 🚀 Installation & Setup

Ensure you have **Node.js**, **npm**, and a **C++ Compiler (like g++ or MinGW)** installed on your machine.

### 1. Clone the project and compile the C++ Engine

First, build the C++ core engine so the backend can execute it.
*Note: Our Node.js backend expects the compiled executable `router.exe` inside the backend directory.*

```bash
g++ CH.SC.U4CSE24051_PS12_DAA_WHOM_TO_SEND.cpp -o routing-visualizer/backend/router.exe
```

### 2. Install Backend Dependencies

```bash
cd routing-visualizer/backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

## 💻 Usage (Starting the App)

To run the full visualizer suite, you need to start both the backend proxy and the frontend Vite development server.

**Terminal 1 (Backend):**
```bash
cd routing-visualizer/backend
node server.js
# Runs on localhost:3001
```

**Terminal 2 (Frontend):**
```bash
cd routing-visualizer/frontend
npm run dev
# Runs on localhost:5173
```

Open `http://localhost:5173` in your browser. Input your network mapping details into the text area and hit "Initialize Simulator" to watch the packet transit map synchronize perfectly with the C++ console logs!

## 📜 License & Academic Integrity

This project was developed for the Design and Analysis of Algorithms (DAA) coursework. Please adhere to your institution's academic integrity policies when referencing this codebase.
