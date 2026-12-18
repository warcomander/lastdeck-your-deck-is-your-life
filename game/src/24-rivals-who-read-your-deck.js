// 24 named rivals who read your deck: each plays from a face-up hand,
// declares NEXT / THEN intent, and hunts a different weakness in a
// deck that is also your life total — millers burn it, thieves steal
// from it, mirrors copy your ace. The last table seats THE HOUSE.
(function (g) {
  'use strict';
  const LD = g.LD || (g.LD = {});

  // name, title, suit, trait, traitText, lifeBonus, aggression 1-5
  const RIVALS = [
    ['MABEL QUILL', 'the Receipt Keeper', 'tide', 'TAX', 'Burns 1 extra card when she hits you.', 0, 2],
    ['OLD FENWICK', 'the Drowned Dealer', 'tide', 'MILL', 'His strikes burn 2 extra cards.', 2, 3],
    ['SISTER CINDER', 'of the Ash Chapel', 'ember', 'BURN', 'Her SURGE strikes twice.', 0, 4],
    ['THE THIMBLEMAN', 'who sews shut hands', 'thorn', 'LOCK', 'Your HOLD growth is halved.', 2, 2],
    ['CAPTAIN GALE', 'the Unpaid Wind', 'gale', 'SWIFT', 'Plays a second card every other turn.', 0, 3],
    ['MADAME LEDGER', 'auditor of the dead', 'tide', 'AUDIT', 'Copies your strongest lane card.', 4, 3],
    ['BRAMBLE JACK', 'the Hedge Knight', 'thorn', 'THORNS', 'Your lane wins burn 1 of your cards.', 4, 2],
    ['THE UNDERTAKER', 'of Tables', 'ember', 'GRAVE', 'His dead beasts return once, ELDER.', 4, 3],
    ['PIPPA VANE', 'the Kite Thief', 'gale', 'STEAL', 'Steals your top card into her hand.', 2, 4],
    ['DOCTOR MOTH', 'who eats wardrobes', 'ember', 'EAT', 'Eats a card from your hand each clash.', 2, 3],
    ['THE GLASS ABBESS', 'of the Clear Table', 'tide', 'MIRROR', 'Reflects 2 damage to your deck.', 6, 2],
    ['RUSTY TOM', 'the Scrap Baron', 'gale', 'SCRAP', 'His ANCHOR lanes shield 4, not 2.', 6, 2],
    ['WIDOW HARROW', 'who farms graves', 'thorn', 'HARVEST', 'Grows +1/+1 whenever a card burns.', 4, 4],
    ['THE CARTOGRAPHER', 'of Lost Decks', 'gale', 'MAP', 'Always strikes your weakest lane.', 4, 4],
    ['FATHER FLINT', 'the Spark Confessor', 'ember', 'CONFESS', 'You reveal your hand; he counters it.', 6, 4],
    ['THE BELLRINGER', 'at the Last Table', 'tide', 'BELL', 'Every 3rd turn his strike doubles.', 6, 3],
    ['QUEEN OF CUTLERY', 'the Forked Crown', 'thorn', 'FORK', 'Her BROADSIDE hits your deck too.', 8, 4],
    ['THE PAPER SAINT', 'who folded himself', 'gale', 'FOLD', 'Folds: first lethal strike leaves him at 1.', 8, 3],
    ['GRANDMA VESPER', 'the Pawnbroker Retired', 'ember', 'PAWN', 'Buys your burned cards as her units.', 8, 4],
    ['THE INKBLOT', 'that reads you back', 'tide', 'INK', 'Plays the counter-suit to your ace.', 10, 5],
    ['SAINT NOBODY', 'patron of empty decks', 'thorn', 'EMPTY', 'Stronger the fewer cards you hold.', 10, 5],
    ['THE FINAL AUDITOR', 'with the red pen', 'ember', 'REDPEN', 'Crosses out your strongest keyword.', 12, 5],
    ['MOTHER OF ENDINGS', 'who closes books', 'gale', 'CLOSE', 'Burns 3 extra; heals when you transfuse.', 12, 5],
    ['THE HOUSE', 'itself, dealing', 'ember', 'HOUSE', 'Every trait at once, one per turn.', 16, 5],
  ].map(([name, title, suit, trait, traitText, lifeBonus, aggression], i) => ({
    index: i, name, title, suit, trait, traitText, lifeBonus, aggression,
    initials: name.split(' ').map((w) => w[0]).slice(0, 2).join(''),
  }));

  function rivalForTable(table) {
    // 40 tables seat the 24 rivals, elites repeat stronger, THE HOUSE last.
    if (table >= 40) return RIVALS[23];
    const idx = Math.min(22, Math.floor((table - 1) * 23 / 39));
    return RIVALS[idx];
  }

  function rivalLifeForTable(table) {
    const rival = rivalForTable(table);
    return 12 + table + rival.lifeBonus + (table % 5 === 0 ? 6 : 0);
  }

  LD.RIVALS = RIVALS;
  LD.rivalForTable = rivalForTable;
  LD.rivalLifeForTable = rivalLifeForTable;
})(typeof window !== 'undefined' ? window : globalThis);
