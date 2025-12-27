# Mathventure: A Gamified Math Learning Adventure

Mathventure is an immersive, space-themed educational application designed to make learning 3rd-grade math exciting and engaging. Students embark on a journey through different "Cyber-Kingdoms," completing interactive missions (simulations) that teach core mathematical concepts in a fun, gamified environment.

## ✨ Features

- **Gamified Learning**: An experience point (XP) and leveling system rewards students for their progress.
- **Interactive Simulations**: Over 50 unique, hands-on simulations covering a full 3rd-grade math curriculum.
- **Mission History Log**: A dynamic logbook that tracks every question answered, allowing students and parents to review progress.
- **PDF Export**: Generate a professional "Achievement Report" from the mission history.
- **AI-Powered Assistance**: A friendly "Cyber-Bot" provides hints and encouragement.
- **Thematic UI**: A cool, cyber-themed interface with neon aesthetics, animations, and sound effects to keep students engaged.

## 🚀 Tech Stack

This project is built with a modern, robust tech stack:

- **Framework**: [Next.js](https://nextjs.org/) (React)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [ShadCN UI](https://ui.shadcn.com/)
- **Generative AI**: [Genkit](https://firebase.google.com/docs/genkit) for AI-powered features.
- **Icons**: [Lucide React](https://lucide.dev/)
- **PDF Generation**: [jsPDF](https://github.com/parallax/jsPDF) & [jspdf-autotable](https://github.com/simonbengtsson/jsPDF-AutoTable)

## 🔧 Getting Started

### Prerequisites

- Node.js (v18 or later)
- npm or yarn

### Installation & Running Locally

1.  **Clone the repository:**
    ```bash
    git clone <your-repo-url>
    cd mathventure
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Run the development server:**
    ```bash
    npm run dev
    ```

The application will be available at `http://localhost:9002`.

## 📂 Project Structure

- **/src/app/**: Contains the core application, including pages and layouts, following the Next.js App Router structure.
- **/src/components/simulations/**: Houses all the interactive math mini-games.
- **/src/context/**: Includes React context providers, such as the `GamificationContext` for managing user progress.
- **/src/lib/**: Contains the curriculum data (`syllabus.ts`) and utility functions.
- **/src/ai/**: Genkit flows for AI features like the Cyber-Bot and dynamic word problem generation.
- **/public/**: Static assets.
