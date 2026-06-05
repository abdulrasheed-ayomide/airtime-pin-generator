# Recharge Card Generator

A responsive recharge card generator built with HTML, Tailwind CSS, and vanilla JavaScript.

## Features

- Generate a random recharge code with one click
- Save recharge cards with network, amount, and full code
- Recharge a saved code and mark it as used
- Search saved cards by network, amount, code, and status
- Responsive layout for desktop and mobile screens

## Usage

1. Open `index.html` in your browser.
2. Select a network and amount.
3. Click **Generate Pin**.
4. Click **Save Card** to store the generated recharge code.
5. Use the search box to filter saved cards.
6. Paste a saved code into the recharge field and click **Recharge Code**.

## Project files

- `index.html` — main page layout and responsive UI
- `index.js` — app logic for generation, saving, searching, and recharging
- `README.md` — project documentation
- `.gitignore` — Git ignore rules

## Git setup

```bash
git init
git add .
git commit -m "Initial recharge card generator"
```

## Notes

- The app works entirely in the browser, with data stored in local storage.
- Saved cards remain after a page refresh until the user deletes them.
