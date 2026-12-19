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
const sobre = matchMedia('(prefers-reduced-motion: reduce)');
const fresque = el('couchant'), invitation = el('invitation'), prise = el('prendre');
const medaille = document.querySelector('.medaille');
let visible = true, dessin = 0, depart = 0, lectureMuette = false;
const haltes = [
  ['','Cette fois, c’est devant vous\nqu’elle s’arrête.','Déjà, les veines du bois transparaissent à travers l’or…','Trop tard…'],
  ['navire','La revoilà, sur le pont\nd’un navire.','L’eau perle sur le bois. La pièce, elle, est sèche.','Encore une occasion qui vous échappe…'],
  ['bivouac','Au coin du feu,\nun éclat familier.','Une braise s’envole. La pièce pâlit…','La Fortune serait-elle d’humeur joueuse ?'],
  ['auberge','De retour à l’auberge.','Pour une fois, la Fortune vous attend.','']
];
let halte = 0, phase = '', attente = 0, restant = 0, limite = 0, survolClavier = false;
const fonds = [...document.querySelectorAll('.veille i')];
function pauseDepart(){
  if (attente) restant = Math.max(0,limite-performance.now());
  clearTimeout(attente);
  attente = 0;
}
function attendre(ms = restant){
  pauseDepart();
  restant = ms;
  if (etape !== 'invitation' || !visible || document.hidden || sobre.matches || survolClavier || halte === haltes.length-1) return;
  limite = performance.now() + restant;
  attente = setTimeout(changerTable,restant);
}
function inviter(){
  const [,titre,phrase] = haltes[halte];
  el('appel').textContent = titre;
  el('disparition').textContent = phrase;
  prise.removeAttribute('aria-disabled');
  invitation.classList.remove('absente');
  invitation.classList.toggle('retour',halte>0);
  phase = 'offre';
  if (halte+1 < haltes.length) {
    const prochain = fonds[halte%2];
    prochain.style.backgroundImage = 'url("assets/'+haltes[halte+1][0]+'.webp")';
  }
  attendre(halte===0?7900:7300);
}
function changerTable(){
  attente = 0;
  if (etape !== 'invitation') return;
  if (phase === 'offre'){
    phase = 'depart';
    prise.setAttribute('aria-disabled','true');
    invitation.classList.remove('retour');
    invitation.classList.add('absente');
    el('appel').textContent = haltes[halte][3];
    attendre(830);
  } else if (phase === 'depart'){
    phase = 'voyage';
    fonds.forEach((f,i)=>f.classList.toggle('active',i===halte%2));
    attendre(1540);
  } else {
    halte++;
    inviter();
  }
}
prise.addEventListener('focus',()=>{
  if (prise.matches(':focus-visible') && phase==='offre') {survolClavier=true;pauseDepart()}
});
prise.addEventListener('blur',()=>{
  if (survolClavier){survolClavier=false;attendre(Math.max(3200,restant))}
});
prise.addEventListener('pointerdown',()=>{
  if (phase==='offre' && attente && limite-performance.now()<1200) attendre(1600);
});
function animerVillage(){
  const actif = etape==='quete' && !document.hidden && visible && !sobre.matches && !document.querySelector('dialog[open]');
  if (!actif){fresque.pause();return}
  if (!fresque.hasAttribute('src')) fresque.src = fresque.dataset.src;
  fresque.muted = true;
  fresque.play().catch(()=>{if(fresque.paused)fresque.classList.remove('pret')});
}
fresque.onplaying = ()=>fresque.classList.add('pret');
fresque.onerror = ()=>fresque.classList.remove('pret');
function actualiser(){
  animerVillage();
  if (etape==='invitation'){
    if (sobre.matches && phase!=='offre'){
      if (phase==='voyage') halte++;
      inviter();
    }else if (document.hidden || !visible || sobre.matches) pauseDepart();
    else if (!attente) attendre();
  }
  if (etape==='souvenir' && sobre.matches) medaille.classList.remove('relief');
}
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entree])=>{visible=entree.isIntersecting;actualiser()}).observe(ecrin);
}
new MutationObserver(animerVillage).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']});
sobre.addEventListener('change',actualiser);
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
  pauseDepart();
  cancelAnimationFrame(dessin);
  medaille.classList.remove('relief');
  if (id !== 'film') film.pause();
  if (!garderVoix) voix.pause();
  el('annonce').textContent = '';
  etape = ecrin.dataset.step = id;
  for (const n of scenes) n.hidden = n.id !== id;
  animerVillage();
  if (focus) el(focus).focus({preventScroll:true});
  if (id === 'quete' && retourAuTexte) {
    window.scrollTo(0, prevScroll);
    retourAuTexte = false;
  } else window.scrollTo(0,0);
}
function decouverte(){
  aller('invitation', 'appel');
  halte = 0;
  fonds.forEach(f=>f.classList.remove('active'));
  inviter();
  if(!sobre.matches) window.fortune?.preparer();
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
  if (etape !== 'souvenir' || lectureMuette) return;
  lectureMuette = true;
  depart=performance.now()-1000*voix.currentTime;
  el('annonce').textContent = sonAbsent;
  clearTimeout(veille);
  clearTimeout(finDeVoix);
  finDeVoix = setTimeout(()=>reveler(),Math.max(0,ecoute.secours-voix.currentTime*1000));
}
function suivreVoix(maintenant){
  if (etape !== 'souvenir') return;
  const t = lectureMuette ? (maintenant-depart)/1000 : voix.currentTime;
  if (t >= ecoute.fin) {reveler(!lectureMuette);return}
  if (!sobre.matches && visible && window.fortune?.rendre(t)) medaille.classList.add('relief');
  dessin = requestAnimationFrame(suivreVoix);
}
voix.addEventListener('playing', () => {
  if (etape !== 'souvenir') return;
  clearTimeout(finDeVoix);
  lectureMuette=false;
  const echo = document.querySelector('.repetition').getAnimations?.()[0];
  if (echo) echo.currentTime = voix.currentTime * 1000;
});
function ecouter(){
  const avant=etape==='invitation'?el('pile').getBoundingClientRect():null;
  aller('souvenir','nom');
  if (!sobre.matches){
    window.fortune?.preparer();
    if (avant){
      const apres=medaille.getBoundingClientRect();
      const dx=avant.x-apres.x+(avant.width-apres.width)/2;
      const dy=avant.y-apres.y+(avant.height-apres.height)/2;
      medaille.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+avant.width/apres.width+')'},{transform:'none'}],{duration:860,easing:'cubic-bezier(.25,.68,.22,1)'});
    }
  }
  lectureMuette=false;
  dessin=requestAnimationFrame(suivreVoix);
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
prise.onclick = ()=>{if(etape==='invitation' && phase==='offre')ecouter()};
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
  actualiser();
  if (!document.hidden) return;
  if (etape === 'film') film.pause();
  if (etape === 'souvenir') reveler();
  voix.pause();
});
let graine = 2026;
const alea = () => (graine=(graine*48271)%2147483647)/2147483647;
for(let i=0;i<80;i++){
  const p=document.createElement('i'), a=alea()*Math.PI*2, r=48*Math.sqrt(alea());
  const x=50+Math.cos(a)*r,y=50+Math.sin(a)*r;
  p.style.cssText='--x:'+x+'%;--y:'+y+'%;--s:'+(1+alea()*2.2)+'px;--dx:'+(-70+alea()*135)+'px;--dy:'+(-18-alea()*93)+'px;--delai:'+(.51-x*.004-y*.001)+'s';
  document.querySelector('.cendres').append(p);
}
for (const zone of document.querySelectorAll('.dust')){
  const volume = zone.parentNode.id;
  for(let i=0;i< (volume==='entree'?25:43);i++){
    const point = document.createElement('i');
    const donnees = {x: 4+92*alea()+'%', y: (volume==='entree'?39:12)+(volume==='entree'?49:70)*alea()+'%', s: .6+1.6*alea()+'px', drift: -31+62*alea()+'px', d: 4+alea()*7+'s', lag: -10*alea()+'s'};
    for(const [cle,v] of Object.entries(donnees)) point.style.setProperty('--'+cle,v);
    zone.append(point);
  }
}
