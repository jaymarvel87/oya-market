/* Oya Market: Naija Whot rules and computer players. Own code, no dependencies. */
(function (root) {
  const SHAPES = ['circle', 'triangle', 'cross', 'square', 'star'];
  const NUMS = [
    [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14],
    [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14],
    [1, 2, 3, 5, 7, 10, 11, 13, 14],
    [1, 2, 3, 5, 7, 10, 11, 13, 14],
    [1, 2, 3, 4, 5, 7, 8],
  ];
  const DEFAULTS = { pickTwo: true, pickThree: true, defence: 'block', general: true, holdOn: true, suspension: true, plainFinish: false };

  function makeDeck() {
    const d = [];
    NUMS.forEach((l, s) => l.forEach((n) => d.push({ s: SHAPES[s], n, id: SHAPES[s] + n })));
    for (let i = 0; i < 5; i++) d.push({ s: 'whot', n: 20, id: 'whot' + i });
    return d;
  }
  function shuffle(a, rnd) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function isSpecial(c, r) {
    return c.s === 'whot' || (c.n === 1 && r.holdOn) || (c.n === 2 && r.pickTwo) || (c.n === 5 && r.pickThree) || (c.n === 8 && r.suspension) || (c.n === 14 && r.general);
  }
  function newGame(players, rules, rnd) {
    rnd = rnd || Math.random;
    const r = Object.assign({}, DEFAULTS, rules);
    const market = shuffle(makeDeck(), rnd);
    const hands = [];
    for (let p = 0; p < players; p++) hands.push(market.splice(0, players > 3 ? 5 : 6));
    let k = market.findIndex((c) => !isSpecial(c, r));
    const pile = market.splice(k, 1);
    return { n: players, rules: r, market, pile, hands, turn: 0, pick: 0, pickNum: 0, called: null, winner: null, counted: false, lacks: hands.map(() => ({})) };
  }
  const top = (g) => g.pile[g.pile.length - 1];
  function canPlay(g, p, c) {
    const r = g.rules;
    if (r.plainFinish && g.hands[p].length === 1 && isSpecial(c, r)) return false;
    if (g.pick) return r.defence !== 'none' && c.n === g.pickNum;
    if (c.s === 'whot') return true;
    if (g.called) return c.s === g.called;
    const t = top(g);
    return c.s === t.s || c.n === t.n;
  }
  const legal = (g, p) => g.hands[p].map((c, i) => i).filter((i) => canPlay(g, p, g.hands[p][i]));
  const after = (g, p, k) => (p + (k || 1)) % g.n;
  const cardPoints = (c) => (c.s === 'whot' ? 20 : c.s === 'star' ? c.n * 2 : c.n);
  const handPoints = (h) => h.reduce((a, c) => a + cardPoints(c), 0);

  function refill(g, rnd) {
    if (g.market.length || g.pile.length < 2) return false;
    const keep = g.pile.pop();
    g.market = shuffle(g.pile, rnd);
    g.pile = [keep];
    return true;
  }
  function countOut(g) {
    const pts = g.hands.map(handPoints);
    g.winner = pts.indexOf(Math.min(...pts));
    g.counted = true;
  }
  /* draw up to k cards for player p, returns events */
  function draw(g, p, k, rnd, ev) {
    let got = 0;
    for (let i = 0; i < k; i++) {
      if (!g.market.length && refill(g, rnd)) ev.push({ t: 'reshuffle' });
      if (!g.market.length) break;
      g.hands[p].push(g.market.pop());
      got++;
    }
    if (got) ev.push({ t: 'draw', p, k: got });
    return got;
  }
  /* move: {i: hand index, call?: shape} or {market: true} */
  function apply(g, move, rnd) {
    rnd = rnd || Math.random;
    const p = g.turn, ev = [], r = g.rules;
    if (g.winner !== null) return ev;
    if (move.market) {
      const k = g.pick || 1;
      if (!g.pick) g.lacks[p][g.called || top(g).s] = true;
      g.pick = 0; g.pickNum = 0;
      const got = draw(g, p, k, rnd, ev);
      if (k > 1) ev.push({ t: 'picked', p, k: got });
      g.turn = after(g, p);
      if (!g.market.length && !refill(g, rnd)) { countOut(g); ev.push({ t: 'count', p: g.winner }); }
      return ev;
    }
    const c = g.hands[p][move.i];
    if (!c || !canPlay(g, p, c)) throw new Error('illegal move');
    const blocking = g.pick > 0;
    g.hands[p].splice(move.i, 1);
    g.pile.push(c);
    g.called = null;
    g.lacks[p][c.s] = false;
    ev.push({ t: 'play', p, c });
    let next = after(g, p);
    const out = !g.hands[p].length;
    if (blocking) {
      if (r.defence === 'stack') { g.pick += c.n === 2 ? 2 : 3; ev.push({ t: 'stack', p: next, k: g.pick }); }
      else { g.pick = 0; g.pickNum = 0; ev.push({ t: 'blocked', p }); }
    } else if (c.s === 'whot') {
      if (!out) { g.called = SHAPES.includes(move.call) ? move.call : SHAPES[0]; ev.push({ t: 'call', p, s: g.called }); }
    } else if (c.n === 1 && r.holdOn) { next = p; ev.push({ t: 'holdon', p }); }
    else if (c.n === 8 && r.suspension) { ev.push({ t: 'suspend', p: next }); next = after(g, p, 2); }
    else if ((c.n === 2 && r.pickTwo) || (c.n === 5 && r.pickThree)) {
      g.pick = c.n === 2 ? 2 : 3; g.pickNum = c.n;
      ev.push({ t: 'pick', p: next, k: g.pick });
    } else if (c.n === 14 && r.general) {
      ev.push({ t: 'general', p });
      for (let k = 1; k < g.n; k++) draw(g, after(g, p, k), 1, rnd, ev);
      next = p;
    }
    if (out) {
      /* a pick card played last still makes the next person pick, then the game ends */
      if (g.pick) { draw(g, after(g, p), g.pick, rnd, ev); g.pick = 0; }
      g.winner = p; ev.push({ t: 'win', p });
      return ev;
    }
    if (g.hands[p].length === 1) ev.push({ t: 'last', p });
    g.turn = next;
    if (!g.market.length && !refill(g, rnd)) { countOut(g); ev.push({ t: 'count', p: g.winner }); }
    return ev;
  }

  /* Computer players only ever read their own hand, the pile and card counts. */
  function bestShape(g, p, skip, level) {
    const h = g.hands[p];
    const next = after(g, p);
    let best = SHAPES[0], v = -1e9;
    SHAPES.forEach((s) => {
      let x = h.filter((c, i) => i !== skip && c.s === s).length;
      if (level >= 4 && g.lacks[next][s]) x += 2.5;
      if (x > v) { v = x; best = s; }
    });
    return best;
  }
  function chooseMove(g, p, level, rnd) {
    rnd = rnd || Math.random;
    const L = legal(g, p);
    if (!L.length) return { market: true };
    const h = g.hands[p];
    const withCall = (i) => (h[i].s === 'whot' ? { i, call: level === 1 ? SHAPES[Math.floor(rnd() * 5)] : bestShape(g, p, i, level) } : { i });
    if (level >= 4) return masterMove(g, p, L, rnd);
    if (level === 1 || (level === 2 && rnd() < 0.5)) return withCall(L[Math.floor(rnd() * L.length)]);
    const next = after(g, p);
    const danger = g.hands[next].length <= 3 || g.hands.some((x, q) => q !== p && x.length <= 2);
    const r = g.rules;
    let best = L[0], bv = -1e9;
    L.forEach((i) => {
      const c = h[i];
      const same = h.filter((q, j) => j !== i && q.s === c.s).length;
      const attack = (c.n === 2 && r.pickTwo) || (c.n === 5 && r.pickThree) || (c.n === 14 && r.general) || (c.n === 8 && r.suspension);
      let v = same * 2 + rnd() * 0.5;
      if (c.s === 'whot') v = h.length <= 2 ? 30 : level >= 3 ? -12 : -4;
      else {
        v += cardPoints(c) * (level >= 3 ? 0.12 : 0.02);
        if (attack) v += danger ? 14 : level >= 3 ? (h.length > 3 ? -1 : 6) : 4;
        if (c.n === 1 && r.holdOn) v += same || h.some((q, j) => j !== i && q.n === 1) ? 8 : -1;
        if (c.n === 14 && r.general && h.some((q, j) => j !== i && (q.s === c.s || q.n === 14))) v += 6;
        if (level >= 4) {
          if (g.lacks[next][c.s]) v += 5;
          if (h.length === 2) v += h.some((q, j) => j !== i && (q.s === c.s || q.n === c.n || q.s === 'whot')) ? 20 : 0;
        }
      }
      if (v > bv) { bv = v; best = i; }
    });
    return withCall(best);
  }

  /* Master: weights tuned over thousands of simulated games. Tracks which shapes you could not follow. */
  function masterMove(g, p, L, rnd) {
    const h = g.hands[p], nx = after(g, p), nl = g.hands[nx].length;
    let best = L[0], bv = -1e9;
    L.forEach((i) => {
      const c = h[i];
      const same = h.filter((q, j) => j !== i && q.s === c.s).length;
      const nums = h.filter((q, j) => j !== i && q.n === c.n).length;
      let v;
      if (c.s === 'whot') v = h.length <= 2 ? 30 : -16;
      else {
        v = same * -0.35 + nums * -1.6 + cardPoints(c) * 0.13 + rnd() * 0.3;
        if (c.n === 2 || c.n === 5 || c.n === 14) v += nl <= 3 ? 4.5 : 0.2;
        if (c.n === 8) v += 0.75;
        if (c.n === 1) v += same || nums ? 1.5 : -1;
        if (c.n === 14 && (same || nums)) v += 8;
        if (g.lacks[nx][c.s]) v += 2;
        if (!same && !nums) v += 1.3;
      }
      if (v > bv) { bv = v; best = i; }
    });
    if (h[best].s !== 'whot') return { i: best };
    let call = SHAPES[0], cv = -1e9;
    SHAPES.forEach((s) => {
      const x = h.filter((c, i) => i !== best && c.s === s).length + (g.lacks[nx][s] ? 0.9 : 0);
      if (x > cv) { cv = x; call = s; }
    });
    return { i: best, call };
  }

  const api = { SHAPES, DEFAULTS, makeDeck, newGame, apply, legal, canPlay, chooseMove, top, isSpecial, handPoints, cardPoints };
  if (typeof module !== 'undefined') module.exports = api; else root.Whot = api;
})(this);
