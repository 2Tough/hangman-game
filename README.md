# Galgje NL — Dutch Vocabulary & Article Trainer

A retro pixel-art Hangman game (*Galgje*) redesigned as an interactive Dutch language-learning tool. Players guess CEFR-graded Dutch vocabulary, practice grammatical gender (`de` vs. `het`), and listen to native pronunciation directly in the browser.
Live view: https://2tough.github.io/hangman-game/
[Galgje NL Preview]<img width="923" height="740" alt="image" src="https://github.com/user-attachments/assets/dcedcfba-493e-4582-8b1a-d5042df3b298" />


## Key Features

- **CEFR-Graded Dutch Dictionary (`A1`, `A2`, `B1`):** Structured JSON dataset (`data/words.json`) organized by proficiency level and everyday categories (transport, supermarket, work, society) with English translations and contextual example sentences.
- **`de` vs. `het` Bonus Round:** Solving a Dutch noun triggers a rapid grammatical gender challenge to earn bonus streak points.
- **Native Dutch Pronunciation:** Uses the browser's built-in **Web Speech API** (`nl-NL`) to pronounce solved words and full example sentences with zero external API keys.
- **Smart Hint System:** Reveals the English translation and category at the cost of one life.
- **Persistent Progress Tracking:** Saves win streaks and mastered vocabulary in `localStorage`, automatically prioritizing unmastered words in upcoming rounds.
- **Dual Input & Pixel Canvas:** Supports both physical keyboard input and an interactive on-screen keyboard paired with a custom HTML5 `<canvas>` pixel-art gallows.

## Project Structure

```text
galgje-nl/
├── index.html        # Semantic layout and game UI
├── style.css         # Retro pixel-art theme and responsive grid
├── app.js            # Game state, Web Speech API, canvas rendering & localStorage
├── preview.png       # Application screenshot
└── data/
    └── words.json    # CEFR-graded Dutch vocabulary dataset
