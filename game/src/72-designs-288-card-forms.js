// 72 designs, 288 card forms: 18 original paper beasts in 4 suits
// (EMBER triangle, TIDE circle, THORN star, GALE diamond — colour AND
// shape, never text alone), each in 4 grades CUB / ADULT / ELDER /
// MYTHIC. Every form is generated here and playable; the depth strip
// on every screen quotes these exact counts.
(function (g) {
  'use strict';
  const LD = g.LD || (g.LD = {});

  const SUITS = [
    { id: 'ember', name: 'EMBER', shape: '▲', color: '#d93a2b', beats: 'thorn' },
    { id: 'tide', name: 'TIDE', shape: '●', color: '#0e7c86', beats: 'ember' },
    { id: 'thorn', name: 'THORN', shape: '✦', color: '#2e8b3a', beats: 'tide' },
    { id: 'gale', name: 'GALE', shape: '◆', color: '#c98a12', beats: 'thorn' },
  ];
  // Counter wheel shown on the cover: EMBER ▲ burns THORN ✦, THORN ✦
  // drinks TIDE ●, TIDE ● douses EMBER ▲, GALE ◆ scatters THORN ✦.
  const COUNTER_BONUS = 2;

  const BEASTS = [
    // name, cost, atk, hp, keyword, glyph (drawn big on the card face)
    ['Paper Fox', 1, 2, 2, 'SURGE', '🦊'],
    ['Ink Otter', 1, 1, 3, 'SALVAGE', '🦦'],
    ['Candle Moth', 1, 3, 1, 'SURGE', '🦋'],
    ['Button Crab', 2, 2, 4, 'ANCHOR', '🦀'],
    ['Kite Heron', 2, 3, 3, 'RIPEN', '🪁'],
    ['Ledger Owl', 2, 2, 3, 'SALVAGE', '🦉'],
    ['Thimble Boar', 2, 4, 2, 'BROADSIDE', '🐗'],
    ['Velvet Eel', 3, 4, 3, 'SURGE', '🪱'],
    ['Stampede Ant', 3, 3, 4, 'BROADSIDE', '🐜'],
    ['Mirror Lynx', 3, 5, 2, 'RIPEN', '🐆'],
    ['Harbour Seal', 3, 3, 6, 'ANCHOR', '🦭'],
    ['Copper Stag', 4, 5, 5, 'RIPEN', '🦌'],
    ['Storm Badger', 4, 6, 3, 'BROADSIDE', '🦡'],
    ['Glass Turtle', 4, 2, 9, 'ANCHOR', '🐢'],
    ['Nightjar', 4, 7, 2, 'SURGE', '🦇'],
    ['Ironwood Bear', 5, 6, 7, 'ANCHOR', '🐻'],
    ['Comet Koi', 5, 8, 4, 'SALVAGE', '🐠'],
    ['The Last Dragon', 6, 10, 8, 'BROADSIDE', '🐉'],
  ];

  const GRADES = [
    { id: 'cub', name: 'CUB', atk: 0, hp: 0, cost: 0 },
    { id: 'adult', name: 'ADULT', atk: 1, hp: 1, cost: 0 },
    { id: 'elder', name: 'ELDER', atk: 2, hp: 3, cost: 1 },
    { id: 'mythic', name: 'MYTHIC', atk: 4, hp: 5, cost: 2 },
  ];

  const KEYWORDS = {
    SURGE: 'On deploy, strike the rival for 2.',
    ANCHOR: 'This lane takes 2 less damage.',
    SALVAGE: 'On deploy, shuffle 2 burned cards back into your deck.',
    BROADSIDE: 'On clash, hits every lane for 1 extra.',
    RIPEN: 'Grows +1/+1 at the end of each turn in hand or lane.',
  };

  function buildAllCardForms() {
    const forms = [];
    for (const suit of SUITS) {
      for (const [beast, cost, atk, hp, keyword, glyph] of BEASTS) {
        for (const grade of GRADES) {
          forms.push({
            id: `${suit.id}-${beast.toLowerCase().replace(/[^a-z]+/g, '-')}-${grade.id}`,
            name: `${grade.name} ${beast.toUpperCase()}`,
            beast, glyph, keyword,
            suit: suit.id, suitName: suit.name, shape: suit.shape, color: suit.color,
            grade: grade.id, gradeName: grade.name,
            cost: cost + grade.cost,
            atk: atk + grade.atk,
            hp: hp + grade.hp,
          });
        }
      }
    }
    return forms;
  }

  const ALL_FORMS = buildAllCardForms(); // 4 suits x 18 beasts x 4 grades = 288
  const FORM_BY_ID = Object.fromEntries(ALL_FORMS.map((f) => [f.id, f]));
  const DESIGNS = new Set(ALL_FORMS.map((f) => `${f.suit}-${f.beast}`)).size; // 72

  function counterBonus(attackerSuit, defenderSuit) {
    const suit = SUITS.find((s) => s.id === attackerSuit);
    return suit && suit.beats === defenderSuit ? COUNTER_BONUS : 0;
  }

  // A live card instance: form stats plus run-time growth (RIPEN/HOLD).
  function makeCardInstance(formId, uid) {
    const form = FORM_BY_ID[formId];
    return { uid, formId, bonusAtk: 0, bonusHp: 0, get atk() { return form.atk + this.bonusAtk; },
      get hp() { return form.hp + this.bonusHp; }, form };
  }

  LD.SUITS = SUITS;
  LD.BEASTS = BEASTS;
  LD.GRADES = GRADES;
  LD.KEYWORDS = KEYWORDS;
  LD.ALL_FORMS = ALL_FORMS;
  LD.FORM_BY_ID = FORM_BY_ID;
  LD.DESIGN_COUNT = DESIGNS;
  LD.COUNTER_BONUS = COUNTER_BONUS;
  LD.counterBonus = counterBonus;
  LD.makeCardInstance = makeCardInstance;
})(typeof window !== 'undefined' ? window : globalThis);
