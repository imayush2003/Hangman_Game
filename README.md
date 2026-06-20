# 🎮 Neon Hangman: Words Edition

[![GitHub license](https://img.shields.io/github/license/imayush2003/Hangman_Game?style=for-the-badge)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/imayush2003/Hangman_Game?style=for-the-badge)](https://github.com/imayush2003/Hangman_Game/stargazers)
[![PWA Ready](https://img.shields.io/badge/PWA-Ready-success?style=for-the-badge&logo=pwa)](https://github.com/imayush2003/Hangman_Game)

A premium, neon-infused cyberpunk Hangman game. Step into a sleek futuristic arcade terminal, challenge your vocabulary, and save the virtual runner in this highly interactive, offline-capable progressive word game.

---

## 🌟 Key Features

* **⚡ Cyberpunk & Neon Aesthetics:** Immerse yourself in HSL tailored color schemes, animated canvas-particle background layers, glowing elements, and premium glassmorphic interface cards.
* **📱 Native Mobile Feel:** Embedded within a smooth simulated Android shell container with active status bars, responsive inputs, and interactive touch controls.
* **🧠 Progressive Difficulty Engine:** 
  * **Easy, Medium, Hard, and Pro** modes.
  * Smart revealing logic: reveals partial letters based on chosen complexity to keep the game challenging yet fair.
* **📚 Massive Curated Lexicon:** 250+ handcrafted words across **9 diverse categories**:
  * 💻 **Technology** (Kubernetes, Idempotent, Microservices...)
  * 🐾 **Animals** (Axolotl, Tardigrade, Okapi...)
  * 🍳 **Food & Cooking** (Charcuterie, Vichyssoise, Ratatouille...)
  * 🔬 **Science** (Mitochondria, Stoichiometry...)
  * 🚀 **Space & Astronomy** (Heliosphere, Supernova, Pulsar...)
  * 🌍 **Geography** (Archipelago, Bathymetry...)
  * 🏛️ **History & Culture** (Bourgeoisie, Hieroglyphics...)
  * 🩺 **Medicine & Health** (Epidemiology, Anesthesiology...)
  * 📚 **General Vocabulary** (Serendipity, Sesquipedalian, Antidisestablishmentarianism...)
* **🔊 Retro Arcade Audio:** Integrated sound effects for letter hits, misses, victory streaks, and game over, complete with an on-screen mute control.
* **🏆 Scoring & Milestones:** Persistent high-scores, win streaks, level multipliers, and detailed word definitions displayed right at game over.
* **📶 Offline PWA Capability:** Play anytime, anywhere. Full offline gameplay is powered by a custom Service Worker and offline assets caching.

---

## 🛠️ Built With

* **HTML5:** Semantic architecture with dedicated animated SVG canvas vectors.
* **Vanilla CSS3:** Curated variables, layout grids, modern flex-boxes, custom animations, keyframe glow effects, and modern fonts (`Orbitron`, `Rajdhani`, and `Share Tech Mono` via Google Fonts).
* **Vanilla JavaScript:** Responsive state machines, dynamic on-screen keyboard generation, canvas particle rendering, sound effects API, and localized Web Storage persistence.
* **PWA Service Worker:** Enables quick resource caching and instant launch capability.

---

## 🚀 How to Run Locally

Since this is a client-side vanilla web app, you do not need any compilation step!

### Option 1: Double Click
1. Download or clone this repository:
   ```bash
   git clone https://github.com/imayush2003/Hangman_Game.git
   ```
2. Navigate to the folder and open [index.html](file:///c:/Users/Ayush/.gemini/antigravity-ide/scratch/hangman-app/index.html) in any modern web browser.

### Option 2: Local HTTP Server (Recommended)
To enable PWAs and local Service Worker cache registration:
1. Install a simple HTTP server (like `live-server` or `serve`):
   ```bash
   npm install -g serve
   ```
2. Launch the server in the repository root:
   ```bash
   serve .
   ```
3. Visit the local address (usually `http://localhost:3000`) in your browser.

---

## 🎮 How to Play

1. **Setup:** Select your target **Category** or choose "All Categories", set your **Difficulty** level, and hit **Start Game**.
2. **Gameplay:** Guess the hidden word by clicking the on-screen keys or typing directly on your physical keyboard.
3. **Hints:** Stuck? Click **Show Hint** to reveal the definition/context, but remember: use it wisely!
4. **Win Conditions:** Reveal the entire word before you run out of lives (represented by glowing indicators) to level up, increase your streak, and earn high-score multipliers.

---

## 🎨 File Structure

```text
├── index.html       # Game screens, SVG graphics, layouts & structural design
├── style.css        # Neon aesthetics, particle container styles, keyframe actions
├── app.js           # Core game state loop, canvas particles, high-scores & logic
├── words.js         # Curated array of words, difficulty tiers, definitions & categories
├── audio.js         # Dynamic web audio trigger and volume management
├── sw.js            # Service worker scripts caching files for offline play
├── manifest.json    # Application metadata configuration for mobile installation
└── icon.png         # Main application and launcher icon
```

---

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

Developed with 💚 for word enthusiasts and arcade lovers. Enjoy playing!
