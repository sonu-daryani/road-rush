# Road Rush

A top-down car racing game that runs in the browser. The whole game is one file, `index.html`, with no build step and no dependencies to install.

<p align="center"><img src="docs/gameplay.gif" alt="Road Rush gameplay" width="300"></p>

## Screenshots

| Menu | Level select | Garage |
| --- | --- | --- |
| <img src="docs/menu.png" width="220"> | <img src="docs/levels.png" width="220"> | <img src="docs/garage.png" width="220"> |

| Green Valley | Desert Highway | Snow Pass | Night City |
| --- | --- | --- | --- |
| <img src="docs/green-valley.png" width="165"> | <img src="docs/desert-highway.png" width="165"> | <img src="docs/snow-pass.png" width="165"> | <img src="docs/night-city.png" width="165"> |

## Play

Open `index.html` in a browser. Multiplayer needs the page served over http, so for that run a local server instead:

```bash
python3 -m http.server 5173
```

Then go to http://localhost:5173.

## Code layout

`index.html` loads `css/style.css` and the scripts in `js/` in this order. They are plain scripts that share one global scope (no bundler, no ES modules), so the game still opens straight from disk. The order matters because later files use constants and state defined earlier.

| File | Contents |
| --- | --- |
| `crazygames.js` | CrazyGames SDK wrapper, save storage, SDK settings |
| `config.js` | Canvas and road constants, seeded random streams |
| `levels.js`, `cars.js` | Level and car definitions, unlock rules |
| `canvas.js` | Canvas setup, resize, touch-device detection |
| `input.js` | Keyboard, mouse and touch input, button handling |
| `audio.js`, `music.js` | Sound effects and the per-level music sequencer |
| `textures.js` | Road and grass tiles built for each level theme |
| `game.js` | Run state, spawning, tutorial, crashes |
| `update.js` | The per-frame simulation |
| `draw-car.js`, `draw-world.js`, `draw-ui.js` | Car, road and weather, HUD and widgets |
| `screens.js` | Main draw call, menu, level select, garage |
| `net.js`, `chat.js`, `session.js` | Online play state, chat filter, WebRTC and signalling |
| `multiplayer-ui.js` | Ghost car, multiplayer HUD, lobby, chat display |
| `main.js` | Game loop and startup |

## What is in the game

- Four levels: Green Valley, Desert Highway, Snow Pass and Night City.
- Ten cars. You unlock them by beating your best scores.
- Traffic, barriers, oil slicks, speeders and spike strips to avoid.
- A short tutorial. Press T to replay it.
- Online races for two players, with a room code or an invite link and quick chat in the lobby.

## Controls

| Key | Action |
| --- | --- |
| Left / Right arrows, or A / D | Steer |
| W / S | Speed up / brake |
| P | Pause |
| T | Replay the tutorial |
| 1 to 4 | Send a quick chat message in multiplayer |

On phones and tablets there are on-screen touch buttons.

## Multiplayer

Players connect directly with WebRTC. Room setup goes through the public PeerJS broker (`0.peerjs.com`) and Google's STUN server. There is no TURN server, so two players behind strict firewalls or some mobile networks may not be able to connect.

## CrazyGames

The game uses the CrazyGames SDK v3. The `store/` folder has what was used for the developer portal submission:

- `road-rush-crazygames.zip`, the upload package
- three cover images (landscape 1920x1080, portrait 800x1200, square 800x800)
- two 15-second preview videos (landscape and portrait)

The preview videos are scripted animations drawn to look like the game, not screen recordings, and the score and speed numbers in them are made up.
