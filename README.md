# CHASE AM! — Neighbourhood Run

A browser-based 2D chase-game prototype inspired by the energy and visual details of a Nigerian neighbourhood. The current build uses an HTML canvas rendered from a React and TypeScript application.

## Current gameplay

- Move the player with **WASD** or the **arrow keys**.
- Hold **Shift** to sprint while stamina remains.
- Reach the safe zone or survive until the countdown ends.
- Avoid the pursuing chaser and navigate around obstacles.
- Track the countdown, stamina and score during a run.
- Start a run with the on-screen control or **Space** when the game is not active.
- The interface includes touch controls for mobile play.

The current prototype uses a single-player 2D arena. It does not represent the planned 3D or multiplayer experience.

## Technology

- React 19
- TypeScript 5.7
- Vite 6
- HTML Canvas API
- Tailwind CSS 3
- Lucide React

## Run locally

Requirements: Node.js and npm.

```sh
npm install
npm run dev
```

Create a production build:

```sh
npm run build
npm run preview
```

## Project status

**Playable prototype — in development.** The current implementation demonstrates canvas rendering, keyboard/touch input, movement, collision checks, stamina management, a pursuing AI opponent and win/loss states. Additional environments, character systems, multiplayer and other roadmap features should not be assumed to be implemented.

## Repository

Source code: https://github.com/Prof-Nath/Chase-am

