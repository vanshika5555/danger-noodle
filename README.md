# Danger Noodle 🐍

A classic Snake game in plain HTML, CSS and JavaScript. No engine, no libraries, no build step.

**Play it live:** https://vanshika5555.github.io/danger-noodle/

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
- Best score is kept in `localStorage`

## Files
- `index.html` — page structure
- `style.css` — look and layout
- `script.js` — game logic, drawing and controls

## Tech
HTML · CSS · JavaScript · deployed on GitHub Pages
