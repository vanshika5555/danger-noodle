# Danger Noodle 🐍

A classic Snake game in plain HTML, CSS and JavaScript. No engine, no libraries, no build step.

**Play it live:** https://vanshika5555.github.io/danger-noodle/

<p align="center">
  <img src="screenshots/menu.png" alt="Start screen with the Easy, Medium and Hard level picker" width="320">
  &nbsp;&nbsp;
  <img src="screenshots/gameplay.png" alt="Gameplay on Hard, with rocks on the board" width="320">
</p>

## How to play
- Steer with the arrow keys, WASD, a swipe (on a phone) or the on-screen d-pad
- Eat the apples to grow; the snake gets faster with every bite
- Don't hit the walls or your own tail
- Pick Easy, Medium or Hard before you start (or press 1, 2, 3)
  - **Easy:** slow snake, walls wrap around
  - **Medium:** classic rules, walls are deadly
  - **Hard:** fast snake, deadly walls and rocks on the board
- Space pauses; your best score for each level is saved in the browser

## Run locally
Just open `index.html` in a browser.

## How it works
- A `<canvas>` with a 20×20 grid, redrawn every tick with the Canvas 2D API
- A game loop (`setInterval`) moves the snake one cell per tick and checks for collisions and apples
- Turn presses are queued so quick double-taps aren't lost or able to reverse the snake into itself
- Each level is a small config (start speed, speed-up per apple, top speed, wall wrap, rocks)
- Best score per level is kept in `localStorage`

## Files
- `index.html` — page structure
- `style.css` — look and layout
- `script.js` — game logic, drawing and controls
- `screenshots/` — images used in this README

## Tech
HTML · CSS · JavaScript · deployed on GitHub Pages
