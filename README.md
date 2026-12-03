# Secret of the Grid

Heyyy! **Secret of the Grid** is a 5-stage browser puzzle escape game where you break into a locked drive by solving a different mini-game in each vault. Every vault gives you a clue, and you have to carry all of them forward to crack the final safe at the end.

**Play it live here:** http://saanchi-tanisha.github.io/Secret-of-the-Grid

**Link to experience it:** https://drive.google.com/file/d/122yjQTdoJgZwTGBBb8KzwpzDYYoalSfU/view?usp=sharing
## Screenshots
- Vault 1 (Sliding Grid)
  <img width="1915" height="901" alt="Screenshot 2026-12-04 021051" src="https://github.com/user-attachments/assets/0854385f-a2e0-46c7-9efc-0368dc254bc9" />

- Vault 2(Forgotten Cipher)
<img width="1901" height="912" alt="Screenshot 2026-12-04 021118" src="https://github.com/user-attachments/assets/70735b96-fc20-4975-b30e-dcc6da3fccf1" />

- Vault 3(Neural Bus Recover)
<img width="1917" height="912" alt="Screenshot 2026-12-04 021135" src="https://github.com/user-attachments/assets/b09168ae-94e0-42d7-8a0b-8189d5b63b36" />

- Vault 4 (Ring Switches)
  <img width="1908" height="915" alt="Screenshot 2026-12-04 023024" src="https://github.com/user-attachments/assets/56ede97e-a41a-4600-a9de-ae143587a1fc" />

- Vault 5 (Safe-Cracker Dial)

  <img width="1875" height="897" alt="Screenshot 2026-12-04 023003" src="https://github.com/user-attachments/assets/e23cc6c5-c7bb-4d86-a384-ba31d6d3b48f" />


## what's inside the 5 vaults
1. **Vault 1 (The Grid):** a 3×3 sliding number puzzle drawn on HTML5 canvas where you swap tiles back in order before time runs out to get a 4-digit PIN.
2. **Vault 2 (The Forgotten Cypher):** a command-line decryption terminal with a 90-second timer where you reverse a Caesar shift to uncover a secret keyword.
3. **Vault 3 (Memory Relay):** a Simon-style sequence game with Web Audio synth beeps and keyboard (`1–6`) support.
4. **Vault 4 (The Gearworks):** 6 breaker switches wired in a closed ring loop—flipping one also flips its left and right neighbors, and you have to get all 6 turned `ON`.
5. **Vault 5 (The Architect's Legacy):** the final boss lock! first you enter all 4 clues from Vaults 1–4 to release the dial clamp, then you solve 4 math equations and spin an interactive canvas safe dial (`CW` / `CCW`) to unlock the master key and your completion certificate.

## tech stack & how it was made
- **HTML5 & CSS3** (custom CRT scanlines, grid layouts, and pixel/monospace fonts)
- **Vanilla JavaScript** (zero frameworks or libraries)
- **HTML5 `<canvas>`** for the Vault 1 tile grid and the Vault 5 rotating safe dial
- **Web Audio API** for button clicks, relay tones, and alarm sounds
- **`localStorage`** to track solved vaults across pages

### problems I ran into & fixed
- **Ring-loop switch logic in Vault 4:** at first, clicking switch 1 or switch 6 broke because they didn't wrap around to each other. Adding a ring topology diagram and modulo indexing fixed it and made the puzzle way clearer to play.
- **Connecting all 4 clues in Vault 5:** originally Vault 5 only used numbers from two of the levels, so I split it into a two-step lock where all four exact clues release the safety clamp before you can spin the SAFE DIAL.

## How to run it locally
no npm installs or build tools needed—it's all static files!

1. Clone the repo:
```sh
https://github.com/saanchi-tanisha/Secret-of-the-Grid
```

2. Open `index.html` directly in your browser (or right-click `index.html` in VS Code and click **Open with Live Server**).

## ai disclosure
I used AI to help brainstorm the safe-dial math mechanic, structure the `<canvas>` dial rotation math, find ideas on what to build for my puzzles, and debug a few CSS layout and timer ID bugs.
