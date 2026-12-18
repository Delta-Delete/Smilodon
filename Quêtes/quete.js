'use strict';
if (window.self !== window.top) document.documentElement.classList.add('embedded');
const el = id => document.getElementById(id);
const ecrin = el('ecrin'), film = el('video'), voix = el('voix');
const mute = el('son'), lecture = el('lecture'), avance = el('avance');
const scenes = [...document.querySelectorAll('.scene')];
const sonAbsent = 'La voix de Vahresh est disponible en sous-titres.';
const ecoute = { fin: 7.438000, secours: 7688 };
let etape = 'entree', silencieux = false, finDeVoix, veille, retourAuTexte = false;
let prevScroll = 0;
function bouton(element, icone, texte){
  element.querySelector('use').setAttribute('href', '#'+icone);
  element.setAttribute('aria-label', texte);
  element.title = texte;
}
function reglerSon(muet){
  silencieux = muet;
  film.muted = voix.muted = muet;
  bouton(mute, muet ? 'muet' : 'hautparleur', muet ? 'Activer le son' : 'Couper le son');
}
mute.onclick = () => reglerSon(!silencieux);
function aller(id, focus, garderVoix = false){
  clearTimeout(finDeVoix);
  clearTimeout(veille);
  if (id !== 'film') film.pause();
  if (!garderVoix) voix.pause();
  el('annonce').textContent = '';
  etape = ecrin.dataset.step = id;
  for (const n of scenes) n.hidden = n.id !== id;
  if (focus) el(focus).focus({preventScroll:true});
  if (id === 'quete' && retourAuTexte) {
    window.scrollTo(0, prevScroll);
    retourAuTexte = false;
  } else window.scrollTo(0,0);
}
function decouverte(){
  aller('invitation', 'appel');
  voix.preload = 'auto';
}
function lectureRefusee(){
  if (etape !== 'film') return;
  decouverte();
  el('annonce').textContent = el('description').textContent;
}
el('debut').onclick = () => {
  aller('film','lecture');
  film.currentTime = 0;
  avance.value = 0;
  film.play().catch(lectureRefusee);
};
el('saut').onclick = el('passer').onclick = decouverte;
film.onended = decouverte;
film.onerror = lectureRefusee;
film.ontimeupdate = () => {
  if (Number.isFinite(film.duration)) avance.max = film.duration;
  avance.value = film.currentTime;
};
film.onplay = () => bouton(lecture,'pause','Mettre en pause');
film.onpause = () => bouton(lecture,'lire','Reprendre la cinématique');
lecture.onclick = film.onclick = () => {
  if (film.paused) film.play().catch(lectureRefusee);
  else film.pause();
};
function reveler(continuerSon = false) {
  if (etape === 'souvenir') aller('quete','revele',continuerSon);
}
function secours(){
  if (etape !== 'souvenir') return;
  el('annonce').textContent = sonAbsent;
  clearTimeout(veille);
  clearTimeout(finDeVoix);
  finDeVoix = setTimeout(()=>reveler(),ecoute.secours);
}
function suivreVoix(){
  if (etape !== 'souvenir' || voix.paused) return;
  if (voix.currentTime >= ecoute.fin) reveler(true);
  else requestAnimationFrame(suivreVoix);
}
voix.addEventListener('playing', () => {
  if (etape !== 'souvenir') return;
  suivreVoix();
  const echo = document.querySelector('.repetition').getAnimations?.()[0];
  if (echo) echo.currentTime = voix.currentTime * 1000;
});
function ecouter(){
  aller('souvenir','nom');
  el('annonce').textContent = document.querySelector('blockquote').textContent;
  voix.currentTime = 0;
  voix.play().catch(secours);
  veille = setTimeout(()=>reveler(),13000);
}
voix.ontimeupdate = () => {
  if(etape === 'souvenir' && voix.currentTime >= ecoute.fin) reveler(true);
};
voix.onended = () => {
  if (etape !== 'souvenir') return;
  const reste = ecoute.fin - voix.currentTime;
  if (reste > 0) finDeVoix = setTimeout(()=>reveler(), reste * 1000);
  else reveler();
};
el('continuer').onclick = () => reveler();
el('prendre').onclick = ecouter;
el('reecouter').onclick = () => {
  prevScroll = window.scrollY;
  retourAuTexte = true;
  reglerSon(false);
  ecouter();
};
el('rejouer').onclick = () => aller('entree','titre');
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') {
    if(etape === 'film') decouverte();
    if(etape === 'souvenir') reveler();
  }
});
document.addEventListener('visibilitychange',()=>{
  if (!document.hidden) return;
  if (etape === 'film') film.pause();
  if (etape === 'souvenir') reveler();
  voix.pause();
});
let graine = 2026;
const alea = () => (graine=(graine*48271)%2147483647)/2147483647;
for (const zone of document.querySelectorAll('.dust')){
  const volume = zone.parentNode.id;
  for(let i=0;i< (volume==='entree'?25:43);i++){
    const point = document.createElement('i');
    const donnees = {x: 4+92*alea()+'%', y: (volume==='entree'?39:12)+(volume==='entree'?49:70)*alea()+'%', s: .6+1.6*alea()+'px', drift: -31+62*alea()+'px', d: 4+alea()*7+'s', lag: -10*alea()+'s'};
    for(const [cle,v] of Object.entries(donnees)) point.style.setProperty('--'+cle,v);
    zone.append(point);
  }
}
