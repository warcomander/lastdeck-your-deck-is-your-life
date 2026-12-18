# LASTDECK

![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)
![rank](https://make.fun/badge/best-card-game-20261218-0000/warcomander/lastdeck-your-deck-is-your-life/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/warcomander/lastdeck-your-deck-is-your-life/reward.svg)

Entry for the [make.fun best card game bounty](https://make.fun/bounty/best-card-game-20261218-0000).

**Your deck is your life — every hit burns cards, every heal shuffles
them back.**

There is no life total beside the deck. Damage burns cards off the
top of your deck into the burn pile; healing is shuffling burned
cards back in. An empty deck is death, however strong your hand.
Every card is a priced decision: PLAY the ace and risk the burn,
TRANSFUSE it to shuffle blood back into your life, or HOLD it and
let it ripen while the rival's beasts burn your deck down. Rivals
play from a face-up hand and declare NEXT / THEN intent, so every
strike can be read, forecast exactly, and countered.

- 288 card forms: 72 designs (18 original paper beasts in 4 suits —
  EMBER ▲, TIDE ●, THORN ✦, GALE ◆, colour and shape) in 4 grades,
  Cub / Adult / Elder / Mythic
- Suit counter wheel (+2 ATK) and keywords Surge, Anchor, Salvage,
  Broadside, Ripen, all wired
- 24 named rivals with readable traits, from MABEL QUILL the Receipt
  Keeper to THE HOUSE itself on table 40
- 40 tables on a road map: duels, elites, rests, the final table
- Draft 1 of 3 after every table: a rare beast, one of 60 charms
  (20 families x 3 tiers, all wired), or transfuse 8 cards back
- 36 house rules (12 rules x 3 strengths) repricing energy, burning
  and transfusing at every table
- Deck viewer, burn pile, charm collection, glossary and pause

Play: open `game/index.html` in desktop Chrome, or `node serve.ts`
and visit http://localhost:8080. Mouse: click a card, then a priced
YOUR CALL button or a lane. Keyboard: 1-7 select, Q/W/E play lane,
T transfuse, H hold, Space end turn, D deck, B burn pile, C charms,
G glossary, P pause, M mute. No network requests; sound is
procedural WebAudio.

Hand in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
Logic tests: `node tests/lastdeck-logic.test.mjs`.

MIT licensed. Original names, art and sounds; no commercial game copied.
