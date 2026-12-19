(() => {
  'use strict';
  const depart = document.querySelector('.recit + a.or');
  if (!depart) return;
  const carte = document.createElement('dialog');
  carte.id = 'atlas';
  carte.setAttribute('aria-labelledby', 'atlas-titre');
  const icone = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  const commande = (action, nom, dessin, texte = '') => '<button type="button" class="atlas-' + action + '" aria-label="' + nom + '" title="' + nom + '">' + icone(dessin) + texte + '</button>';
  carte.innerHTML = `
    <div class="atlas-cuir">
      <header>
        <svg class="atlas-rose" viewBox="-25 -25 50 50" fill="none" stroke="currentColor" aria-hidden="true">
          <circle r="16"/><circle r="13" stroke-dasharray=".65 2.75" stroke-width="2"/>
          <path d="M-11 -11 0 -4 11 -11 4 0 11 11 0 4 -11 11 -4 0Z" fill="#633816"/>
          <path d="M0 -23 4 -4 22 0 4 4 0 23 -4 4 -22 0 -4 -4Z" fill="#361c09"/>
          <path d="M0 -23 4 -4 0 0ZM22 0 4 4 0 0ZM0 23 -4 4 0 0ZM-22 0 -4 -4 0 0Z" fill="currentColor"/>
        </svg>
        <h2 id="atlas-titre">Carte de Dùralas</h2>
        ${commande('fermer','Fermer la carte','M6 6 18 18 M6 18 18 6')}
      </header>
      <div class="atlas-vue" tabindex="0" role="group" aria-label="Carte de Dùralas, Kothemba dans la savane de Tzengah" aria-describedby="atlas-aide">
        <div class="atlas-papier">
          <img width="2560" height="1440" alt="Kothemba, au sud-ouest de Stellaraë et à l’est du marais Hukutav." draggable="false">
          <svg class="atlas-encre" viewBox="0 0 1024 576" aria-hidden="true" fill="none" stroke-linecap="round">
            <path pathLength="1" d="M330 282C320 263 350 255 371 255C392 255 406 264 404 275C402 289 382 295 361 294C340 293 324 286 329 271Q330 267 337 264"/>
            <path pathLength="1" d="M329 277C328 259 356 255 371 255C395 255 407 265 403 277C399 290 379 294 356 293C333 291 326 284 328 277"/>
            <circle cx="325.2" cy="271" r="1.3"/><circle cx="322.8" cy="268" r=".7"/>
          </svg>
        </div>
      </div>
      <span class="sr" id="atlas-aide">Faites glisser la carte ou utilisez les flèches du clavier. Pour zoomer, pincez avec deux doigts ou utilisez les touches plus et moins.</span>
      <footer>
        <div class="atlas-outils" role="group" aria-label="Navigation sur la carte">
          ${commande('moins','Dézoomer','M5 12H19')}
          ${commande('plus','Zoomer','M5 12H19 M12 5V19')}
          ${commande('monde','Voir toute la carte','M4 10V4H10 M14 4H20V10 M20 14V20H14 M10 20H4V14')}
          ${commande('centrer','Recentrer sur Kothemba','M12 5A7 7 0 1 1 12 19A7 7 0 1 1 12 5M12 2V7M12 17V22M2 12H7M17 12H22M12 11V13','Kothemba')}
        </div>
      </footer>
    </div>`;
  const trouver = nom => carte.querySelector('.atlas-' + nom);
  const cadre = trouver('vue'), feuille = trouver('papier'), fermer = trouver('fermer');
  trouver('cuir').querySelector('footer').append(depart.cloneNode(true));
  document.body.append(carte);
  const repos = matchMedia('(prefers-reduced-motion: reduce)');
  const doigts = new Map();
  let origine, x, y, z, mini, maxi, largeur, hauteur, animation, charge = false;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const limiter = (v, taille, limite) => taille < limite ? (limite - taille) / 2 : clamp(v, limite - taille, 0);
  function dessiner(a, b, e) {
    z = clamp(e, mini, maxi);
    x = limiter(a, 1024*z, largeur);
    y = limiter(b, 576*z, hauteur);
    feuille.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + z + ')';
    trouver('moins').disabled = z <= mini + .00001;
    trouver('plus').disabled = z >= maxi - .00001;
  }
  function arreter() {
    cancelAnimationFrame(animation);
  }
  function viser(a, b, e, temps = 340, attente = 0) {
    arreter();
    const ox = x, oy = y, oz = z;
    e = clamp(e, mini, maxi);
    a = limiter(a, 1024*e, largeur);
    b = limiter(b, 576*e, hauteur);
    if (!temps || repos.matches) return dessiner(a,b,e);
    const debut = performance.now() + attente;
    function jouer(t) {
      const u = clamp((t-debut)/temps,0,1);
      const f = u*u*(3-2*u);
      dessiner(ox+(a-ox)*f,oy+(b-oy)*f,oz+(e-oz)*f);
      if (u < 1) animation = requestAnimationFrame(jouer);
    }
    animation = requestAnimationFrame(jouer);
  }
  function situer(ouverture = false) {
    const e = Math.max(largeur/370,hauteur/268,1.58);
    viser(largeur/2-366*e,hauteur/2-283*e,e,ouverture ? 980 : 480,ouverture ? 570 : 0);
  }
  function monde() {
    viser(0,0,mini,480);
  }
  function mesurer() {
    if (!carte.open) return;
    const w = cadre.clientWidth, h = cadre.clientHeight;
    if (w === largeur && h === hauteur) return;
    arreter();
    const initial = !largeur;
    const cx = (largeur/2-x)/z, cy = (hauteur/2-y)/z;
    largeur = w;
    hauteur = h;
    mini = Math.min(w/1024,h/576);
    maxi = Math.max(4.3,mini*3);
    if (initial) dessiner(0,0,mini);
    else {
      z = clamp(z,mini,maxi);
      dessiner(w/2-cx*z,h/2-cy*z,z);
    }
  }
  function zoom(f, px = largeur/2, py = hauteur/2, temps = 260) {
    const e = clamp(z*f,mini,maxi);
    viser(px-(px-x)*e/z,py-(py-y)*e/z,e,temps);
  }
  function ouvrir(event) {
    if (carte.open) return;
    origine = event.currentTarget;
    largeur = 0;
    carte.classList.remove('atlas-arrivee');
    carte.showModal();
    fermer.focus({preventScroll:true});
    mesurer();
    const image = feuille.querySelector('img');
    function afficher(){
      if (!carte.open || carte.classList.contains('atlas-arrivee')) return;
      carte.classList.add('atlas-arrivee');
      situer(true);
    }
    if (charge) afficher();
    else {
      image.onload = () => { charge = true; afficher(); };
      image.onerror = () => {
        cadre.innerHTML = '<a href="https://www.lemondededuralas.org/h9-carte-de-duralas" target="_blank" rel="noopener noreferrer">Ouvrir la carte du forum ↗</a>';
        trouver('outils').hidden = true;
      };
      image.src = 'assets/atlas.webp';
    }
  }
  const pointer = event => {
    const r = cadre.getBoundingClientRect();
    return {x:event.clientX-r.left,y:event.clientY-r.top};
  };
  function position() {
    const [a,b=a] = doigts.values();
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};
  }
  cadre.onpointerdown = event => {
    if (event.button !== 0 || !charge) return;
    arreter();
    cadre.setPointerCapture(event.pointerId);
    doigts.set(event.pointerId,pointer(event));
  };
  cadre.onpointermove = event => {
    if (!doigts.has(event.pointerId)) return;
    const a = position();
    doigts.set(event.pointerId,pointer(event));
    const b = position();
    const e = a.d > 2 && b.d > 2 ? clamp(z*b.d/a.d,mini,maxi) : z;
    dessiner(b.x-(a.x-x)*e/z,b.y-(a.y-y)*e/z,e);
  };
  cadre.onlostpointercapture = cadre.onpointerup = cadre.onpointercancel = e => doigts.delete(e.pointerId);
  cadre.addEventListener('wheel', event => {
    if (!charge) return;
    event.preventDefault();
    const p = pointer(event);
    zoom(Math.exp(-clamp(event.deltaY*(event.deltaMode ? 30 : 1),-180,180)*.0027),p.x,p.y,0);
  },{passive:false});
  cadre.ondblclick = e => {
    const p = pointer(e);
    zoom(z >= maxi*.98 ? .5 : 1.7,p.x,p.y);
  };
  const actions = {
    ArrowLeft: () => viser(x+68,y,z,100), ArrowRight: () => viser(x-68,y,z,100),
    ArrowUp: () => viser(x,y+68,z,100), ArrowDown: () => viser(x,y-68,z,100),
    '+': () => zoom(1.48), '-': () => zoom(1/1.48), Home: () => situer(), '0': monde
  };
  carte.addEventListener('keydown', e => {
    if (!e.altKey && !e.metaKey && !e.ctrlKey && Object.hasOwn(actions,e.key)) {
      e.preventDefault();
      actions[e.key]();
    }
  });
  trouver('moins').onclick = actions['-'];
  trouver('plus').onclick = actions['+'];
  trouver('monde').onclick = monde;
  trouver('centrer').onclick = () => situer();
  fermer.onclick = () => carte.close();
  carte.onclick = e => { if (e.target === carte) carte.close(); };
  carte.onclose = () => {
    arreter();
    doigts.clear();
    if (origine?.isConnected) origine.focus({preventScroll:true});
  };
  new ResizeObserver(mesurer).observe(cadre);
  document.querySelectorAll('.recit .lieu').forEach(lieu => {
    lieu.setAttribute('aria-controls','atlas');
    lieu.addEventListener('click',ouvrir);
  });
})();
