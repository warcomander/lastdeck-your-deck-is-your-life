// 40 tables on the road to THE HOUSE, 60 charms (20 families x 3
// tiers, every tier wired into the rules), 36 house rules (12 rules x
// 3 strengths) that reprice energy, burning and transfusing per table.
(function (g) {
  'use strict';
  const LD = g.LD || (g.LD = {});

  const TABLE_NAMES = [
    'The Folding Table', 'Receipt Row', 'The Drowned Parlour', 'Ash Chapel Steps',
    'Thimble Alley', 'The Unpaid Wind', 'Ledger Court', 'Bramble Gate',
    'The Undertaker\'s Yard', 'Kite Market', 'The Moth Wardrobe', 'Glass Cloister',
    'Scrap Baron\'s Yard', 'Widow\'s Furrow', 'The Lost Map Room', 'Spark Confessional',
    'Bell Tower Table', 'The Forked Kitchen', 'Paper Saint\'s Cell', 'Vesper\'s Counter',
    'The Inkblot Study', 'Nobody\'s Chapel', 'Red Pen Office', 'Mother\'s Doorstep',
    'The Long Corridor', 'Candle Stair', 'The Counting House', 'Harbour of Last Cards',
    'The Velvet Vault', 'Thorn Observatory', 'The Gale Balcony', 'Ember Foundry',
    'Tide Tribunal', 'The Quiet Casino', 'Mirror Gallery', 'The Final Stair',
    'Antechamber of Odds', 'The House\'s Hallway', 'The House\'s Parlour', 'THE HOUSE ITSELF',
  ];

  const TABLES = TABLE_NAMES.map((name, i) => ({
    number: i + 1, name,
    kind: i === 39 ? 'FINAL' : (i + 1) % 5 === 0 ? 'ELITE' : (i + 1) % 7 === 0 ? 'REST' : 'DUEL',
  }));

  // 20 charm families x 3 tiers. effect keys are read by the rules:
  // energy, draw, shield, transfuse, ripen, counter, burnGuard, surge,
  // salvage, broadside, holdShield, firstStrike.
  const CHARM_FAMILIES = [
    ['Brass Heart', 'energy', 'Start each turn with +1 energy.'],
    ['Second Sleeve', 'draw', 'Draw +1 card each turn.'],
    ['Paper Aegis', 'shield', 'Your deck burns 1 less per strike.'],
    ['Blood Ledger', 'transfuse', 'TRANSFUSE shuffles 2 more cards back.'],
    ['Greenhouse Key', 'ripen', 'RIPEN and HOLD grow +1 more.'],
    ['Counterweight', 'counter', 'Suit counter bonus +1 ATK.'],
    ['Ash Glove', 'burnGuard', 'The first burn each table is free.'],
    ['Spark Charm', 'surge', 'SURGE strikes for +2.'],
    ['Tide Bell', 'salvage', 'SALVAGE shuffles 2 more cards back.'],
    ['Forked Banner', 'broadside', 'BROADSIDE hits for +1.'],
    ['Held Breath', 'holdShield', 'HOLD also shields your deck by 2.'],
    ['First Word', 'firstStrike', 'Your lanes strike first in a clash.'],
    ['Iron Bookmark', 'shield', 'Your deck burns 1 less per strike.'],
    ['Deep Pocket', 'draw', 'Draw +1 card each turn.'],
    ['Candle Crown', 'energy', 'Start each turn with +1 energy.'],
    ['Return Address', 'transfuse', 'TRANSFUSE shuffles 2 more cards back.'],
    ['Orchard Deed', 'ripen', 'RIPEN and HOLD grow +1 more.'],
    ['Wheel of Suits', 'counter', 'Suit counter bonus +1 ATK.'],
    ['Phoenix Receipt', 'burnGuard', 'The first burn each table is free.'],
    ['Last Word', 'firstStrike', 'Your lanes strike first in a clash.'],
  ];
  const CHARM_TIERS = ['I', 'II', 'III'];
  const CHARMS = [];
  for (const [family, effect, text] of CHARM_FAMILIES) {
    CHARM_TIERS.forEach((tier, t) => {
      CHARMS.push({
        id: `${family.toLowerCase().replace(/[^a-z]+/g, '-')}-${tier.toLowerCase()}`,
        name: `${family} ${tier}`, family, tier: t + 1, effect,
        value: t + 1, text,
      });
    });
  } // 60 charms

  // 12 house rules x 3 strengths; one is posted at every table.
  const RULE_FAMILIES = [
    ['Thin Air', 'energy', -1, 'Energy is scarce here.'],
    ['Generous House', 'energy', 1, 'The house deals you extra energy.'],
    ['Sharp Edges', 'burn', 1, 'Every strike burns 1 extra card.'],
    ['Soft Felt', 'burn', -1, 'The felt cushions every strike.'],
    ['Quick Hands', 'draw', 1, 'Draw an extra card each turn.'],
    ['Slow Table', 'draw', -1, 'The dealer is in no hurry.'],
    ['Blood Price', 'transfuse', 2, 'Transfusions return more blood.'],
    ['Dry Veins', 'transfuse', -2, 'Transfusions return less.'],
    ['Growing Season', 'ripen', 1, 'Everything ripens faster.'],
    ['Frost', 'ripen', -1, 'Nothing grows in the frost.'],
    ['Counter Season', 'counter', 1, 'Suit counters bite deeper.'],
    ['Even Suits', 'counter', -1, 'Suits barely counter here.'],
  ];
  const HOUSE_RULES = [];
  for (const [family, effect, delta, text] of RULE_FAMILIES) {
    [1, 2, 3].forEach((strength) => {
      HOUSE_RULES.push({
        id: `${family.toLowerCase().replace(/[^a-z]+/g, '-')}-${strength}`,
        name: `${family} ${'I'.repeat(strength)}`, family, effect,
        delta: delta * strength, strength, text,
      });
    });
  } // 36 house rules

  function houseRuleForTable(table, rng) {
    return HOUSE_RULES[Math.floor(rng() * HOUSE_RULES.length)];
  }

  LD.TABLES = TABLES;
  LD.CHARMS = CHARMS;
  LD.HOUSE_RULES = HOUSE_RULES;
  LD.houseRuleForTable = houseRuleForTable;
})(typeof window !== 'undefined' ? window : globalThis);
