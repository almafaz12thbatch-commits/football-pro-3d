# Football Pro — Realistic Edition

A fresh browser-based 3D football prototype made with HTML, CSS, JavaScript and Three.js.

## Run in Visual Studio Code

1. Extract `football_pro_realistic_vscode.zip`.
2. Open VS Code.
3. Choose **File → Open Folder** and select `football_pro_realistic`.
4. Install the VS Code extension **Live Server** by Ritwick Dey.
5. Right-click `index.html` and choose **Open with Live Server**.
6. Keep an internet connection available: Three.js and the Google Fonts stylesheet are loaded from CDNs.

## Controls

- **W / A / S / D** — move the selected player
- **Shift** — sprint
- **Space** — shoot (when close to the ball)
- **E** — pass to a nearby teammate
- **Q** — switch to the nearest teammate
- **Esc** — pause / resume

## Included

- 3D stadium bowl, crowd-like seating, floodlights and advertising boards
- Marked football pitch, goals and net lines
- Procedural 3D player characters with basic running animation
- Ball movement, bounce, friction, shooting and simple passing
- Opponent movement and teammate positioning
- Smooth player-follow camera
- Match scoreboard, clock, team selection and pause screen

## Important notes

This is an original playable prototype, not a commercial eFootball/EA SPORTS FC equivalent. The players are procedural placeholder models and the animations are procedural; the project does not include licensed club logos, real player likenesses, motion-capture animation, online multiplayer, full refereeing, or advanced professional physics. For more realism, import licensed or self-created GLB player models and animation clips, and use optimized stadium/grass textures.

If the browser shows a blank screen:
- Check your internet connection.
- Open browser DevTools with **F12**, then inspect the Console for errors.
- Make sure you launched the project through Live Server rather than opening the HTML file directly.
- Update your graphics drivers and try Chrome or Edge.


## Camera update
This build uses the selected eFootball-style follow camera. It tracks the controlled player from behind, turns smoothly with movement, adjusts its distance while sprinting, and aims slightly ahead of the player.
