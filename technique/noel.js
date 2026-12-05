(() => {
  const root = document.querySelector('.smf');
  const stage = root?.querySelector('.smf-hero-stage');
  if (!stage || new Date().getMonth() !== 11) return;

  const svg = (viewBox, content) => '<svg viewBox="' + viewBox + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' + content + '</svg>';
  const ornament = (className, html) => {
    const node = document.createElement('span');
    node.className = className;
    node.setAttribute('aria-hidden', 'true');
    node.innerHTML = html;
    return node;
  };
  const hat = '<svg x="259" y="-46" width="179" height="95" transform="rotate(-10 340 30)" viewBox="0 0 220 132" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="xn-red" x1="25" y1="0" x2="165" y2="100" gradientUnits="userSpaceOnUse"><stop stop-color="#f44e50"/><stop offset=".46" stop-color="#c71f30"/><stop offset="1" stop-color="#790c2b"/></linearGradient><linearGradient id="xn-cotton" x1="0" y1="80" x2="0" y2="125" gradientUnits="userSpaceOnUse"><stop stop-color="#fff5df"/><stop offset=".55" stop-color="#fffdfa"/><stop offset="1" stop-color="#d4c3b9"/></linearGradient></defs><path d="M22 96C33 62 46 28 79 15c33-13 68 3 98 29l22 36-25 7-25-20c-4 16-2 23 0 36Z" fill="url(#xn-red)" stroke="#501122" stroke-width="4" stroke-linejoin="round"/><path d="M39 83C56 44 67 22 107 19c-15-6-40-3-60 26-9 13-14 30-17 42Z" fill="#ff8380" opacity=".66"/><path d="M153 68c-10-10-19-17-33-19 9 10 12 20 12 35l15 5Z" fill="#700d25"/><path d="M18 98q-6-5 2-10 4-6 10-2 6-7 12-1 6-6 13-1 7-6 14 0 9-5 15 0 8-4 14 2 9-5 15 2 6-4 13 3 9-3 15 4 9-2 13 5 8 0 7 11 1 8-7 10-4 6-13 2-6 5-13 0-7 5-14 0-7 4-14-1-8 3-14-2-8 4-14-2-8 4-14-2-7 5-14 0-9 5-14 0-10 4-15-4-7-2-6-10-3-5 1-9Z" fill="url(#xn-cotton)" stroke="#aa8d83" stroke-width="2.5"/><path d="M177 75q-4 3-3 10-6 5-1 11-2 7 5 10 1 6 9 6 7 5 13-1 8 0 11-8 6-4 3-12 3-8-4-11-3-7-11-7-6-4-12 1-7-4-10 1Z" fill="#fff3dd" stroke="#ad8e80" stroke-width="2.4"/><path d="M182 89q7-11 20-7M25 101q44-9 110 7" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".88"/></svg>';
  const beard = `<defs><linearGradient id="xn-beard" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#fffcef"/><stop offset=".62" stop-color="#eee0d5"/><stop offset="1" stop-color="#bba7aa"/></linearGradient></defs>
    <path d="M296 90Q304 79 311 101Q313 113 323 113Q334 121 342 128L346 128Q351 128 357 126Q365 133 373 122Q379 119 384 122Q391 112 396 119Q407 117 406 129Q414 137 405 146Q414 156 402 161Q407 174 394 176Q396 187 384 186Q381 201 369 194Q366 209 355 201Q347 208 340 197Q328 201 325 190Q311 191 313 179Q299 175 304 165Q291 161 297 151Q286 142 295 135Q284 127 294 120Q287 110 295 105Q288 97 296 90Z" fill="url(#xn-beard)" stroke="#86747c" stroke-width="2.6"/>
    <path d="M303 96L281 53Q278 48 274 49" stroke="#382025" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M303 96L281 53Q278 48 274 49" stroke="#e9c3aa" stroke-width="1.7" fill="none" stroke-linecap="round"/>
    <path d="M307 111q13 28 38 32m-32 4q13 18 31 19m2-18q22 10 42-11m-23 45q14-5 18-13m-53 5q6 14 19 14" stroke="#a78b90" stroke-opacity=".46" stroke-width="2.8" fill="none" stroke-linecap="round"/>
    <path d="M309 122q18 24 32 25m-13 12q14 15 34 10m11-18 17-11m-48 38q3 10 14 14" stroke="#fff9ee" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
  const disguise = ornament('smf-noel-disguise', svg('0 0 614 307', hat+beard));

  function garland() {
    const bulbs = [[13,13],[27,24],[44,33],[64,39],[87,41],[110,38],[130,33],[150,27],[171,17],[189,5]];
    const colors = ['#e63e4e','#ffcf69','#63c691','#fa8d4a'];
    return svg('0 0 200 59', '<path d="M1 2Q58 75 199 1" stroke="#162b23" stroke-width="5.5" fill="none"/><path d="M1 2Q58 72 199 1" stroke="#896641" stroke-width="1.5" fill="none"/>' + bulbs.map(([x,y],i) =>
      `<g transform="translate(${x} ${y}) rotate(${(i-4.5)*7})"><path d="M0-2v9" stroke="#4f5533" stroke-width="3"/><ellipse cy="10" rx="4" ry="7" fill="${colors[i%4]}" opacity=".32" class="smf-noel-halo"/><path d="M-2 4H2C2 7 6 11 2 14q-2 2-4 0C-6 11-2 7-2 4Z" fill="${colors[i%4]}" stroke="#32151c" stroke-width=".7"/><path d="M-1 8l-1 3" stroke="#fff7ca" stroke-width="1.25" stroke-linecap="round"/></g>`
    ).join(''));
  }
  const left = ornament('smf-noel-garland smf-noel-garland-left', garland());
  const right = ornament('smf-noel-garland smf-noel-garland-right', garland());
  const bell = document.createElement('button');
  bell.type = 'button';
  bell.className = 'smf-noel-bell';
  bell.setAttribute('aria-pressed', 'false');
  bell.setAttribute('aria-label', 'Mode Noël');
  bell.title = 'Une clochette…';
  bell.innerHTML = svg('0 0 38 46', `<path d="M19 0v12" stroke="#a27e4f" stroke-width="1.5" stroke-dasharray="3 1"/><path d="M19 14q-14-10-12-2 2 6 12 3 12-10 12-3-1 6-12 3" fill="#9b263c" stroke="#e66961" stroke-width="1.1"/><path d="M18 14q-6 12-9 10m12-10q4 12 7 11" fill="none" stroke="#a13549" stroke-width="2.5"/><g transform="rotate(13 19 19)"><path d="M13 18q6-7 12 0l2 11 4 5q-12 7-24 0l4-5Z" fill="#ba8841" stroke="#674121" stroke-width="1.3"/><path d="M15 20l-2 10m-3 3q8 3 16 0" fill="none" stroke="#ffe0a2" stroke-width="1.5" stroke-linecap="round"/><circle cx="19" cy="38" r="2.5" fill="#e1ae64"/></g>`);
  const quote = document.createElement('span');
  quote.className = 'smf-noel-quote';
  quote.setAttribute('role','status');
  stage.append(left,right,disguise,bell,quote);
  const holly = svg('0 0 64 58', `<path d="M37 33C20 27 9 25 3 12c12 5 17 2 21-7 1 11 8 15 16 24M34 33c3-10 14-14 17-28 1 10 5 15 11 15-7 8-14 12-25 16" fill="#32614a" stroke="#a18246" stroke-width="1.2"/><path d="M33 31 13 16m25 15 14-17" stroke="#86a878" stroke-width="1" fill="none"/><path d="M31 34c-6 7-14 5-12 16q7 8 12 0l11-12m-5-3c9-1 16 6 14 13l-9-1-8-10" fill="#a82840" stroke="#ed927c" stroke-width="1"/><circle cx="34" cy="31" r="5" fill="#ce4851" stroke="#592036"/><circle cx="43" cy="32" r="4" fill="#ee755c" stroke="#592036"/><circle cx="38" cy="39" r="4" fill="#ad233b" stroke="#592036"/>`);
  const crown = root.querySelector('.smf-register');
  if (crown) crown.append(ornament('smf-noel-holly smf-noel-holly-left',holly), ornament('smf-noel-holly smf-noel-holly-right',holly));
  root.classList.add("smf-noel-ready");

  const fate = root.querySelector('.smf-destiny');
  const hand = fate?.querySelector('.smf-fortune-hand');
  const receiver = fate?.querySelector('.smf-receiver');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let inView = false, delivered = false, parcel, flight;
  function drop() {
    if (!inView || delivered || !root.classList.contains('smf-noel-on') || !hand || !receiver || fate.hidden || hand.getAttribute('aria-pressed') === 'true') return;
    const frame = fate.getBoundingClientRect(), from = hand.getBoundingClientRect(), to = receiver.getBoundingClientRect();
    if (!frame.width || !from.height || !to.height) return;
    delivered = true;
    parcel = ornament('smf-noel-parcel',svg('0 0 54 28', `<path d="m18 11-12-7 2 9-5 9 15-6m17-5 12-7-2 9 5 9-15-6" fill="#bb2639" stroke="#4d1928" stroke-width="1.3"/><rect x="14" y="6" width="25" height="16" rx="6" fill="#e1a34b" stroke="#5b3525" stroke-width="1.5"/><path d="M18 7l12 15h-6L15 12m14-6 9 11v-6l-4-5" fill="#b1253c"/><path d="M19 9h12" stroke="#fff1ab" stroke-width="1.6" stroke-linecap="round"/>`));
    const x = from.left-frame.left + from.width*.30, y = from.top-frame.top + from.height*.68;
    const dx = to.left-frame.left + to.width*.48-x, dy = to.top-frame.top+to.height*.445-y;
    Object.assign(parcel.style,{left:x+'px',top:y+'px'});
    fate.append(parcel);
    const currentParcel = parcel;
    const at = (x,y,angle) => 'translate(-50%, -50%) translate('+x+'px,'+y+'px) rotate('+angle+'deg)';
    const frames = motion.matches
      ? [{transform:at(dx,dy,8),opacity:1},{transform:at(dx,dy,8),opacity:0}]
      : [{transform:at(0,0,-12),opacity:0},{transform:at(dx*.12,dy*.04,35),opacity:1,offset:.12},
         {transform:at(dx*.78,dy*.55,148),opacity:1,offset:.62},{transform:at(dx,dy,366),opacity:1,offset:.83},
         {transform:at(dx,dy-8,356),opacity:1,offset:.89},{transform:at(dx,dy,366),opacity:0}];
    flight = currentParcel.animate(frames,{duration:motion.matches?900:2050,easing:'linear'});
    flight.finished.catch(()=>{}).finally(()=>currentParcel.remove());
  }
  if (hand && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { inView=entry.isIntersecting; drop(); }, {threshold:.1}).observe(hand);
  } else inView = true;
  hand?.addEventListener('click', drop);
  bell.addEventListener('click', () => {
    const on = root.classList.toggle('smf-noel-on');
    bell.setAttribute('aria-pressed', String(on));
    quote.textContent = on ? '« Je vous préviens, les cadeaux ne sont pas déductibles. »' : '';
    if (on) { delivered=false; drop(); }
    else { flight?.cancel(); parcel?.remove(); }
  });
})();
