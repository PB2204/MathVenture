# **App Name**: Mathventure

## Core Features:

- Interactive Map Dashboard: A visually stunning 'World Map' using SVG or Canvas, where each chapter (1-12) is represented as a glowing 'Cyber-Kingdom'. Framer Motion is used to make kingdoms hover and pulse, creating an engaging user experience.
- Syllabus Navigation: JSON-based navigation tree that organizes all 12 chapters and their lessons (e.g., 3.1 Count Equal Groups, 8.5 Fractions on a Number Line). This allows for easy content management and navigation.
- Simulation Engine: A SimulationWrapper component that renders unique interactive tools for each lesson. Examples include: The Fraction Slicer (a neon laser that cuts shapes into 1/n parts), The Array Builder (a grid that lights up neon cells based on multiplication inputs), and The Beaker Filler (a glowing liquid volume simulator).
- AI Adaptive Assistant: A 'Cyber-Bot' floating component that provides context-aware hints in a typewriter-effect terminal window. The AI tool uses reasoning to decide when and if to incorporate information into its output. The Cyber-Bot pulls context from the current lesson state and tailors its hints to the student's progress.
- Gamification: A 'Power-Level' (XP) bar that dynamically increases as lessons are completed, providing a sense of progression and accomplishment. This feature encourages students to stay engaged and motivated.
- Array Builder Game: Interactive multiplication game in Chapter 3 where students drag nodes to create a glowing grid (e.g., 4 x 5). Uses glowing red 'Power Cells' in the grid to visualize multiplication.

## Style Guidelines:

- Deep Carbon Black (#050505) background to create a dark, immersive learning environment.
- Crimson Red (#FF0000) for primary actions and interactive elements to draw the user's attention.
- Neon Glow accents: Neon Green (#39FF14) for success indicators, providing positive reinforcement, and Neon Cyan (#00FFFF) for hints and guidance.
- 'PT Sans' for general readability throughout the application, ensuring a clear and accessible experience.
- Monospace font ('JetBrains Mono') specifically for numbers and scores, enhancing the tech-inspired aesthetic.
- Dark mode by default to reduce eye strain and enhance the neon glow effects.
- Buttons with a hover:shadow-[0_0_15px_rgba(255,0,0,0.8)] neon glow effect to provide visual feedback and interaction cues.
- Containers with rounded-2xl and subtle glassmorphism (backdrop-blur-md) to add depth and a modern aesthetic.
- Framer Motion for interactive map elements, making kingdoms hover and pulse to enhance engagement.
- Glowing red 'Power Cells' in a grid for multiplication visualization.
- Dark circular 'Energy Core' that splits into bright neon slices for fraction representation.