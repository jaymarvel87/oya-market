/* Oya Market: screens, turns, motion, sound. */
(function () {
  const W = window.Whot, A = window.Art;
  const $ = (s, e) => (e || document).querySelector(s);
  const $$ = (s, e) => [...(e || document).querySelectorAll(s)];
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('om_' + k)); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { v === null ? localStorage.removeItem('om_' + k) : localStorage.setItem('om_' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };

  const PEOPLE = {
    tobi: { name: 'Small Tobi', lvl: 1, tag: 'Easy', say: { start: ['I go try o.', 'Abeg take am easy.'], hit: ['Ah! Me again?', 'This one pain me.'], attack: ['Oya carry!', 'Sorry o, big person.'], market: ['Market again...', 'Nothing for me.'], last: ['Last card! I no believe am.'], win: ['I win? Me?!'], lose: ['Teach me that move.'] } },
    ronke: { name: 'Sisi Ronke', lvl: 2, tag: 'Medium', say: { start: ['Shine your eye.', 'I no dey carry last.'], hit: ['You get mind.', 'Okay. I don see you.'], attack: ['Take am, my dear.', 'No vex.'], market: ['Just shopping.', 'Market dey sweet.'], last: ['Last card. Fine girl no dey lose.'], win: ['I tell you.'], lose: ['Na luck. Run am again.'] } },
    etim: { name: 'Oga Etim', lvl: 3, tag: 'Hard', say: { start: ['Sit down properly.', 'I played this before your time.'], hit: ['Hmm. Bold.', 'You will pay for that.'], attack: ['Carry your load.', 'Discipline.'], market: ['Patience is strategy.', 'No shaking.'], last: ['One card. Pray.'], win: ['Experience.'], lose: ['Well played. Don\'t boast.'] } },
    ekaette: { name: 'Mama Ekaette', lvl: 4, tag: 'Master', say: { start: ['Sit, my child.', 'Let me see what you know.'], hit: ['Is that so?', 'I will remember this.'], attack: ['Take it, my child.', 'I saw you had no answer.'], market: ['I can wait.', 'Small thing.'], last: ['Watch Mama.'], win: ['Go and practise.'], lose: ['Ehen! Now you are playing.'] } },
  };
  const LOOKS = { adire: { name: 'Adire', bar: '#161b4a' }, poster: { name: 'Poster', bar: '#f4f3f0' }, glass: { name: 'Night Glass', bar: '#061419' } };
  const SPEEDS = { relaxed: 1.45, normal: 1, fast: 0.55 };
  const RULE_UI = [
    ['pickTwo', '2 is Pick Two'], ['pickThree', '5 is Pick Three'], ['holdOn', '1 is Hold On'], ['suspension', '8 is Suspension'],
    ['general', '14 is General Market'], ['plainFinish', 'Last card cannot be a special card'],
  ];

  const set = Object.assign({ look: 'adire', sound: true, buzz: true, speed: 'normal', opps: ['ronke'] }, store.get('set', {}));
  let rules = Object.assign({}, W.DEFAULTS, store.get('rules', {}));
  const wins = store.get('wins', {});
  let G = null, opps = [], run = 0, busy = false, installEvt = null;

  const saveSet = () => store.set('set', set);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms * SPEEDS[set.speed]));

  /* sound and vibration, all generated on the phone */
  let ac = null;
  function tone(f, d, type, vol, to, at) {
    if (!set.sound || !ac) return;
    const t = ac.currentTime + (at || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(vol || 0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
  }
  const sfx = {
    tap: () => tone(520, 0.05, 'sine', 0.1),
    slap: () => { tone(170, 0.09, 'square', 0.12, 70); tone(900, 0.04, 'triangle', 0.08, 300); },
    draw: () => tone(330, 0.08, 'triangle', 0.12, 520),
    no: () => tone(140, 0.14, 'sawtooth', 0.07, 110),
    hit: () => [300, 240, 180].forEach((f, i) => tone(f, 0.12, 'square', 0.09, 0, i * 0.08)),
    good: () => [523, 659, 784].forEach((f, i) => tone(f, 0.14, 'triangle', 0.15, 0, i * 0.07)),
    win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.17, 0, i * 0.11)),
    lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.28, 'triangle', 0.14, 0, i * 0.15)),
  };
  const buzz = (p) => { if (set.buzz && navigator.vibrate) navigator.vibrate(p); };
  addEventListener('pointerdown', () => { if (!ac && window.AudioContext) ac = new AudioContext(); if (ac && ac.state === 'suspended') ac.resume(); });

  function card(c, attrs) {
    const label = c.s === 'whot' ? 'Whot 20' : `${c.s} ${c.n}`;
    const tag = c.s === 'whot' ? '' : c.n === 1 && rules.holdOn ? 'HOLD ON' : c.n === 2 && rules.pickTwo ? 'PICK 2' : c.n === 5 && rules.pickThree ? 'PICK 3' : c.n === 8 && rules.suspension ? 'SUSPEND' : c.n === 14 && rules.general ? 'MARKET' : c.s === 'star' ? `counts ${c.n * 2}` : '';
    const mid = c.s === 'whot' ? '<span class="whot"><b>Whot</b><i>call a shape</i></span>' : A.shape(c.s);
    const corner = `<span class="n">${c.n}${c.s === 'whot' ? '' : A.shape(c.s, 'mini')}</span>`;
    return `<button class="card ${c.s === 'whot' ? 'isWhot' : ''}" aria-label="${label}" ${attrs || ''}>${corner}${mid}${tag ? `<em>${tag}</em>` : ''}${corner.replace('class="n"', 'class="n end"')}</button>`;
  }
  const back = (cls) => `<span class="card back ${cls || ''}"><b>oya</b></span>`;

  function applyLook() {
    document.documentElement.dataset.look = set.look;
    $('meta[name=theme-color]').content = LOOKS[set.look].bar;
  }

  /* ---------- home ---------- */
  function home() {
    run++; busy = false; G = null; closeSheet();
    const saved = store.get('game', null);
    $('#app').innerHTML = `<main class="home">
      <header class="brand"><h1><span>Oya</span> <span>Market</span></h1><p>Naija Whot. No ads, works offline.</p></header>
      <div class="looks" role="group" aria-label="Choose a look">${Object.entries(LOOKS).map(([k, v]) => `<button data-pick="${k}" aria-pressed="${set.look === k}">${v.name}</button>`).join('')}</div>
      <h2>Who is at the table? <small>pick 1 to 3</small></h2>
      <div class="people">${Object.entries(PEOPLE).map(([k, p]) => `<button class="person" data-p="${k}" aria-pressed="${set.opps.includes(k)}"><span class="face">${A.face(k)}</span><b>${p.name}</b><i>${p.tag}${wins[k] ? `, beaten ${wins[k]}x` : ''}</i></button>`).join('')}</div>
      <div class="actions">
        ${saved ? '<button class="btn primary" id="resume">Continue your game</button>' : ''}
        <button class="btn ${saved ? '' : 'primary'}" id="play">Deal the cards</button>
        <div class="two"><button class="btn quiet" id="rules">House rules</button><button class="btn quiet" id="settings">Settings</button></div>
      </div></main>`;
    $$('[data-pick]').forEach((b) => (b.onclick = () => { set.look = b.dataset.pick; saveSet(); applyLook(); sfx.tap(); $$('[data-pick]').forEach((x) => x.setAttribute('aria-pressed', x === b)); }));
    $$('[data-p]').forEach((b) => (b.onclick = () => {
      const k = b.dataset.p, at = set.opps.indexOf(k);
      if (at >= 0) { if (set.opps.length > 1) set.opps.splice(at, 1); } else { if (set.opps.length === 3) set.opps.shift(); set.opps.push(k); }
      saveSet(); sfx.tap(); buzz(10);
      $$('[data-p]').forEach((x) => x.setAttribute('aria-pressed', set.opps.includes(x.dataset.p)));
    }));
    $('#play').onclick = () => (saved ? confirmSheet('Start a new game?', 'The game you left will be cleared.', 'New game', () => start()) : start());
    if (saved) $('#resume').onclick = () => { G = saved.g; opps = saved.opps; rules = G.rules; table(); loop(++run); };
    $('#rules').onclick = rulesSheet;
    $('#settings').onclick = settingsSheet;
  }

  /* ---------- sheets ---------- */
  function sheet(html, cls) {
    closeSheet();
    const d = document.createElement('div');
    d.className = 'veil ' + (cls || '');
    d.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
    document.body.append(d);
    return d;
  }
  const closeSheet = () => $$('.veil').forEach((e) => e.remove());
  function confirmSheet(title, text, yes, fn) {
    const d = sheet(`<h2>${title}</h2><p>${text}</p><button class="btn primary" data-y>${yes}</button><button class="btn quiet" data-n>Go back</button>`);
    $('[data-y]', d).onclick = () => { closeSheet(); fn(); };
    $('[data-n]', d).onclick = closeSheet;
  }
  function rulesSheet() {
    const inGame = !!G;
    const r = store.get('rules', null) || rules;
    const d = sheet(`<h2>House rules</h2>${inGame ? '<p>Changes apply from your next deal.</p>' : '<p>Set it the way your people play.</p>'}
      <fieldset><legend>When someone plays Pick Two or Pick Three</legend>
      ${[['block', 'Same number blocks it'], ['stack', 'Same number adds on and passes it'], ['none', 'No defence, just pick']].map(([v, t]) => `<label><input type="radio" name="def" value="${v}" ${r.defence === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>
      <fieldset><legend>Special cards</legend>${RULE_UI.map(([k, t]) => `<label><input type="checkbox" data-r="${k}" ${r[k] ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>
      <p class="fine">Whot 20 goes on anything and calls a shape. If the market finishes for good, the lowest count wins and stars count double.</p>
      <button class="btn primary" data-ok>Save rules</button>`);
    $('[data-ok]', d).onclick = () => {
      const n = { defence: $('input[name=def]:checked', d).value };
      $$('[data-r]', d).forEach((i) => (n[i.dataset.r] = i.checked));
      store.set('rules', n);
      if (!inGame) rules = n;
      closeSheet(); sfx.tap();
    };
  }
  function settingsSheet() {
    const standalone = matchMedia('(display-mode: standalone)').matches;
    const d = sheet(`<h2>Settings</h2>
      <label class="row"><span>Sound</span><input type="checkbox" data-k="sound" ${set.sound ? 'checked' : ''}></label>
      <label class="row"><span>Vibration</span><input type="checkbox" data-k="buzz" ${set.buzz ? 'checked' : ''}></label>
      <fieldset><legend>Game speed</legend><div class="seg">${Object.keys(SPEEDS).map((s) => `<button data-s="${s}" aria-pressed="${set.speed === s}">${s[0].toUpperCase() + s.slice(1)}</button>`).join('')}</div></fieldset>
      <fieldset><legend>Look</legend><div class="seg">${Object.entries(LOOKS).map(([k, v]) => `<button data-l="${k}" aria-pressed="${set.look === k}">${v.name}</button>`).join('')}</div></fieldset>
      ${standalone ? '' : '<button class="btn" data-install>Install on this phone</button><p class="fine" data-how hidden>Open your browser menu and choose "Add to Home screen" or "Install app".</p>'}
      <p class="fine">The computer never sees your cards.</p>
      <button class="btn primary" data-ok>Done</button>`);
    $$('[data-k]', d).forEach((i) => (i.onchange = () => { set[i.dataset.k] = i.checked; saveSet(); buzz(20); sfx.tap(); }));
    const seg = (attr, key, then) => $$(`[data-${attr}]`, d).forEach((b) => (b.onclick = () => { set[key] = b.dataset[attr]; saveSet(); $$(`[data-${attr}]`, d).forEach((x) => x.setAttribute('aria-pressed', x === b)); then && then(); sfx.tap(); }));
    seg('s', 'speed');
    seg('l', 'look', () => { applyLook(); if (G) render(); else home(), settingsSheet(); });
    const ins = $('[data-install]', d);
    if (ins) ins.onclick = async () => { if (installEvt) { installEvt.prompt(); await installEvt.userChoice; installEvt = null; } else $('[data-how]', d).hidden = false; };
    $('[data-ok]', d).onclick = closeSheet;
  }
  function pickShape() {
    return new Promise((res) => {
      const d = sheet(`<h2>Call a shape</h2><p>The next card must match it.</p><div class="shapes">${W.SHAPES.map((s) => `<button data-s="${s}">${A.shape(s)}<span>${s}</span><i>you hold ${G.hands[0].filter((c) => c.s === s).length}</i></button>`).join('')}</div><button class="btn quiet" data-x>Cancel</button>`);
      $$('[data-s]', d).forEach((b) => (b.onclick = () => { closeSheet(); res(b.dataset.s); }));
      $('[data-x]', d).onclick = () => { closeSheet(); res(null); };
    });
  }

  /* ---------- table ---------- */
  function start() {
    rules = Object.assign({}, W.DEFAULTS, store.get('rules', {}));
    opps = set.opps.slice().sort((a, b) => PEOPLE[a].lvl - PEOPLE[b].lvl);
    G = W.newGame(opps.length + 1, rules);
    G.turn = store.get('first', 0) % G.n; store.set('first', G.turn + 1);
    save(); table(); const id = ++run;
    deal(id).then(() => { if (id !== run) return; const k = opps[Math.floor(Math.random() * opps.length)]; speak(k, 'start'); loop(id); });
  }
  const save = () => store.set('game', G && G.winner === null ? { g: G, opps } : null);
  function table() {
    $('#app').innerHTML = `<main class="table n${opps.length}">
      <nav><button class="ib" id="back" aria-label="Leave table"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><strong>Oya Market</strong>
      <button class="ib" id="gear" aria-label="Settings"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></nav>
      <section class="opps">${opps.map((k, i) => `<div class="opp" data-o="${i + 1}"><span class="face">${A.face(k)}</span><span class="who"><b>${PEOPLE[k].name}</b><i>${PEOPLE[k].tag}</i></span><span class="count"></span><span class="bubble" hidden></span></div>`).join('')}</section>
      <section class="centre">
        <div class="piles"><button id="market" aria-label="Go to market">${back('s3')}${back('s2')}${back('main')}<span class="cap"></span></button><div id="pile"><div id="top"></div><span class="cap"></span></div></div>
        <div id="status" role="status" aria-live="polite"></div>
      </section>
      <section class="mine"><div class="me"><b>You</b><span></span></div><div id="hand"></div></section>
    </main>`;
    $('#back').onclick = () => confirmSheet('Leave the table?', 'Your game is saved. You can continue it from the home page.', 'Leave', home);
    $('#gear').onclick = settingsSheet;
    $('#market').onclick = () => { if (myTurn()) human({ market: true }); };
    render();
  }
  const myTurn = () => G && G.winner === null && G.turn === 0 && !busy;
  function status(text) { const e = $('#status'); if (e) e.textContent = text; }
  function idleStatus() {
    if (!G || G.winner !== null) return;
    if (G.turn !== 0) return status(`${PEOPLE[opps[G.turn - 1]].name} is thinking`);
    if (G.pick) return status(G.rules.defence === 'none' ? `Go to market: ${G.pick} cards` : W.legal(G, 0).length ? `Play a ${G.pickNum} or pick ${G.pick}` : `Go to market: ${G.pick} cards`);
    if (!W.legal(G, 0).length) return status('Nothing fits. Tap the market');
    status(G.called ? `Your turn. Play a ${G.called}` : 'Your turn');
  }
  function render(hideFrom) {
    if (!G || !$('#hand')) return;
    const h = G.hands[0], mine = myTurn(), L = mine ? W.legal(G, 0) : [];
    $('#top').innerHTML = card(W.top(G), 'tabindex="-1"');
    $('#pile .cap').innerHTML = G.called ? `<span class="called">${A.shape(G.called, 'mini')} ${G.called}</span>` : G.pick ? `<span class="called">pick ${G.pick}</span>` : '';
    $('#market .cap').textContent = `Market ${G.market.length}`;
    $('#market').classList.toggle('go', mine && !L.length);
    opps.forEach((k, i) => {
      const e = $(`[data-o="${i + 1}"]`);
      e.classList.toggle('on', G.turn === i + 1 && G.winner === null);
      e.classList.toggle('low', G.hands[i + 1].length === 1);
      $('.count', e).textContent = G.hands[i + 1].length;
    });
    $('.me span').textContent = `${h.length} ${h.length === 1 ? 'card' : 'cards'}`;
    $('.mine').classList.toggle('on', G.turn === 0 && G.winner === null);
    const hand = $('#hand');
    const at = hand.scrollLeft;
    hand.innerHTML = h.map((c, i) => card(c, `data-i="${i}" style="--i:${i - (h.length - 1) / 2}" ${i >= (hideFrom === undefined ? 99 : hideFrom) ? 'data-hide' : ''}`).replace('class="card ', `class="card ${mine && L.includes(i) ? 'can ' : mine ? 'cant ' : ''}`)).join('');
    const cw = hand.firstElementChild ? hand.firstElementChild.offsetWidth : 70, room = hand.clientWidth - 24;
    const step = h.length > 1 ? Math.max(34, Math.min(cw + 6, (room - cw) / (h.length - 1))) : cw;
    hand.style.setProperty('--lap', `${step - cw}px`);
    hand.classList.toggle('many', h.length > 6);
    hand.scrollLeft = at;
    $$('.card', hand).forEach((e) => (e.onclick = () => tapCard(e)));
  }
  async function tapCard(e) {
    if (!myTurn()) return;
    const i = +e.dataset.i, c = G.hands[0][i];
    if (!W.canPlay(G, 0, c)) {
      sfx.no(); buzz(30); e.classList.add('shake'); setTimeout(() => e.classList.remove('shake'), 350);
      status(G.pick ? (G.rules.defence === 'none' ? 'No defence. Go to market' : `Only a ${G.pickNum} can stop that`) : G.rules.plainFinish && G.hands[0].length === 1 && W.isSpecial(c, G.rules) ? 'You cannot finish on a special card. Go to market' : `Match the ${G.called || W.top(G).s + ' or the number ' + W.top(G).n}`);
      return;
    }
    let call;
    if (c.s === 'whot' && G.hands[0].length > 1 && !G.pick) { busy = true; call = await pickShape(); busy = false; if (!call || !G) return; }
    human({ i, call });
  }
  async function human(move) {
    const id = run;
    await perform(id, move);
    if (id === run) loop(id);
  }

  const rect = (e) => e.getBoundingClientRect();
  async function fly(html, from, to, ms, spin) {
    const e = document.createElement('div');
    e.className = 'fly';
    e.innerHTML = html;
    const w = to.width || 70, h = to.height || 100;
    Object.assign(e.style, { left: to.left + 'px', top: to.top + 'px', width: w + 'px', height: h + 'px' });
    document.body.append(e);
    const dx = from.left + from.width / 2 - to.left - w / 2, dy = from.top + from.height / 2 - to.top - h / 2;
    const a = e.animate([{ transform: `translate(${dx}px,${dy}px) scale(${Math.max(0.4, Math.min(1.2, from.width / w))}) rotate(${spin || 0}deg)` }, { transform: `translate(${dx * 0.4}px,${dy * 0.4 - 40}px) scale(1.12) rotate(${(spin || 0) / 3}deg)`, offset: 0.55 }, { transform: 'none' }], { duration: ms * SPEEDS[set.speed], easing: 'cubic-bezier(.3,.7,.25,1)', fill: 'both' });
    await a.finished.catch(() => {});
    e.remove();
  }
  async function deal(id) {
    busy = true;
    const n = G.hands[0].length;
    render(0);
    status('Sharing the cards');
    for (let i = 0; i < n; i++) {
      for (let p = 1; p < G.n; p++) fly(back(), rect($('#market .back.main')), rect($(`[data-o="${p}"] .face`)), 300, 90);
      const slot = $(`#hand [data-i="${i}"]`);
      sfx.draw();
      await fly(card(G.hands[0][i]), rect($('#market .back.main')), rect(slot), 230, -25);
      if (id !== run) return;
      slot.removeAttribute('data-hide');
    }
    busy = false;
    render();
  }
  function banner(text, kind, shapeName) {
    const e = document.createElement('div');
    e.className = 'banner ' + (kind || '');
    e.innerHTML = (shapeName ? A.shape(shapeName, 'mini') : '') + `<b>${text}</b>`;
    $('.centre') && $('.centre').append(e);
    setTimeout(() => e.remove(), 1300 * Math.max(0.8, SPEEDS[set.speed]));
  }
  function speak(k, what) {
    const i = opps.indexOf(k);
    const e = i < 0 ? null : $(`[data-o="${i + 1}"] .bubble`);
    if (!e) return;
    const l = PEOPLE[k].say[what];
    $$('.bubble').forEach((b) => (b.hidden = true));
    e.textContent = l[Math.floor(Math.random() * l.length)];
    e.hidden = false;
    clearTimeout(e.t);
    e.t = setTimeout(() => (e.hidden = true), 2600);
  }
  const who = (p) => (p === 0 ? 'You' : PEOPLE[opps[p - 1]].name);

  /* one move: state first (and saved), then the motion that shows it */
  async function perform(id, move) {
    busy = true;
    const p = G.turn;
    const from = p === 0 ? (move.market ? null : rect($(`#hand [data-i="${move.i}"]`))) : rect($(`[data-o="${p}"] .face`));
    const before = G.hands[0].length;
    const oldTop = W.top(G);
    const ev = W.apply(G, move);
    save();
    for (const x of ev) {
      if (id !== run) return;
      if (x.t === 'play') {
        if (p === 0) $(`#hand [data-i="${move.i}"]`).style.visibility = 'hidden';
        else $('#top').innerHTML = card(oldTop);
        await fly(card(x.c), from, rect($('#top')), 340, p === 0 ? -12 : 140);
        if (id !== run) return;
        sfx.slap(); buzz(p === 0 ? 18 : 8);
        render(p === 0 ? undefined : before);
        $('#top').classList.remove('land'); void $('#top').offsetWidth; $('#top').classList.add('land');
      } else if (x.t === 'draw') {
        const target = x.p === 0 ? $('#hand') : $(`[data-o="${x.p}"] .face`);
        if (x.p === 0) render(G.hands[0].length - x.k);
        for (let i = 0; i < Math.min(x.k, 6); i++) {
          sfx.draw();
          const slot = x.p === 0 ? $(`#hand [data-i="${G.hands[0].length - x.k + i}"]`) : target;
          if (x.p === 0) slot.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          await fly(back(), rect($('#market .back.main')), rect(slot), 250, 60);
          if (id !== run) return;
          if (x.p === 0) slot.removeAttribute('data-hide');
        }
        render();
      } else if (x.t === 'pick') {
        banner(`Pick ${x.k === 2 ? 'Two' : 'Three'}!`, 'hot'); sfx.hit(); buzz([60, 40, 60]);
        status(`${who(x.p)} ${x.p === 0 ? 'are' : 'is'} under pick ${x.k}`);
        if (x.p === 0 && p > 0) speak(opps[p - 1], 'attack'); else if (x.p > 0) speak(opps[x.p - 1], 'hit');
        await wait(650);
      } else if (x.t === 'stack') { banner(`Add on: ${x.k}`, 'hot'); sfx.hit(); buzz(60); await wait(650); }
      else if (x.t === 'blocked') { banner('Blocked!', 'good'); sfx.good(); buzz([30, 30, 30]); await wait(600); }
      else if (x.t === 'call') { banner(`I need ${x.s}`, '', x.s); sfx.good(); await wait(700); }
      else if (x.t === 'holdon') { banner('Hold On!'); sfx.good(); await wait(550); }
      else if (x.t === 'suspend') { banner(x.p === 0 ? 'You are suspended' : `${who(x.p)} suspended`, 'hot'); sfx.hit(); buzz(60); if (x.p > 0) speak(opps[x.p - 1], 'hit'); await wait(750); }
      else if (x.t === 'general') { banner('General Market!', 'hot'); sfx.hit(); buzz(80); await wait(350); }
      else if (x.t === 'last') { banner('Last card!', x.p === 0 ? 'good' : 'hot'); sfx.good(); buzz([40, 60, 40]); if (x.p > 0) speak(opps[x.p - 1], 'last'); await wait(700); }
      else if (x.t === 'picked') { if (x.p > 0) speak(opps[x.p - 1], 'hit'); }
      else if (x.t === 'reshuffle') { banner('Market restocked'); await wait(600); }
      else if (x.t === 'win' || x.t === 'count') { render(); await wait(350); if (id === run) finish(x.t === 'count'); return; }
    }
    if (move.market && p > 0 && !ev.some((x) => x.t === 'picked') && Math.random() < 0.3) speak(opps[p - 1], 'market');
    busy = G.turn !== 0; // stay locked while a computer player still has the turn
  }
  async function loop(id) {
    if (id !== run || !G || G.winner !== null) return;
    busy = false; render(); idleStatus();
    while (id === run && G.turn !== 0 && G.winner === null) {
      busy = true; render(); idleStatus();
      await wait(750);
      while (id === run && $('.veil')) await wait(300);
      if (id !== run) return;
      const k = opps[G.turn - 1];
      await perform(id, W.chooseMove(G, G.turn, PEOPLE[k].lvl));
      if (id !== run || G.winner !== null) return;
      if (G.turn === 0) break;
      await wait(250);
    }
    if (id === run && G.winner === null) { busy = false; render(); idleStatus(); }
  }
  function finish(counted) {
    const me = G.winner === 0;
    store.set('game', null);
    if (me) opps.forEach((k) => (wins[k] = (wins[k] || 0) + 1));
    store.set('wins', wins);
    const pts = G.hands.map(W.handPoints);
    const k = me ? opps[opps.length - 1] : opps[G.winner - 1];
    const line = PEOPLE[k].say[me ? 'lose' : 'win'][0];
    me ? (sfx.win(), buzz([80, 60, 80, 60, 220])) : (sfx.lose(), buzz(200));
    const d = sheet(`<h2 class="big">${me ? 'Check up!' : `${who(G.winner)} wins`}</h2>
      <div class="face xl">${A.face(k)}</div><q>${line}</q><p>${PEOPLE[k].name}${counted ? '. The market finished, so the lowest count won.' : ''}</p>
      <ul class="score">${G.hands.map((h, p) => `<li class="${p === G.winner ? 'w' : ''}"><span>${who(p)}</span><span>${h.length} left</span><b>${pts[p]}</b></li>`).join('')}</ul>
      <button class="btn primary" data-a>Deal again</button><button class="btn quiet" data-h>Change table</button>`, 'result ' + (me ? 'won' : 'lost'));
    if (me) confetti(d);
    $('[data-a]', d).onclick = () => { closeSheet(); start(); };
    $('[data-h]', d).onclick = home;
  }
  function confetti(d) {
    for (let i = 0; i < 40; i++) {
      const e = document.createElement('span');
      e.className = 'bit';
      e.innerHTML = A.shape(W.SHAPES[i % 5], 'mini');
      e.style.cssText = `left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.7}s;animation-duration:${1.6 + Math.random()}s;color:${['#e4472b', '#0f9d8f', '#f4f1ea', '#e83e8c', '#3f6bff'][i % 5]}`;
      d.append(e);
    }
  }

  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; });
  addEventListener('resize', () => render());
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
  const q = new URLSearchParams(location.search).get('look');
  if (LOOKS[q]) set.look = q;
  applyLook();
  home();
  window.__om = { get G() { return G; }, get busy() { return busy; } };
})();
