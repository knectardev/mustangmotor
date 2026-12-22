(function () {
  'use strict';
  const C = window.CONFIG, CAT = window.CATALOG, P = C.products;
  const $ = s => document.querySelector(s), app = $('#app');
  const KEY = 'mustang-setup-v1';
  const blank = () => ({ bike: null, rear: null, parts: {}, skipped: {}, tile: 'small' });
  let S = blank(), draft = {}, mounted = '', introTimer = 0;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* storage off: keep going in memory */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const $$ = n => '$' + n.toLocaleString('en-US');
  const img = v => 'img/parts/' + v;

  /* ───────── rules ───────── */
  const vars = k => CAT[k].variants;
  const bike = () => C.bikes[S.bike];
  const hasPack = () => !!(bike() && bike().pack);
  const slotList = rear => ['seat', 'backrest'].concat(rear === 'none' ? [] : ['passenger'], ['lids'], rear === 'sissy' || rear === 'none' ? [] : ['tplid']);
  const discount = n => C.tiers[Math.min(n, Math.max(...Object.keys(C.tiers)))] || 0;
  const maxSave = rear => discount(slotList(rear).length);
  const count = () => Object.keys(S.parts).length;
  const partV = slot => S.parts[slot] && vars(S.parts[slot].key).find(v => v.sku === S.parts[slot].sku);
  const subtotal = () => Object.keys(S.parts).reduce((t, s) => t + partV(s).p, 0);
  const passengerKey = () => S.rear === 'sissy' ? 'sissy' : 'wrap';
  const keyFor = slot => slot === 'passenger' ? passengerKey() : slot;
  const steps = () => ['seat', 'backrest', 'passenger', 'lids'].concat(S.rear === 'tourpak' ? ['tplid'] : [], ['review']);
  const from = k => Math.min(...vars(k).map(v => v.p));
  const spec = v => v.o.filter(Boolean).join(', ') + ' thread';

  /* Best variant to go with a given seat, and whether it is a true match. */
  function match(key, seat) {
    if (!seat || key === 'seat') return { v: vars(key)[0], exact: true };
    const want = (C.patternMatch[key] || {})[seat.o[1]] || seat.o[1], th = seat.o[2], all = vars(key);
    const pat = all.filter(v => v.o[1] === want);
    const hit = pat.find(v => v.o[2] === th);
    if (hit) return { v: hit, exact: true, near: want !== seat.o[1] };
    return { v: pat.find(v => v.o[2] === 'Black') || pat[0] || all.find(v => v.o[2] === 'Black') || all[0], exact: false, pat: !!pat.length };
  }
  const current = key => vars(key).find(v => v.sku === draft[key]);
  function ensureDraft(key) {
    if (current(key)) return;
    const mine = S.parts[P[key].slot];
    draft[key] = mine && mine.key === key ? mine.sku : match(key, partV('seat')).v.sku;
  }
  function pick(key, oi, val) {
    const c = current(key), all = vars(key).filter(v => v.o[oi] === val);
    const keep = all.filter(v => v.o.slice(0, oi).every((x, j) => x === c.o[j]));
    const pool = keep.length ? keep : all;
    draft[key] = (pool.find(v => v.o.slice(oi + 1).every((x, j) => x === c.o[oi + 1 + j])) || pool.find(v => v.o[2] === c.o[2]) || pool[0]).sku;
  }

  /* One sentence on how this choice sits with the seat. */
  function fitNote(key, v) {
    const seat = partV('seat');
    if (key === 'seat') {
      if (v.o[0].startsWith('Heated')) return ['', 'The heated seat needs a Harley-Davidson adapter, part 69201599, sold separately. It comes in Deluxe with black thread only.'];
      return null;
    }
    if (key === 'tplid') return ['', 'Comes in smooth black vinyl only, so it goes with any seat thread.'];
    if (!seat) return key === 'backrest'
      ? ['warn', `This backrest only mounts to a Super Touring seat with a receiver (${v.o[1] === 'Deluxe' ? '79006' : '89660'}). <a href="#/build/seat">Add the seat</a>, or carry on if you already have one.`] : null;
    const m = match(key, seat), nm = P[key].name.toLowerCase();
    if (key === 'backrest' && v.o[1] !== seat.o[1])
      return ['warn', `Mustang lists this ${v.o[1]} backrest for the ${v.o[1]} seat. Yours is ${seat.o[1]}. ${matchBtn(key)}`];
    if (v.sku === m.v.sku) {
      if (m.near) return ['ok', `Closest match to your seat. This pad isn't made in ${seat.o[1]}, so we picked ${v.o[1]} in the same ${v.o[2]} thread.`];
      if (m.exact) return ['ok', `Matched to your seat: ${v.o[1]} pattern, ${v.o[2]} thread.`];
      return ['', `Your seat's ${seat.o[2]} thread isn't made for ${nm.endsWith('s') ? nm : 'the ' + nm}. We picked ${v.o[2]}, and you can change it below.`];
    }
    return ['', `Your seat is ${seat.o[1]} with ${seat.o[2]} thread. This one is ${v.o[1]} with ${v.o[2]}. ${matchBtn(key)}`];
  }
  const matchBtn = key => `<button class="link" data-act="match" data-key="${key}" data-k="match-${key}">Match my seat</button>`;
  const noteHTML = n => n ? `<p class="note ${n[0]}">${n[1]}</p>` : '';

  /* ───────── changes ───────── */
  function setRear(r, quiet) {
    if (S.rear === r) return [];
    const gone = [];
    const drop = slot => { if (S.parts[slot]) { gone.push(P[S.parts[slot].key].name); delete S.parts[slot]; } };
    drop('passenger'); if (r !== 'tourpak') drop('tplid');
    S.rear = r; delete S.skipped.passenger; delete S.skipped.tplid;
    if (gone.length && !quiet) toast(goneText(gone));
    return gone;
  }
  const goneText = g => g.join(' and ') + (g.length > 1 ? ' removed. They don\'t fit that choice.' : ' removed. It doesn\'t fit that choice.');
  function add(key) {
    const slot = P[key].slot;
    const gone = key === 'sissy' ? setRear('sissy', true) : key === 'wrap' || key === 'tplid' ? setRear('tourpak', true) : [];
    S.parts[slot] = { key, sku: current(key).sku }; delete S.skipped[slot];
    if (key === 'seat') Object.keys(draft).forEach(k => { if (k !== 'seat' && !S.parts[P[k].slot]) delete draft[k]; });
    save();
    return gone;
  }
  function drop(slot) { delete S.parts[slot]; save(); }

  /* ───────── shared bits ───────── */
  const names = () => Object.fromEntries(Object.keys(P).map(k => [k, [P[k].name, 'from ' + $$(from(k))]]));
  function threads() {
    const t = {}; Object.keys(S.parts).forEach(s => { t[s] = C.threads[partV(s).o[2]]; }); return t;
  }
  function states(now) {
    const st = {};
    ['seat', 'backrest', 'passenger', 'lids', 'tplid'].forEach(s => { st[s] = s === now ? 'now' : S.parts[s] ? 'on' : S.skipped[s] ? 'skip' : 'open'; });
    return st;
  }
  function paint(box, now, reoffer) {
    const st = states(now); if (reoffer) Object.keys(st).forEach(s => { if (st[s] === 'skip') st[s] = 'open'; });
    box.classList.toggle('guess', !S.rear);
    window.setSchematic(box, S.rear || 'tourpak', st, threads());
  }
  function ladder(n, rear) {
    const top = slotList(rear).length;
    return `<ol class="ladder" aria-label="Setup savings by number of parts">${Object.keys(C.tiers).map(Number).filter(t => t > 1 && t <= top).map(t =>
      `<li class="${n >= t ? 'hit' : n + 1 === t ? 'next' : ''}"><b class="num">${$$(C.tiers[t])} off</b>${t} parts</li>`).join('')}</ol>`;
  }
  function nudge() {
    const n = count(), left = slotList(S.rear).length, d = discount(n);
    if (n >= left) return `Every part added. You save <em>${$$(d)}</em>.`;
    if (n === 0) return 'Your second part starts the savings.';
    const nx = discount(n + 1);
    return d ? `You save <em>${$$(d)}</em>. One more part makes it <em>${$$(nx)}</em>.` : `Add one more part and save <em>${$$(nx)}</em>.`;
  }
  function optionsHTML(key) {
    const c = current(key), all = vars(key);
    return P[key].options.map((label, oi) => {
      if (!label) return '';
      const vals = [...new Set(all.map(v => v.o[oi]))];
      return `<fieldset class="opt"><legend>${label}: <b>${c.o[oi]}</b></legend><div class="vals">${vals.map(x => {
        const ok = all.some(v => v.o[oi] === x && v.o.slice(0, oi).every((y, j) => y === c.o[j]));
        const sw = label === 'Thread' ? `<span class="sw" style="--c:${C.threads[x]}"></span>` : '';
        return `<button type="button" class="val" data-act="opt" data-key="${key}" data-oi="${oi}" data-val="${x}" data-k="o-${key}-${oi}-${x}" aria-pressed="${x === c.o[oi]}" ${ok ? '' : `disabled title="Not made in this combination"`}>${sw}${x}</button>`;
      }).join('')}</div></fieldset>`;
    }).join('');
  }
  function shot(key) {
    const v = current(key), alt = vars(key).find(x => x.o[1] === v.o[1] && x.img);
    const cap = !v.img ? `No photo in ${v.o[2]} yet. Shown in ${alt.o[2]}.` : (C.captions[v.img] || '');
    return `<figure class="shot"><img src="${img(v.img || alt.img)}" alt="${P[key].title}, ${spec(alt && !v.img ? alt : v)}">${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
  }
  function priceLine(key) {
    const v = current(key), slot = P[key].slot, inSetup = S.parts[slot];
    let eff = '';
    if (!inSetup && count()) {
      const more = discount(count() + 1) - discount(count());
      if (more > 0) eff = `<span class="eff num">Adds ${$$(v.p - more)} after ${$$(more)} more off your setup</span>`;
    }
    return `<div class="pline"><span class="pr num">${$$(v.p)}</span>${eff}<span class="cap">Part ${v.sku}</span></div>`;
  }
  function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3800); }

  /* ───────── views ───────── */
  const V = {};

  V.home = {
    shell() {
      const b = bike() || {};
      return `<section class="dark"><div class="hero-in wrap">
        <h1 class="display" tabindex="-1">Seats and parts that fit your bike</h1>
        <p class="lede">Tell us what you ride. If we make a matching setup for it, we'll show you every part on the bike.</p>
        <form class="ymm" id="ymm">
          <div class="f"><label for="y1">Make</label><div class="sel"><select id="y1"><option>Harley-Davidson</option></select></div></div>
          <div class="f" style="flex-basis:120px"><label for="y2">Year</label><div class="sel"><select id="y2"><option>2023</option></select></div></div>
          <div class="f"><label for="y3">Model</label><div class="sel"><select id="y3">${Object.keys(C.bikes).map(k => `<option value="${k}" ${S.bike === k ? 'selected' : ''}>${C.bikes[k].model}</option>`).join('')}</select></div></div>
          <button class="btn" type="submit">Show my parts</button>
        </form>
        ${S.bike && !hasPack() ? `<p class="nomatch" role="status">Seats fit the ${b.short}, but there aren't enough matching parts for a full setup yet. On the live site this goes to the normal list of seats that fit.</p>` : ''}
      </div></section>
      <section class="sec wrap"><h2 class="display">${hasPack() ? 'Fits your ' + b.short : 'Popular for FL Touring'}</h2>
        <div class="cards">${Object.keys(P).filter(k => k !== 'sissy').map(k => `<a class="card" href="#/product/${k}"><img src="${img(P[k].hero)}" alt=""><span class="tx"><b>${P[k].title}</b><span>from ${$$(from(k))}</span></span></a>`).join('')}</div></section>`;
    }, update() {}
  };

  V.setup = {
    shell() {
      return `<section class="land">
        <div class="land-l dark">
          <p class="bikeline"><span>${bike().make} ${bike().year} ${bike().model}</span><a href="#/">Change bike</a></p>
          <h1 class="display" tabindex="-1">Build your whole setup. <em class="num">Save up to <span id="upto"></span></em></h1>
          <p class="lede">Every part shown fits your bike. Put a second part with your seat and the savings start. Each one after that adds more.</p>
          <div id="l-ladder"></div>
          <a class="btn" id="l-cta"></a>
        </div>
        <div class="land-r">
          <div class="seg" id="l-seg"></div>
          <div id="l-schem"></div>
        </div></section>
        <section class="sec wrap"><h2 class="display">The parts</h2><div class="cards" id="l-cards"></div>
          <div class="photo"><img src="${img('24278.jpg')}" alt="Black Mustang seat with driver backrest, wrap-around passenger backrest and saddlebag lid covers on a touring bike">
          <div><h2 class="display">All of it, on the bike</h2><p>Seat, driver backrest, arm-rest backrest and lid covers in Deluxe with black thread. Same vinyl and the same stitching from front to back.</p><a class="btn" href="#/build/seat">Start with the seat</a></div></div></section>`;
    },
    mount() {
      const box = this.box = window.makeSchematic({ labels: true, interactive: true, names: names() });
      $('#l-schem').append(box);
      /* Intro: parts land on the bike one at a time while the savings ladder fills. */
      const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
      this.shown = still ? 9 : 0; clearInterval(introTimer);
      if (!still) introTimer = setInterval(() => { this.shown++; if (mounted !== 'setup' || this.shown > 5) clearInterval(introTimer); if (mounted === 'setup') this.draw(); }, 480);
    },
    draw(hl) {
      const list = slotList(S.rear), st = {};
      list.forEach((s, i) => { st[s] = i === this.shown - 1 && this.shown <= list.length ? 'now' : i < this.shown ? (S.parts[s] ? 'on' : 'full') : 'open'; });
      if (hl) st[hl] = 'now';
      window.setSchematic(this.box, S.rear || 'tourpak', st, threads());
      $('#l-ladder').innerHTML = ladder(Math.min(this.shown, list.length), S.rear);
      document.querySelectorAll('#l-cards .card').forEach(c => c.classList.toggle('hl', c.dataset.slot === hl));
    },
    update() {
      const r = S.rear || 'tourpak', n = count();
      $('#upto').textContent = $$(maxSave(S.rear));
      const open = steps().find(s => s !== 'review' && !S.parts[s] && !S.skipped[s]);
      $('#l-cta').textContent = !n ? 'Start with the seat' : open ? `Continue, ${n} of ${slotList(S.rear).length} added` : 'Review your setup';
      $('#l-cta').href = !n ? '#/build/seat' : open ? '#/build/' + open : '#/review';
      $('#l-seg').innerHTML = `<span id="seg-l">Behind your passenger</span><div role="group" aria-labelledby="seg-l">${[['tourpak', 'King Tour-Pak'], ['sissy', 'Sissy bar'], ['none', 'Nothing']].map(x => `<button data-act="rear" data-val="${x[0]}" data-k="r-${x[0]}" aria-pressed="${r === x[0]}">${x[1]}</button>`).join('')}</div>`;
      $('#l-cards').innerHTML = slotList(S.rear).map((s, i) => { const k = keyFor(s), num = s === 'lids' ? 4 : s === 'tplid' ? 5 : i + 1; return `<a class="card" data-slot="${s}" data-hl="${s}" href="#/build/${s}"><img src="${img(P[k].hero)}" alt=""><span class="tx"><b><i aria-hidden="true">${num}</i>${P[k].name}</b>${S.parts[s] ? `<span class="st">Added, ${partV(s).o[2]} thread</span>` : `<span>from ${$$(from(k))}</span>`}</span></a>`; }).join('');
      this.draw();
    }
  };

  V.build = {
    shell() {
      return `<nav class="steps" aria-label="Setup steps"><ol class="wrap" id="b-steps"></ol></nav>
        <div class="build wrap"><section class="stage" aria-label="Your bike and running total"><div id="b-schem"></div><div class="tally" id="b-tally"></div></section>
        <section class="panel" id="b-panel"></section></div>
        <div class="bar"><div class="wrap" id="b-bar"></div></div>`;
    },
    mount() { this.box = window.makeSchematic({ interactive: true, names: names() }); $('#b-schem').append(this.box); },
    update(slot, q) {
      const list = steps(), needRear = slot === 'passenger' && !S.rear, none = slot === 'passenger' && S.rear === 'none';
      const key = keyFor(slot), blocked = needRear || none;
      if (!blocked) ensureDraft(key);
      paint(this.box, slot);
      $('#b-steps').innerHTML = list.map((s, i) => {
        const on = !!S.parts[s], sk = !on && S.skipped[s], nm = s === 'review' ? 'Review' : C.slots[s].name;
        return `<li><a href="${s === 'review' ? '#/review' : '#/build/' + s}" ${s === slot ? 'aria-current="step"' : ''} class="${on ? 'done' : sk ? 'skipped' : ''}"><i aria-hidden="true">${on ? '✓' : i + 1}</i>${nm}${on ? '<span class="sr">, added</span>' : sk ? '<span class="sr">, skipped</span>' : ''}</a></li>`;
      }).join('');
      const cur = $('#b-steps [aria-current]'), ol = $('#b-steps'); if (cur) ol.scrollLeft = cur.offsetLeft - ol.offsetLeft - 60;

      $('#b-tally').innerHTML = `<p class="nudge" aria-live="polite">${nudge()}</p>${ladder(count(), S.rear)}
        <ul class="rows">${slotList(S.rear).map(s => { const v = partV(s); return v ? `<li><span>${P[S.parts[s].key].name}<small>${spec(v)}</small></span><span class="num">${$$(v.p)}</span></li>` : `<li class="off"><span>${s === 'passenger' && S.rear ? P[passengerKey()].name : C.slots[s].name}</span><span>${S.skipped[s] ? 'Skipped' : s === slot ? 'Choosing now' : 'Not added'}</span></li>`; }).join('')}</ul>`;

      /* panel */
      let h = `<div><h1 class="display" tabindex="-1">${P[key].h}</h1></div>`;
      if (slot === 'passenger') {
        h += `<fieldset class="opt"><legend>What's behind your passenger?</legend><div class="rear">${[['tourpak', 'King Tour-Pak'], ['sissy', 'Sissy bar'], ['none', 'Nothing']].map(x =>
          `<button type="button" data-act="rear" data-val="${x[0]}" data-k="r-${x[0]}" aria-pressed="${S.rear === x[0]}"><span class="crop" data-mini="${x[0]}"></span>${x[1]}</button>`).join('')}</div></fieldset>`;
      }
      if (needRear) h += `<p class="why">Pick what's on your bike, or what you plan to add. It decides which backrest fits.</p>`;
      else if (none) h += `<p class="note">Both passenger backrests need something to mount to, so there's nothing to add here. If you fit a sissy bar or King Tour-Pak later, come back for the pad.</p>`;
      else {
        const v = current(key);
        h += `<p class="why">${P[key].why}</p><div class="pick">${shot(key)}<div><h2 style="font-size:19px">${P[key].title}</h2>${priceLine(key)}</div></div>${noteHTML(fitNote(key, v))}${optionsHTML(key)}`;
        if (key === 'sissy') h += `<p class="cap">Pad only. You need a sissy bar upright. Does not fit the Air Wing upright.</p>`;
        if (key === 'wrap') h += `<p class="cap">Fits the King Tour-Pak only, not Chopped, Grand, Razor or Sport Tour-Paks. Tour-Pak not included.</p>`;
        if (key === 'lids') h += `<p class="cap">Sold as a pair. You're seeing the 2014 to 2025 lids only, because the 1993 to 2013 ones don't fit your bike.</p>`;
        h += `<p class="cap"><a href="#/product/${key}">See the full product page</a></p>`;
      }
      $('#b-panel').innerHTML = h;
      document.querySelectorAll('[data-mini]').forEach(m => { const b = window.makeSchematic({}); m.append(b); window.setSchematic(b, m.dataset.mini, { seat: 'full', backrest: 'full', passenger: 'full', lids: 'full', tplid: 'full' }, {}); });

      /* bar */
      const mine = S.parts[slot], same = mine && !blocked && mine.sku === draft[key];
      let a;
      if (needRear) a = `<button class="btn alt" data-act="skip" data-k="skip">Skip</button>`;
      else if (none) a = `<button class="btn" data-act="skip" data-k="add">Continue</button>`;
      else if (mine) a = `<button class="btn alt" data-act="unadd" data-k="skip">Remove</button><button class="btn" data-act="${same ? 'next' : 'add'}" data-k="add">${same ? 'Continue' : 'Update'}</button>`;
      else a = `<button class="btn alt" data-act="skip" data-k="skip">${slot === 'seat' ? 'I have this seat' : 'Skip'}</button><button class="btn" data-act="add" data-k="add">Add for ${$$(current(key).p)}</button>`;
      const sub = subtotal(), d = discount(count());
      $('#b-bar').innerHTML = `<div class="tot" aria-live="polite"><span>Your setup</span><span class="big num">${$$(sub - d)}</span>${d ? `<s class="num"><span class="sr">Before savings </span>${$$(sub)}</s><span class="sv num">${$$(d)} saved</span>` : ''}</div><div class="act">${a}</div>`;
    }
  };

  function lineHTML(s, back) {
    const p = S.parts[s], v = partV(s), pic = v.img || vars(p.key).find(x => x.o[1] === v.o[1] && x.img).img;
    let n = fitNote(p.key, v); if (n && (n[0] === 'ok' || p.key === 'tplid' || (p.key !== 'seat' && !n[1].includes('data-act') && n[0] !== 'warn'))) n = null;
    return `<div class="line"><img src="${img(pic)}" alt=""><div><b>${P[p.key].title}</b><div class="sub">${spec(v)}. Part ${v.sku}</div>${back ? `<div class="ed"><a href="#/build/${s}?back=1">Edit</a><button class="link" data-act="remove" data-slot="${s}" data-k="rm-${s}">Remove</button></div>` : ''}</div><span class="pr num">${$$(v.p)}</span>${back ? noteHTML(n) : ''}</div>`;
  }
  const sums = () => { const sub = subtotal(), d = discount(count()); return { sub, d, tot: sub - d }; };

  V.review = {
    shell: () => `<div id="rv"></div>`, update() {
      const n = count();
      if (!n) { $('#rv').innerHTML = `<div class="empty wrap"><h1 class="display" tabindex="-1">Nothing in your setup yet</h1><p>Start with the seat and add the parts you want around it.</p><a class="btn" href="${hasPack() ? '#/build/seat' : '#/'}">${hasPack() ? 'Start with the seat' : 'Pick your bike'}</a></div>`; return; }
      const miss = slotList(S.rear).filter(s => !S.parts[s]), t = sums();
      const gain = discount(n + 1) - discount(n);
      $('#rv').innerHTML = `<div class="rev wrap"><section><h1 class="display" tabindex="-1">Your ${bike().short} setup</h1>
        ${slotList(S.rear).filter(s => S.parts[s]).map(s => lineHTML(s, true)).join('')}
        ${miss.length ? `<div class="miss"><h2>Not in your setup</h2><p class="cap" style="margin:4px 0 14px">${gain > 0 ? `Add any one of these now and take another ${$$(gain)} off the whole order.` : ''}</p>
          ${miss.map(s => { const k = keyFor(s); return `<div class="line"><img src="${img(P[k].hero)}" alt=""><div><b>${s === 'passenger' && !S.rear ? 'Passenger backrest' : P[k].name}</b><div class="sub num">from ${$$(s === 'passenger' && !S.rear ? from('sissy') : from(k))}</div></div><a class="btn alt" href="#/build/${s}?back=1">Add<span class="sr"> ${P[k].name}</span></a></div>`; }).join('')}</div>` : ''}
        </section>
        <aside class="sum"><div id="rv-s"></div><dl class="num"><dt>${n} part${n > 1 ? 's' : ''}</dt><dd>${$$(t.sub)}</dd>${t.d ? `<dt class="g">Setup savings</dt><dd class="g">−${$$(t.d)}</dd>` : ''}<dt class="t">Total</dt><dd class="t">${$$(t.tot)}</dd></dl>
          <p class="cap">Shipping and tax are worked out at checkout.</p><a class="btn" href="#/checkout">Go to checkout</a></aside></div>`;
      const b = window.makeSchematic({ interactive: true, names: names() }); $('#rv-s').append(b); paint(b, null, true);
    }
  };

  /* What the storefront would post to Shopify's cart (one normal line per part). */
  const payload = () => ({ items: slotList(S.rear).filter(s => S.parts[s]).map(s => ({ id: partV(s).id, quantity: 1, properties: { _setup_id: 'setup-demo', _setup_slot: s, _setup_bike: S.bike } })) });

  V.checkout = {
    shell: () => `<div id="ck"></div>`, update() {
      if (!count()) { location.hash = '#/review'; return; }
      const t = sums();
      $('#ck').innerHTML = `<div class="rev wrap"><section><h1 class="display" tabindex="-1">Checkout starts here</h1>
        <p style="margin-bottom:20px">The prototype stops at this point. On the live store, the normal Shopify checkout opens with these lines and the savings already applied.</p>
        ${slotList(S.rear).filter(s => S.parts[s]).map(s => lineHTML(s)).join('')}
        <details style="margin-top:28px"><summary>For the build team: what goes to the Shopify cart</summary><pre>POST /cart/add.js\n${JSON.stringify(payload(), null, 2)}</pre><p class="cap" style="margin-top:8px">Real variant IDs. The savings are not in this request. A Shopify discount works them out from the slots.</p></details></section>
        <aside class="sum"><dl class="num"><dt>Subtotal</dt><dd>${$$(t.sub)}</dd>${t.d ? `<dt class="g">Setup savings, ${count()} parts</dt><dd class="g">−${$$(t.d)}</dd>` : ''}<dt class="t">Total before shipping and tax</dt><dd class="t">${$$(t.tot)}</dd></dl><a class="btn alt" href="#/review">Back to my setup</a></aside></div>`;
    }
  };

  V.product = {
    shell: () => `<div class="pdp wrap" id="pd"></div>`,
    update(key) {
      ensureDraft(key); const v = current(key), slot = P[key].slot, inn = S.parts[slot] && S.parts[slot].sku === v.sku, other = S.parts[slot] && !inn;
      $('#pd').innerHTML = `${shot(key)}<section class="panel"><div><h1 class="display" tabindex="-1">${P[key].title}</h1></div>${priceLine(key)}
        ${hasPack() ? `<p class="fits"><b>Fits your ${bike().year} ${bike().model}</b> <a href="#/">Change</a></p>` : `<p class="fits" style="border-style:dashed">Check that this fits. <a href="#/">Pick your bike</a></p>`}
        <p>${P[key].why}</p>${noteHTML(fitNote(key, v))}${optionsHTML(key)}
        <button class="btn" data-act="cart" data-key="${key}" data-k="cart" ${inn ? 'hidden' : ''}>${other ? 'Swap into my setup' : 'Add to cart'}</button>${inn ? '<p class="note ok">In your cart. <a href="#/review">See your setup</a></p>' : ''}
        <p class="cap"><a href="${CAT[key].sources[v.prod].url}" target="_blank" rel="noopener">Compare with the live product page</a></p></section>`;
    }
  };

  /* ───────── persistent tile ───────── */
  let tileBox = null;
  function tile(view, key) {
    const el = $('#tile'), show = hasPack() && (view === 'home' || view === 'product');
    el.hidden = !show; document.body.classList.toggle('has-tile', show); if (!show) return;
    if (!tileBox) {
      el.innerHTML = `<div class="th-h"><span id="t-h"></span><span style="display:flex"><button data-act="tile" data-k="t1" id="t-exp"></button><button data-act="tile-hide" data-k="t2" id="t-min"></button></span></div><div class="bd"><div id="t-s"></div><div class="tx" id="t-x"></div></div><div class="chips" id="t-c"></div>`;
      tileBox = window.makeSchematic({ close: true }); $('#t-s').append(tileBox);
    }
    const slot = key && P[key].slot, n = count(), list = slotList(S.rear), st = S.tile;
    el.dataset.s = st;
    const ic = d => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
    $('#t-h').textContent = `Your ${bike().short} setup` + (n ? `, ${n} of ${list.length}` : '');
    $('#t-exp').hidden = st === 'hidden';
    $('#t-exp').innerHTML = st === 'open' ? ic('M5 14h5v5M19 10h-5V5') : ic('M14 5h5v5M10 19H5v-5'); $('#t-exp').setAttribute('aria-label', st === 'open' ? 'Make the setup tile smaller' : 'Make the setup tile bigger');
    $('#t-min').innerHTML = st === 'hidden' ? ic('M6 15l6-6 6 6') : ic('M6 9l6 6 6-6'); $('#t-min').setAttribute('aria-label', st === 'hidden' ? 'Show the setup tile' : 'Hide the setup tile');
    if (key === 'sissy' && !S.rear) { tileBox.classList.add('guess'); window.setSchematic(tileBox, 'sissy', states(slot), threads()); } else paint(tileBox, slot);
    const rest = list.filter(s => !S.parts[s] && s !== slot).length, d = discount(n), nx = discount(n + 1), mine = slot && S.parts[slot];
    let head, sub;
    if (n) { head = d ? `You save ${$$(d)}` : `Add one more, save ${$$(nx)}`; sub = n >= list.length ? 'Every part added.' : d ? `One more part makes it ${$$(nx)}.` : `${rest} more parts fit your bike.`; }
    else if (slot) { head = `${rest} more parts fit your bike`; sub = `You're looking at the ${P[key].name.toLowerCase()}. Add others and save up to ${$$(maxSave(S.rear))}.`; }
    else { head = `Save up to ${$$(maxSave(S.rear))}`; sub = `${list.length} matching parts fit your bike.`; }
    const nxt = steps().find(s => s !== 'review' && !S.parts[s] && !S.skipped[s] && !(s === slot && !mine));
    $('#t-x').innerHTML = `<b class="num">${head}</b><span class="num">${sub}</span><a class="btn" href="${n ? (nxt ? '#/build/' + nxt : '#/review') : '#/setup'}">${n ? (nxt ? 'Keep building' : 'Review setup') : 'See the setup'}</a>`;
    $('#t-c').innerHTML = list.map(s => { const on = !!S.parts[s], nm = s === 'passenger' && S.rear ? P[passengerKey()].name : C.slots[s].name; return `<a class="chip ${on ? 'on' : s === slot ? 'now' : ''}" data-hl="${s}" href="#/build/${s}">${on ? '✓' : s === slot ? '' : '+'} ${nm}${s === slot && !on ? ', viewing' : ''}</a>`; }).join('');
  }

  /* ───────── router ───────── */
  let route = {};
  function parse() {
    const [path, q] = location.hash.replace(/^#\/?/, '').split('?'), [a, b] = path.split('/');
    return { view: a || 'home', arg: b, back: /back=1/.test(q || '') };
  }
  function render(nav) {
    route = parse();
    if (!V[route.view]) route.view = 'home';
    if (['setup', 'build', 'review', 'checkout'].includes(route.view) && !hasPack()) { if (route.view !== 'review') { location.replace('#/'); return; } }
    if (route.view === 'build' && (!C.slots[route.arg] || (route.arg === 'tplid' && S.rear && S.rear !== 'tourpak'))) { location.replace('#/build/seat'); return; }
    if (route.view === 'product' && !P[route.arg]) { location.replace('#/'); return; }
    const k = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.k;
    const id = route.view === 'home' ? 'home' + S.bike : route.view;
    if (mounted !== id) { mounted = id; app.innerHTML = V[route.view].shell(route.arg); if (V[route.view].mount) V[route.view].mount(); }
    V[route.view].update(route.arg, route);
    tile(route.view, route.view === 'product' ? route.arg : null);
    const n = count(); $('#cart-n').textContent = n; $('#cart-n').hidden = !n; $('#cart').setAttribute('aria-label', `Your setup, ${n} part${n === 1 ? '' : 's'}`);
    if (nav) { scrollTo(0, 0); const h = app.querySelector('h1'); if (h) h.focus({ preventScroll: true }); document.title = (h ? h.textContent.trim() : 'Setup') + ' | Mustang Seats prototype'; }
    else if (k) { const e = document.querySelector(`[data-k="${CSS.escape(k)}"]`); if (e) e.focus({ preventScroll: true }); }
  }
  function next() {
    if (route.back) { location.hash = '#/review'; return; }
    const l = steps(), n = l[l.indexOf(route.arg) + 1];
    location.hash = n === 'review' ? '#/review' : '#/build/' + n;
  }

  /* ───────── events ───────── */
  function act(el) {
    const d = el.dataset, a = d.act;
    if (a === 'opt') { pick(d.key, +d.oi, d.val); render(); }
    else if (a === 'match') {
      draft[d.key] = match(d.key, partV('seat')).v.sku;
      if (route.view === 'review') { S.parts[P[d.key].slot].sku = draft[d.key]; save(); }
      render();
    }
    else if (a === 'rear') { setRear(d.val); save(); if (route.view === 'setup') V.setup.shown = 9; render(); }
    else if (a === 'add') { add(keyFor(route.arg)); next(); }
    else if (a === 'next') next();
    else if (a === 'skip') { delete S.parts[route.arg]; S.skipped[route.arg] = true; save(); next(); }
    else if (a === 'unadd') { drop(route.arg); render(); }
    else if (a === 'remove') { drop(d.slot); render(); const h = app.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }
    else if (a === 'cart') { const g = add(d.key).filter(x => x !== P[d.key].name); if (hasPack()) S.tile = 'open'; save(); render(); toast(P[d.key].name + ' added.' + (g.length ? ' ' + goneText(g) : '')); }
    else if (a === 'part') { location.hash = '#/build/' + d.slot; }
    else if (a === 'tile') { S.tile = S.tile === 'open' ? 'small' : 'open'; save(); render(); }
    else if (a === 'tile-hide') { S.tile = S.tile === 'hidden' ? 'small' : 'hidden'; save(); render(); }
    else if (a === 'reset') { S = blank(); draft = {}; mounted = ''; save(); if (location.hash === '#/' || !location.hash) render(true); else location.hash = '#/'; }
  }
  document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (el && !el.disabled) act(el); });
  document.addEventListener('keydown', e => { const el = e.target.closest && e.target.closest('g[data-act]'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); act(el); } });
  document.addEventListener('submit', e => {
    e.preventDefault(); if (e.target.id !== 'ymm') return;
    const b = $('#y3').value; if (S.bike !== b) { S = blank(); draft = {}; } S.bike = b; save();
    if (hasPack()) location.hash = '#/setup'; else render();
  });
  /* Point at a part, a card or a chip and the same place lights up on the bike. */
  let hl = null;
  function light(e) {
    const el = e.target.closest && e.target.closest('[data-hl],#l-schem .part'), s = el ? (el.dataset.hl || el.dataset.slot) : null;
    if (s === hl) return; hl = s;
    if (route.view === 'setup' && V.setup.shown > 5) V.setup.draw(s);
    else if (tileBox && el && el.closest('#tile')) paint(tileBox, s);
    else if (tileBox && !$('#tile').hidden) tile(route.view, route.view === 'product' ? route.arg : null);
  }
  document.addEventListener('mouseover', light); document.addEventListener('focusin', light);
  addEventListener('hashchange', () => { hl = null; if (S.tile === 'open') { S.tile = 'small'; save(); } render(true); });
  render(false);
})();
