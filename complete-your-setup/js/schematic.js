/*
 * Schematic: one hand-drawn, brand-neutral side view of a touring bagger.
 * Every sellable part is its own <g class="part" data-slot="...">. Nothing here
 * knows about prices or steps; app.js only sets data-state on each part and
 * data-rear on the <svg>. All colours and transitions live in styles.css.
 *
 *   data-rear : none | sissy | tourpak          what is bolted on behind the passenger
 *   data-state: open | now | on | skip | full   see the legend in styles.css
 */
(function () {
  const wheel = (cx, cy, r) => {
    let s = `<circle class="b3" cx="${cx}" cy="${cy}" r="${r}"/><circle class="b0" cx="${cx}" cy="${cy}" r="${r - 18}"/>`;
    for (let i = 0; i < 5; i++) {
      const a = (i * 72 - 80) * Math.PI / 180, b = a + 0.2;
      const p = (ang, rad) => `${(cx + Math.cos(ang) * rad).toFixed(1)} ${(cy + Math.sin(ang) * rad).toFixed(1)}`;
      s += `<path class="b2" d="M${p(a - 0.32, 14)}L${p(a - 0.03, r - 18)}L${p(b - 0.03, r - 18)}L${p(b + 0.32, 14)}Z"/>`;
    }
    return s + `<circle class="ln" cx="${cx}" cy="${cy}" r="${r - 48}"/><circle class="ln" cx="${cx}" cy="${cy}" r="${r - 24}"/><circle class="b3" cx="${cx}" cy="${cy}" r="13"/><circle class="b0" cx="${cx}" cy="${cy}" r="5"/>`;
  };
  const fins = (x, y, dx, dy, w, wx, n) => {
    let s = '';
    for (let i = 0; i < n; i++) s += `M${x + dx * i} ${y + dy * i}l${w} ${wx}`;
    return `<path class="ln" d="${s}"/>`;
  };

  const BIKE = `
  <ellipse class="ground" cx="412" cy="508" rx="362" ry="7"/>
  ${wheel(177, 417, 90)}${wheel(683, 416, 91)}
  <!-- frame, swingarm and lower engine -->
  <path class="b3" d="M262 330L540 290L556 300L548 440L300 446L236 408Z"/>
  <path class="b2" d="M540 262L592 262L604 284L574 300L556 350L548 436L528 436L534 330Z"/>
  <path class="tube" d="M546 362L574 364Q586 366 586 380L584 396Q583 406 574 412L552 424"/>
  <!-- cylinders -->
  <path class="b1" d="M386 322L420 309L450 372L424 384Z"/>${fins(390, 331, 4.3, 8.2, 32, -13, 6)}
  <path class="b1" d="M512 314L542 332L508 388L480 374Z"/>${fins(508, 325, -4.6, 7.8, 29, 16, 6)}
  <!-- cases -->
  <path class="b2" d="M344 372Q350 356 370 354L400 356Q412 360 414 374L420 428L338 428Z"/>
  <rect class="b1" x="360" y="380" width="42" height="26" rx="4"/>
  <path class="b2" d="M424 384L502 384Q516 390 514 410L504 428L426 430Z"/>
  <circle class="b1" cx="461" cy="402" r="21"/><circle class="ln" cx="461" cy="402" r="13"/><circle class="b3" cx="461" cy="402" r="4"/>
  <!-- air cleaner -->
  <path class="b1" d="M421 332C423 312 440 303 468 304L508 312Q516 315 513 324L495 358Q490 367 478 366L452 365C438 363 420 350 421 332Z"/>
  <circle class="ln" cx="467" cy="334" r="19"/><circle class="ln" cx="467" cy="334" r="13"/>
  <!-- exhaust -->
  <path class="b2" d="M318 438L486 438L500 446L486 458L330 458Q318 456 312 446Z"/>
  <path class="b1" d="M28 414L228 416L232 420L392 420Q414 418 414 400L408 344L424 340L434 400Q434 438 398 440L232 442L36 440Q30 432 28 414Z"/>
  <path class="ln" d="M230 417V441M370 421V440M44 424H214"/>
  <!-- floorboard -->
  <path class="b2" d="M530 442L570 442L577 458L532 458Z"/>
  <!-- rear fender, side cover, saddlebag -->
  <path class="b1" d="M110 298C128 283 150 277 174 277L262 284L292 326L262 374L116 374Z"/>
  <path class="b1" d="M280 321L364 319L338 364Q332 372 320 372L300 370L252 364Z"/><path class="ln" d="M286 328L352 326M262 356L334 358"/>
  <path class="b1" d="M60 316L256 316L204 402Q201 408 194 408L62 405Q52 404 46 397L33 382Q30 378 32 373Z"/>
  <path class="b2" d="M60 315Q62 306 72 303L158 291Q188 287 222 288Q231 289 237 294L256 315Z"/>
  <path class="ln" d="M58 316H256M42 356L228 360"/>
  <path class="tail" d="M108 324L172 324L164 333L104 333Z"/>
  <!-- front end -->
  <path class="b2" d="M566 238L584 230L692 412L676 421Z"/>
  <path class="b1" d="M756 337C737 318 712 308 684 308C626 308 585 352 585 410L598 400C602 355 640 327 683 326C703 326 722 331 738 340Z"/>
  <path class="tube" d="M548 180L522 172L496 172L462 182"/><path class="grip" d="M494 171L464 181"/>
  <path class="b0" d="M541 94Q536 108 546 128L560 120L604 142L606 136Z"/>
  <path class="b1" d="M546 128L560 119L604 141L664 198Q654 212 651 232L654 262L632 262Q606 248 592 226L574 200Q546 184 538 156Q536 138 546 128Z"/>
  <path class="b2" d="M546 128L562 126Q556 160 582 196L574 200Q546 184 538 156Q536 138 546 128Z"/>
  <path class="ln" d="M578 170Q612 186 642 204M600 214Q622 234 652 238"/>
  <!-- tank -->
  <path class="b2" d="M468 226L476 216Q500 206 522 209L534 224Z"/>
  <path class="b1" d="M380 288C382 272 398 264 414 254L444 236C468 222 492 216 520 218C534 224 544 244 543 262C541 282 530 292 512 292L392 292Q380 293 380 288Z"/>
  <path class="ln" d="M398 276C438 246 480 232 522 232"/>`;

  const HARDWARE = `
  <g class="hw hw-sissy"><path class="bar" d="M182 304L148 184"/><path class="bar thin" d="M196 296L170 262"/></g>
  <g class="hw hw-tourpak">
    <path class="bar thin" d="M52 266H172M92 266L112 298M150 266L172 296"/>
    <path class="b1" d="M31 214L152 214L147 256Q146 262 138 262L52 262Q44 262 41 254Z"/>
    <path class="b2" d="M30 214C30 191 44 179 66 178L130 178C144 178 151 188 153 214Z"/>
    <path class="ln" d="M30 214H153"/><rect class="b3" x="84" y="208" width="16" height="13" rx="2"/>
  </g>`;

  /* th = stitching, drawn in the rider's chosen thread colour once a part is added */
  const PARTS = {
    tplid: `<path class="sk" d="M30 206C31 184 42 169 66 167L132 167C147 168 153 182 155 206L149 206C146 200 142 198 136 198L48 198C40 198 37 200 35 206Z"/><path class="th" d="M42 192C46 182 54 176 68 175L128 175C139 176 144 182 147 192"/>`,
    lids: `<path class="sk" d="M58 314Q58 299 72 295L158 282Q190 278 224 279Q234 280 241 288L260 314Z"/><path class="th" d="M72 306L82 302L160 291Q192 286 222 288L232 296L238 306"/><path class="th" d="M100 300l3 8M120 297l3 10M140 294l3 13M160 291l3 16M180 289l3 18M200 288l3 19M220 288l3 19"/>`,
    sissy: `<g transform="rotate(-15 168 222)"><rect class="sk" x="158" y="190" width="21" height="66" rx="10"/><path class="th" d="M173 198V248M165 210h8M165 223h8M165 236h8"/></g>`,
    wrap: `<path class="sk" d="M150 176C152 164 170 160 178 170C182 178 183 190 185 204C202 199 222 201 234 208C243 214 242 228 232 231C216 234 200 234 188 234L188 246Q187 257 176 257L158 257Q153 257 153 250Z"/><path class="th" d="M172 176L178 250M160 190h14M160 204h15M160 218h16M160 232h18M194 208Q218 206 231 214"/>`,
    backrest: `<path class="post" d="M270 262L262 232"/><g transform="rotate(-13 258 208)"><rect class="sk" x="247" y="176" width="24" height="64" rx="12"/><path class="th" d="M264 186V230M254 196h10M254 208h10M254 220h10"/></g>`,
    seat: `<path class="sk" d="M162 276C163 262 173 253 188 251C212 247 240 247 263 249C274 253 281 268 289 279C294 286 303 288 320 288C343 288 353 283 362 275C370 268 376 264 385 267C383 284 368 298 347 307C328 314 300 318 276 317C268 306 258 294 246 288L171 288C164 286 161 281 162 276Z"/><path class="seam" d="M263 249C256 262 252 276 246 288"/><path class="th" d="M173 272C200 266 230 264 254 264M266 262C276 282 286 297 318 298C346 298 362 288 374 276"/><path class="th" d="M192 254l-2 14M208 252l-2 14M224 251l-1 14M240 250l-1 14M296 285l-6 9M312 288l-2 10M328 288l1 10M344 285l5 9"/>`
  };

  /* marker = numbered dot; label = landing-page callout (x, y, anchor, leader path) */
  const META = {
    seat:      { n: 1, at: [318, 302], label: [352, 172, 'start', 'M356 184L334 280'] },
    backrest:  { n: 2, at: [257, 200], label: [258, 118, 'start', 'M266 130L259 172'] },
    wrap:      { n: 3, at: [168, 204], label: [118, 84, 'start', 'M160 96L166 158'] },
    sissy:     { n: 3, at: [168, 218], label: [100, 118, 'start', 'M148 130L162 184'] },
    lids:      { n: 4, at: [150, 300], label: [-104, 286, 'start', 'M10 301L56 303'] },
    tplid:     { n: 5, at: [92, 182], label: [-60, 124, 'start', 'M10 136L62 166'] }
  };
  const ORDER = ['tplid', 'sissy', 'seat', 'wrap', 'lids', 'backrest'];

  /* opts: { labels:bool, close:bool, interactive:bool, names:{key:[title, sub]} } */
  window.makeSchematic = function (opts) {
    const o = Object.assign({ labels: false, interactive: false, names: {} }, opts);
    const slotOf = k => (k === 'sissy' || k === 'wrap') ? 'passenger' : k;
    const part = k => {
      const m = META[k], nm = (o.names[k] || [k])[0];
      const act = o.interactive ? ` role="button" tabindex="0" data-act="part" data-k="part-${k}" aria-label="${nm}"` : '';
      const lab = o.labels ? `<g class="call"><path class="lead" d="${m.label[3]}"/><text x="${m.label[0]}" y="${m.label[1] - 9}" text-anchor="${m.label[2]}"><tspan class="t1">${(o.names[k] || ['', ''])[0]}</tspan><tspan class="t2" x="${m.label[0]}" dy="16">${(o.names[k] || ['', ''])[1]}</tspan></text></g>` : '';
      return `<g class="part part-${k}" data-slot="${slotOf(k)}" data-key="${k}"${act}><g class="shape">${PARTS[k]}</g>${lab}<g class="mk" style="transform-origin:${m.at[0]}px ${m.at[1]}px"><circle cx="${m.at[0]}" cy="${m.at[1]}" r="12"/><text x="${m.at[0]}" y="${m.at[1] + 4.6}" text-anchor="middle">${o.close ? '+' : m.n}</text><path class="tick" d="M${m.at[0] - 5} ${m.at[1]}l3.6 4 6.6-7.6"/></g></g>`;
    };
    /* close = tile view: cropped to the end of the bike where the parts sit */
    const vb = o.labels ? '-112 62 900 460' : o.close ? '16 146 440 312' : '14 84 772 432';
    const box = document.createElement('div');
    box.className = 'schem' + (o.labels ? ' has-labels' : '') + (o.close ? ' close' : '');
    box.innerHTML = `<svg viewBox="${vb}" data-rear="tourpak" ${o.interactive ? 'role="group" aria-label="Motorcycle diagram. Choose a part to configure it."' : 'aria-hidden="true"'}><g class="bike">${BIKE}</g>${HARDWARE}${ORDER.map(part).join('')}</svg>`;
    return box;
  };

  /* states: {seat:'on', ...}; threads: {seat:'#hex'} */
  window.setSchematic = function (box, rear, states, threads) {
    const svg = box.querySelector('svg');
    svg.dataset.rear = rear;
    box.querySelectorAll('.part').forEach(g => {
      g.dataset.state = states[g.dataset.slot] || 'open';
      g.style.setProperty('--th', (threads && threads[g.dataset.slot]) || '#8D8378');
    });
  };
})();
