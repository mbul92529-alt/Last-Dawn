# PROJECT LAST DAWN — 3D Island Edition

Browser-based 3D survival-horror prototype built with HTML, CSS, JavaScript and Three.js. No Godot installation is required.

## Run locally
Because this project uses JavaScript ES modules, open it through a local web server rather than double-clicking `index.html`.

**VS Code:** install the Live Server extension, open this folder, right-click `index.html`, choose **Open with Live Server**.

**Python (if installed):**
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000`.

## Publish on GitHub Pages
1. Create a new public repository named `PROJECT-LAST-DAWN`.
2. Upload `index.html`, `style.css`, `game.js`, and this README to the repository root.
3. Open **Settings → Pages**.
4. Select **Deploy from a branch**, branch `main`, folder `/ (root)`, then Save.
5. Wait for deployment and open the published URL.

## Controls
- WASD: move
- Mouse: rotate camera (click game to lock pointer)
- Left click: shoot
- R: reload
- E: interact with mission areas
- Mobile: on-screen joystick and FIRE / RELOAD / USE buttons

## Important notes
- This is an early playable prototype, not a finished commercial game.
- The 3D humanoid source model is loaded from the Three.js public example asset `Soldier.glb`; a live internet connection is needed to load it. If loading fails, simple fallback characters are shown.
- The same base humanoid model is reused and recolored for the player, partner, and infected enemies. Dedicated realistic zombie, female partner, weapon, and environment art assets still need to be added for a higher-fidelity result.
- Large island terrain, trees, structures, props, enemy placement and mission locations are generated in the game code.
- Browser performance depends on the phone/laptop GPU. Lower device pixel ratio is used to help mobile performance.
- No server-side multiplayer, save system, or native app packaging is included yet.
