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
