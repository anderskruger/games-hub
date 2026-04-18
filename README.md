# The Arcade

A static landing page that hosts three self-contained browser games:

- **Zeldafest** — an Oktoberfest-themed Mario Party-style drinking board game (2–4 players, local multiplayer).
- **From Peasant to Knight** — a dark, single-player choose-your-own-adventure RPG.
- **Forest Guardian** — an ambient woodland scene with interactive trees and procedural music.

Everything is pure HTML / CSS / JS — no build step, no dependencies.

## Local preview

```bash
python -m http.server 8770
```

Then open <http://localhost:8770/>.

## Deploying to GitHub Pages

1. Create a new repo on GitHub (e.g. `games-hub`).
2. From this folder:
   ```bash
   git init
   git add .
   git commit -m "Initial hub + two games"
   git branch -M main
   git remote add origin git@github.com:<your-username>/<repo>.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Source: Deploy from a branch → main / (root) → Save**.
4. Your site goes live at `https://<your-username>.github.io/<repo>/` within a minute or two.
5. Each game is at `/<repo>/partygame/` and `/<repo>/stollesspel/`. The in-game **← ARCADE** link in the top-left navigates back to the hub via a relative `../index.html`, so it works at any Pages path.

## Layout

```
games-hub/
├── index.html          # Landing page
├── style.css           # Landing page styles
├── script.js           # Procedural pixel-art thumbnails
├── partygame/          # Zeldafest (copied from C:/code/partygame)
├── stollesspel/        # Peasant to Knight (copied from C:/code/stollesspel)
└── speldemo/           # Forest Guardian (copied from C:/code/speldemo)
```

If you edit a game in its original location, re-copy the files into this hub to publish.
