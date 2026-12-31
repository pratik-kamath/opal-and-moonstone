# Opal & Moonstone

An original engine-building game for two, played in the browser. Cards are postage stamps, tokens are gems, visitors are The Collectors, ten original characters. All art is drawn in code (`js/art.js`).

## How online play works
The page is static: no server and no accounts. Both browsers connect to free public MQTT relays (EMQX and HiveMQ) and swap the game state. HiveMQ also keeps the latest state, so you do not both need to be online. The secret code in the link (after `#`) makes the AES-GCM key, so the relays cannot read the game or the notes. Anyone with the link can open the game, so share it only with the other player.

The game trusts both players: someone with developer tools could see hidden stamps.

## Run
    python3 -m http.server 8000     # then open http://localhost:8000
    node --test                     # rules tests, with 2,000 simulated games

## Files
- `js/engine.js` rules, cards, computer player
- `js/net.js` relays and encryption
- `js/art.js` pictures
- `js/ui.js`, `style.css`, `index.html` the screen

## Publish
A push to `main` updates the live site. When a script or the style changes, raise `?v=` in `index.html`, so browsers do not mix old and new files.
