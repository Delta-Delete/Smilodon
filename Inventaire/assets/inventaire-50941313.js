window.chargerFiche?.(function(donnees){
"use strict";
const modele=(function creerModele(){
 'use strict';
 const format='duralas-atelier-v1',formatLivre='duralas-fortune-v1',formatXP='duralas-experience-v1',nom='Vahresh';
 const tenues=['casque','armure','bottes'];
 const actifs=[...tenues,'armes','familier','autres','vehicule'];
 const types=[...actifs,'coffre'];
 const rubriques=['accessoires','vehicules','ressources','consommables','quetes','curiosites'];
 const uniques={casque:'casque',armure:'armure',bottes:'paire de bottes',vehicule:'véhicule',familier:'partenaire',respirateur:'respirateur',sac:'sac à dos'};
 const partenaires={familier:'Familier',monture:'Monture',compagnon:'Compagnon','familier-compagnon':'Familier-compagnon'};
 const objets={accessoire:'Accessoire',artefact:'Artefact','porte-bonheur':'Porte-bonheur',enchantement:'Enchantement',sceau:'Sceau','objet-special':'Objet spécial',respirateur:'Respirateur',sac:'Sac à dos'};
 const champsProfil=Object.freeze({faction:'Faction',slots:'Slots RP',points:'Points métier',rang:'Rang métier',bons:'Bons points',wysteria:'Accès à Wysteria',nord:'Accès au Grand Nord',specialisation:'Spécialisation',raciale:'Compétence raciale',capacites:'Capacités spéciales',malus:'Malus',informations:'Informations complémentaires',modifications:'Modifications d’inventaire'});
 const normaliser=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,' ');
 const capaciteArtefacts=lots=>lots.some(o=>o.type==='casque'&&o.etat==='actif'&&/^diademe de la liche(?:$|\s|[+([*])/.test(normaliser(o.nom)))?2:1;
 function activation(o){
  if(o.type==='vehicule')return 'bord';
  if(o.type==='familier'&&['compagnon','familier-compagnon'].includes(o.partenaire))return 'independant';
  if(o.type!=='autres'||o.id==='aventurier')return 'base';
  if(o.sousType==='respirateur')return 'terrain';
  return o.activation||({artefact:'combat',enchantement:'combat',sac:'usage','porte-bonheur':'usage'})[o.sousType]||'base';
 }
 function profil(v){
  if(v===undefined)return {};
  objet(v,'Profil');
  const resultat={};
  for(const [cle,lib] of Object.entries(champsProfil)){
   const t=texte(v[cle],['malus','capacites','modifications','informations','raciale','specialisation'].includes(cle)?8000:160,lib);
   if(!t)continue;
   if(cle==='nord'||cle==='wysteria')choix(t,['Oui','Non'],lib);
   resultat[cle]=t;
  }
  return resultat;
 }
 const etats=['actif','reserve','archive','vendu','perdu'];
 const arts='arbalete arc armes balance baton bois bottes bouclier bourse carte casque ceste chat cle coffre dague epee faucon fiole fleau griffe hache herbe joyau lance masse metal oeuf peau penderie pierre plume registre renard repas rouleau sceau vahresh monture compagnon artefact enchantement bracelet respirateur sac expedition reliques'.split(' ');
 const refuser=message=>{throw new Error(message)};
 const objet=(v,libelle)=>{
  if(!v||typeof v!=='object'||Array.isArray(v))refuser(libelle+' invalide.');
  return v;
 };
 const choix=(v,l,libelle)=>l.includes(v)?v:refuser(libelle+' invalide.');
 function entier(v,libelle,min=0,max=Number.MAX_SAFE_INTEGER){
  if(!Number.isSafeInteger(v)||v<min||v>max)refuser(libelle+' doit être un entier '+(max===Number.MAX_SAFE_INTEGER?'supérieur ou égal à '+min:'entre '+min+' et '+max)+'.');
  return v;
 }
 function texte(s,limite,libelle,requis=false){
  if(s===undefined&&!requis)return '';
  if(typeof s!=='string'||(requis&&!s.trim()))refuser(libelle+' à renseigner.');
  if(s.length>limite)refuser(libelle+' trop long ('+limite+' caractères au maximum).');
  if(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(s))refuser(libelle+' contient un caractère interdit.');
  return s.trim();
 }
 function date(s,libelle,requis=false){
  const v=texte(s,10,libelle,requis);
  if(!v)return '';
  if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||v<'0001-01-01'||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v)refuser(libelle+' invalide. Vérifie le jour, le mois et l’année.');
  return v;
 }
 function lien(s,libelle){
  const v=texte(s,2048,libelle);
  if(!v)return '';
  if(/^https?:\/\/[^\s<>"\\]+$/i.test(v)){
   try{const u=new URL(v);if(u.hostname&&!u.username&&!u.password)return v}catch{}
  }
  refuser(libelle+' invalide. Utilise un lien complet en https:// ou http:// sans identifiants.');
 }
 function stats(v,libelle,minimum=-1000000){
  if(!Array.isArray(v)||v.length!==3)refuser('Trois valeurs sont nécessaires pour '+libelle+'.');
  return [0,1,2].map(i=>entier(v[i],libelle+' · '+['Vitalité','Vitesse','Dégâts'][i],minimum,1000000));
 }
 function verifierLivre(q,type=formatLivre){
  if(q?.format!==type||q.personnage!==nom||!Array.isArray(q.ecritures))refuser('Choisis un registre de Vahresh compatible.');
  const initial=entier(q.initial,'Le solde initial');
  let borne=initial;
  const ecritures=Array.from(q.ecritures,(ligne,i)=>{
   const l='Écriture '+(i+1)+' · ',o=objet(ligne,'Écriture '+(i+1));
   const montant=entier(o.montant,l+'le montant',1);
   borne+=montant;
   if(!Number.isSafeInteger(borne))refuser('Les montants cumulés dépassent la capacité du livre.');
   return {sens:choix(o.sens,['gain','perte'],l+'sens'),montant,date:date(o.date,l+'date'),
    motif:texte(o.motif,180,l+'motif'),source:lien(o.source,l+'lien')};
  });
  return {format:type,personnage:nom,initial,ecritures};
 }
 function capacites(liste,article){
  if(!Array.isArray(liste))refuser('Liste de capacités invalide pour '+article+'.');
  return Array.from(liste,(val,i)=>{
   const cle=article+' · Capacité '+(i+1),c=objet(val,cle);
   return {nom:texte(c.nom,180,cle,true),statut:texte(c.statut,160,cle),texte:texte(c.texte,8000,cle)};
  });
 }
 function image(s){
  if(typeof s!=='string'||!/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(s))refuser('Choisis une illustration locale au format PNG, JPEG ou WebP.');
  const b=s.slice(s.indexOf(',')+1);
  if(b.length%4!==0||!(s.startsWith('data:image/png;')?b.startsWith('iVBORw0KGgo'):s.startsWith('data:image/jpeg;')?b.startsWith('/9j/'):b.startsWith('UklGR')&&b.slice(11,16)==='XRUJQ'))refuser('Le format de l’illustration ne correspond pas au fichier.');
  return s;
 }
 function lot(v,i){
  const o=objet(v,'Lot '+(i+1)),nom=texte(o.nom,180,'Nom du lot '+(i+1),true);
  const acquisition=texte(o.acquisition,96,'Identifiant de '+nom,true);
  if(!/^[a-zA-Z0-9_-]+$/.test(acquisition)||['__proto__','prototype','constructor'].includes(acquisition))refuser('Identifiant invalide pour '+nom+'.');
  const etat=choix(o.etat,etats,'État de '+nom),type=choix(o.type,types,'Type de '+nom);
  if(type==='coffre'&&etat==='actif')refuser('Un objet du coffre doit être rangé en réserve. Choisis une autre catégorie pour l’équiper.');
  const quantite=entier(o.quantite===undefined?1:o.quantite,'La quantité de '+nom,1,999999);
  const a={acquisition,type,etat,nom,quantite,bonus:stats(o.bonus===undefined?[0,0,0]:o.bonus,nom),
   source:lien(o.source,'Lien d’obtention de '+nom),date:date(o.date,'Date d’obtention de '+nom)};
  for(const [k,l] of Object.entries({nature:180,famille:120,pluriel:200,recit:300,origine:500,description:12000,mot:2000,precision:8000})){
   const t=texte(o[k],l,nom+' · '+k);if(t)a[k]=t;
  }
  if(o.art!==undefined&&o.art!=='')a.art=choix(o.art,arts,'Insigne de '+nom);
  if(o.icone!==undefined&&o.icone!=='')a.icone=choix(o.icone,[...arts,'lame','piece','empreinte'],'Icône de '+nom);
  if(o.capacites!==undefined)a.capacites=capacites(o.capacites,nom);
  if(o.id==='aventurier'){
   if(type!=='autres'||quantite!==1)refuser('Le Sceau de l’aventurier doit rester un accessoire en un exemplaire.');
   a.id='aventurier';
   a.horsRole=stats(o.horsRole,'Sceau hors rôle');
   a.bonus=a.horsRole.slice();
  }
  if(type==='armes')a.places=entier(o.places===undefined?1:o.places,'Les emplacements de '+nom,1,2);
  if(type==='autres'){
   if(o.sousType!==undefined)a.sousType=choix(o.sousType,Object.keys(objets),'Rubrique de '+nom);
   if(o.id==='aventurier'&&a.sousType&&a.sousType!=='sceau')refuser('Le Sceau de l’aventurier doit rester dans les sceaux.');
   if(a.sousType==='enchantement'){
    a.ecole=texte(o.ecole,100,'Type d’enchantement',true);
    if(!normaliser(a.ecole))refuser('Renseigne le type d’enchantement.');
   }
   if(a.sousType==='porte-bonheur'&&(o.maximum!==undefined||o.usages!==undefined)){
    a.maximum=entier(o.maximum,'Utilisations maximales',1,999999);
    a.usages=entier(o.usages,'Utilisations restantes',0,a.maximum);
    if(etat==='actif'&&!a.usages)refuser('Ce porte-bonheur est épuisé. Range-le ou archive-le.');
    if(quantite>1)refuser('Sépare les exemplaires pour suivre les utilisations de chaque porte-bonheur.');
   }
   if(o.activation!==undefined)a.activation=choix(o.activation,['base','combat','terrain','usage'],'Déclenchement de '+nom);
   if(a.sousType==='respirateur')a.activation='terrain';
   if(a.id==='aventurier'&&a.activation)a.activation='base';
  }
  if(type==='vehicule'){
   if(o.illustration!==undefined&&o.illustration!=='')a.illustration=image(o.illustration);
   if(o.milieu)a.milieu=choix(o.milieu,['terrestre','marin','volant'],'Milieu de '+nom);
   a.placesVehicule=entier(o.placesVehicule===undefined?1:o.placesVehicule,'Les places de '+nom,1,9999);
   a.condition=choix(o.condition===undefined?true:o.condition,[true,false],'Condition de '+nom);
  }
  if(type==='coffre')a.categorie=choix(o.categorie||'curiosites',rubriques,'Catégorie de '+nom);
  if(type==='familier'){
   if(o.partenaire!==undefined)a.partenaire=choix(o.partenaire,Object.keys(partenaires),'Catégorie du partenaire');
   if(o.portrait==='coussin')a.portrait='coussin';
   if(o.illustration!==undefined&&o.illustration!=='')a.illustration=image(o.illustration);
   if(a.portrait&&a.illustration)refuser('Choisis le chat animé ou une illustration pour '+nom+'.');
  }
  if(etat==='vendu'||etat==='perdu'){
   const s=o.sortie===undefined?{}:objet(o.sortie,'Sortie de '+nom);
   a.sortie={etat,date:date(s.date,'Date de sortie de '+nom),detail:texte(s.detail,4000,'Détail de sortie'),
    recit:texte(s.recit,300,'Titre de sortie'),source:lien(s.source,'Lien de sortie de '+nom)};
   if(a.date&&a.sortie.date&&a.sortie.date<a.date)refuser('La sortie de '+nom+' précède son acquisition.');
  }
  if(o.favori!==undefined&&choix(o.favori,[false,true],'Favori'))a.favori=true;
  const historique=liste(o.historique,'Historique du lot');
  if(historique.length)a.historique=historique.map(v=>{
   const h=objet(v,'Événement du lot');
   return {date:date(h.date,'Date du lot'),action:texte(h.action,80,'Action',true),detail:texte(h.detail,1000,'Détail du lot'),source:lien(h.source,'Provenance du lot')};
  });
  return a;
 }
 function liste(v,nom){
  if(v===undefined)return [];
  if(!Array.isArray(v))refuser(nom+' doit être une liste.');
  return v;
 }
 function identifiant(v,titre){
  const k=texte(v,96,titre,true);
  if(!/^[a-zA-Z0-9_-]+$/.test(k)||['__proto__','prototype','constructor'].includes(k))refuser(titre+' invalide.');
  return k;
 }
 function complements(p,fiche){
  const noms=new Set(),ids=new Set();
  const configs=liste(p.configurations,'Configurations');
  if(configs.length>60)refuser('Limite de 60 configurations atteinte.');
  if(configs.length)fiche.configurations=configs.map(v=>{
   const o=objet(v,'Configuration'),nom=texte(o.nom,64,'Nom de configuration',true);
   const cle=normaliser(nom);
   if(!cle||noms.has(cle))refuser('Nom de configuration manquant ou en double.');
   noms.add(cle);
   if(!Array.isArray(o.actifs))refuser('Les lots de la configuration sont manquants.');
   const actifs=o.actifs.map(k=>identifiant(k,'Référence du lot'));
   if(new Set(actifs).size!==actifs.length)refuser('Un lot apparaît plusieurs fois dans « '+nom+' ».');
   const c={nom,actifs};
   if(o.empreintes!==undefined){
    if(liste(o.empreintes,'Empreintes').length!==actifs.length)refuser('Les références de « '+nom+' » sont incomplètes.');
    c.empreintes=o.empreintes.map(t=>texte(t,1024,'Référence du lot',true));
   }
   return c;
  });
  const distinctions=liste(p.distinctions,'Distinctions');
  if(distinctions.length)fiche.distinctions=distinctions.map(v=>{
   const o=objet(v,'Distinction'),id=identifiant(o.id,'Identifiant de distinction');
   if(ids.has(id))refuser('Deux distinctions ont le même identifiant.');
   ids.add(id);
   return {id,type:choix(o.type,['titre','exploit','evenement','arene','faction','metier'],'Type de distinction'),
    nom:texte(o.nom,180,'Nom de la distinction',true),date:date(o.date,'Date de la distinction'),
    source:lien(o.source,'Provenance de la distinction'),recit:texte(o.recit,300,'Titre de la provenance'),
    anecdote:texte(o.anecdote,8000,'Anecdote'),expose:choix(o.expose??false,[false,true],'Exposition')};
  });
  if(p.decor!==undefined){
   const o=objet(p.decor,'Chambre'),d={};
   if(o.meteo!==undefined)d.meteo=choix(o.meteo,['clair','nuages','sable','variable'],'Météo');
   for(const k of ['evenements','ambiance','gestes'])if(o[k]!==undefined)d[k]=choix(o[k],[true,false],'Option de scène');
   if(o.richesse!==undefined)d.richesse=choix(o.richesse,['sobre','pieces','coffret','auto'],'Or exposé');
   for(const k of ['seuilPieces','seuilCoffret'])if(o[k]!==undefined)d[k]=entier(o[k],'Seuil de décoration',0);
   if(d.richesse==='auto'&&(d.seuilPieces??500)>=(d.seuilCoffret??2000))refuser('Le seuil du coffret doit dépasser celui des pièces.');
   for(const k of ['banniere','outils','reliquaire'])if(o[k]!==undefined)d[k]=choix(o[k],['non','oui','auto'],'Décoration');
   if(Object.keys(d).length)fiche.decor=d;
  }
 }
 function valider(p){
  if(p?.format!==format||p.nom!==nom||!Array.isArray(p.lots))refuser('Choisis une sauvegarde complète de l’Atelier de Vahresh.');
  const niveau=p.niveau===null?null:entier(p.niveau,'Le niveau',0,50);
  const classe=choix(p.classe,[null,'guetteur'],'Classe');
  if(classe&&niveau<5)refuser('Le Guetteur est disponible à partir du niveau 5.');
  const capaciteArmes=entier(p.capaciteArmes,'La capacité d’armes',1,12);
  const race={nom:texte(p.race?.nom,100,'Nom de la race',true),base:stats(p.race?.base,'Base de la race',0)};
  const smilodon={};
  for(const cle of ['validation','classe','niveau10'])smilodon[cle]=entier(p.smilodon?.[cle],'Le bonus du Smilodon',0,1000000);
  const lots=Array.from(p.lots,lot);
  const cles=new Set(),places=new Set(),ecoles=new Set();
  const limite=capaciteArtefacts(lots);
  let artefacts=0;
  let armes=0,sceaux=0,chats=0,borne=0;
  for(const o of lots){
   if(cles.has(o.acquisition))refuser('Identifiant d’acquisition en double pour '+o.nom+'.');
   cles.add(o.acquisition);
   if(o.id==='aventurier'&&++sceaux>1)refuser('Le Sceau de l’aventurier figure déjà dans l’inventaire.');
   if(o.portrait==='coussin'&&++chats>1)refuser('Un seul compagnon peut utiliser le portrait animé du chat.');
   if(o.etat!=='actif')continue;
   const cle=o.type==='autres'?o.sousType:o.type;
   if(uniques[cle]){
    if(places.has(cle)||o.quantite>1)refuser(cle==='familier'?'Un seul partenaire peut être actif. Range le précédent dans l’animalerie.':'Un seul exemplaire peut occuper l’emplacement « '+uniques[cle]+' ». Range le surplus en réserve.');
    places.add(cle);
   }
   if(cle==='artefact'){
    if(o.quantite>1)refuser('Équipe les artefacts un par un.');
    if(++artefacts>limite)refuser(limite===1?'Un seul artefact actif est autorisé sans le Diadème de la Liche. Range l’autre artefact.':'Deux artefacts maximum avec le Diadème de la Liche.');
   }
   if(cle==='enchantement'){
    const ecole=normaliser(o.ecole);
    if(o.quantite>1||ecoles.has(ecole))refuser('Un seul enchantement actif par type. Vérifie « '+o.ecole+' ».');
    ecoles.add(ecole);
    if(ecoles.size>3)refuser('Tu peux équiper trois enchantements au maximum.');
   }
   if(o.type==='armes')armes+=o.places*o.quantite;
   borne+=Math.max(...o.bonus.map(Math.abs))*o.quantite;
   if(!Number.isSafeInteger(borne+10000000))refuser('Les bonus cumulés dépassent la précision du calcul.');
  }
  if(places.has('sac')&&!lots.some(o=>o.type==='familier'&&['actif','reserve'].includes(o.etat)))refuser('Il te faut un partenaire dans l’animalerie pour équiper un sac à dos. Tu peux conserver le sac en réserve.');
  if(armes>capaciteArmes)refuser('Ces armes occupent '+armes+' places sur '+capaciteArmes+'. Range une arme ou adapte la capacité du personnage.');
  const experience=p.experience===undefined
    ? {format:formatXP,personnage:nom,initial:0,ecritures:[]}
    : verifierLivre(p.experience,formatXP);
  const fiche={format,nom,niveau,classe,capaciteArmes,race,smilodon,lots,fortune:verifierLivre(p.fortune),experience};
  const complement=profil(p.profil);
  if(Object.keys(complement).length)fiche.profil=complement;
  complements(p,fiche);
  return fiche;
 }
 function initial(d){
  const lots=new Map(),assignes=new Set();
  const ranger=(liste,etat)=>{for(const o of liste||[]){
   const cle=o.acquisition;
   if(etat?assignes.has(cle):lots.has(cle))refuser('Acquisition en double dans la fiche de départ pour '+o.nom+'.');
   if(etat)assignes.add(cle);
   lots.set(cle,{...o,etat:etat||o.sortie?.etat||'archive'});
  }};
  ranger(d.acquisitions);
  for(const t of actifs)ranger(d[t],'actif');
  for(const t of tenues)ranger(d.reserveTenues?.[t],'reserve');
  for(const a of [d.reserveArmes,d.reserveFamiliers,d.coffre])ranger(a,'reserve');
  return valider({format,nom:d.nom,configurations:d.configurations,distinctions:d.distinctions,decor:d.decor,profil:d.profil,experience:d.experience,niveau:d.niveau,classe:d.classe,capaciteArmes:d.capaciteArmes,race:d.race,smilodon:d.smilodon,lots:[...lots.values()],
   fortune:{format:formatLivre,personnage:d.nom,initial:d.or??0,ecritures:[]}});
 }
 function inventaire(p){
  const {nom,niveau,classe,capaciteArmes,race,smilodon,lots,fortune,experience,profil:complement,distinctions,decor,configurations}=valider(p);
  const d={nom,niveau,classe,capaciteArmes,race,smilodon,or:fortune.initial,experience,acquisitions:[],
   casque:[],armure:[],bottes:[],armes:[],familier:[],autres:[],vehicule:[],
   coffre:[],reserveArmes:[],reserveTenues:{casque:[],armure:[],bottes:[]},reserveFamiliers:[]};
  if(complement)d.profil=complement;
  if(distinctions)d.distinctions=distinctions;
  if(configurations)d.configurations=configurations;
  if(decor)d.decor=decor;
  for(const {etat,...o} of lots){
   if(o.type==='vehicule')o.condition=true;
   if(o.type==='autres')o.activation=activation(o);
   d.acquisitions.push(o);
   if(etat==='actif')d[o.type].push(o);
   if(etat!=='reserve')continue;
   if(tenues.includes(o.type))d.reserveTenues[o.type].push(o);
   else if(o.type==='armes')d.reserveArmes.push(o);
   else if(o.type==='familier')d.reserveFamiliers.push(o);
   else{
    if(o.type==='autres')o.categorie='accessoires';
    if(o.type==='vehicule')o.categorie='vehicules';
    d.coffre.push(o);
   }
  }
  return d;
 }
 function bilan(p){
  const n=p.niveau??0,g=p.classe==='guetteur'&&n>=5,rang=Math.floor(n/10),debut=g?4:n;
  const lignes=[],equipement=[0,0,0],total=[0,0,0];
  const ajouter=(libelle,valeurs)=>{
   lignes.push({libelle,valeurs:valeurs.slice()});
   for(let i=0;i<3;i++)total[i]+=valeurs[i];
  };
  ajouter(p.race.nom,p.race.base);
  if(debut)ajouter('Sans classe · niv. 1'+(debut>1?'–'+debut:''),[5*(debut-Math.floor(debut/10)),5*debut,5*debut]);
  if(g)ajouter('Guetteur · niv. 5'+(n>5?'–'+n:''),[10*(n-4-rang),45*(n-4),5*(n-4)]);
  if(rang)ajouter('Sceau de vitalité',[50*rang*(rang+1),0,0]);
  let utilises=0;
  for(const o of p.lots){
   if(o.etat!=='actif')continue;
   const q=o.quantite||1;
   if(o.type==='armes')utilises+=q*(o.places||1);
   if(o.id==='aventurier')ajouter('Sceau hors rôle',o.horsRole);
   else if(activation(o)==='base')for(let i=0;i<3;i++)equipement[i]+=(o.bonus?.[i]||0)*q;
  }
  function role(cle,libelle){
   if(p.smilodon[cle])ajouter('Smilodon · '+libelle,Array(3).fill(p.smilodon[cle]));
  }
  role('validation','départ');
  if(g)role('classe','classe');
  if(n>=10)role('niveau10','niv. 10');
  ajouter('Équipement porté',equipement);
  const solde=p.fortune.ecritures.reduce((s,e)=>s+(e.sens==='gain'?e.montant:-e.montant),p.fortune.initial);
  const contextes=p.lots.filter(o=>o.etat==='actif'&&activation(o)!=='base').map(o=>({nom:o.nom,activation:activation(o),valeurs:(o.bonus||[0,0,0]).map(x=>x*(o.quantite||1))}));
  return {total,lignes,utilises,solde,contextes};
 }
 function bbcode(projet){
  const p=valider(projet);
  const lisible=s=>s.replace(/[\r\n\t]+/g,' ').replace(/\[/g,'［').replace(/\]/g,'］').replace(/</g,'‹').replace(/>/g,'›');
  function libelle(o){
   const q=o.quantite;
   let t=(q>1?q+' ':'')+lisible(q>1&&o.pluriel?o.pluriel:o.nom);
   if(o.type==='armes'&&o.places===2)t+='²';
   if(o.type==='vehicule')t+=' [Véhicule]';
   if(o.type==='familier')t+=' ('+partenaires[o.partenaire||'familier']+')';
   if(o.type==='autres'&&o.sousType&&o.sousType!=='accessoire')t+=' ('+objets[o.sousType]+(o.ecole?' · '+lisible(o.ecole):'')+(o.maximum?' · '+o.usages+'/'+o.maximum:'')+')';
   if(o.source)t+=' - [url='+o.source.replace(/\[/g,'%5B').replace(/\]/g,'%5D').replace(/'/g,'%27')+']Obtention[/url]';
   return t;
  }
  const groupes=[['Casque','casque'],['Armure','armure'],['Bottes','bottes'],['Armes','armes'],['Partenaire','familier'],['Autres','autres','vehicule']];
  const lignes=['[b][u]Équipements :[/u][/b]','[list][*][u]Niveau :[/u] '+(p.niveau??'À confirmer')];
  for(const [nom,...types] of groupes){
   const liste=types.flatMap(type=>p.lots.filter(o=>o.etat==='actif'&&o.type===type));
   let ligne='[*][u]'+nom+' :[/u] '+(liste.map(libelle).join(', ')||'/');
   if(nom==='Armes')ligne+=' - ('+bilan(p).utilises+'/'+p.capaciteArmes+')';
   lignes.push(ligne);
  }
  return lignes.concat('[/list]').join('\n');
 }
 return Object.freeze({initial,valider,inventaire,bilan,bbcode,capaciteArtefacts,activation,champsProfil});
})();
const publication=modele.valider(donnees);
window.INVENTAIRE=modele.inventaire(publication);
document.getElementById("f-public").textContent=JSON.stringify(publication.fortune);
window.ARMEMENT = (() => {
'use strict';
const d=window.INVENTAIRE;
const entier=(val,defaut)=>Number.isSafeInteger(Number(val))&&Number(val)>0?Number(val):defaut;
const capacite=entier(d.capaciteArmes,3);
const romain=i=>['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][i]||String(i);
const familles={ceste:'Ceste',dague:'Dague',epee:'Épée',hache:'Hache',arc:'Arc',arbalete:'Arbalète',lance:'Lance',masse:'Masse',baton:'Bâton',fleau:'Fléau',bouclier:'Bouclier',armes:'Autre'};
const art=o=>{
if(o.art&&/^[a-z0-9-]+$/.test(o.art)&&document.getElementById('art-'+o.art))return o.art;
const mot=String(o.famille||o.nature||o.icone||o.nom||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
return Object.keys(familles).find(c=>new RegExp('(^|[^a-z])'+c+'s?([^a-z]|$)').test(mot))||'armes';
};
let utilises=0;
const armes=(d.armes||[]).filter(o=>o&&String(o.nom||'').trim()).map((o,indexArme)=>{
const quantite=entier(o.quantite,1), places=Number(o.places)===2?2:1;
const debut=utilises+1;
utilises+=places*quantite;
return {...o,art:art(o),quantite,places,debut,fin:utilises,indexArme,type:'armes'};
});
const libres=Array.from({length:Math.max(0,capacite-utilises)},(_,i)=>({
nom:'',debut:utilises+i+1,fin:utilises+i+1,places:1,quantite:1,type:'armes'
}));
const fiches=armes.concat(libres);
const plage=o=>romain(o.debut)+(o.fin>o.debut?' – '+romain(o.fin):'');
const designation=o=>(o.quantite>1?'Armes ':'Arme ')+plage(o);
const emplacement=o=>o.fin===o.debut?'Emplacement '+o.debut:'Emplacements '+o.debut+' à '+o.fin;
const depassement=utilises>capacite;
const avertissement=depassement?'Capacité dépassée de '+(utilises-capacite)+' place'+(utilises-capacite>1?'s':''):'';
const exposant='<sup class="cout-arme" role="img" aria-label="Deux emplacements par arme"><span aria-hidden="true">²</span><svg aria-hidden="true" viewBox="0 0 42 46"><use href="#deux-places"/></svg></sup>';
const nom=(texteEchappe,o)=>o.type==='armes'&&o.places===2?texteEchappe+'\u2060'+exposant:texteEchappe;
return {capacite,utilises,familles,art,armes,libres,fiches,depassement,avertissement,romain,plage,designation,emplacement,nom};
})();
;
'use strict';
window.PROGRESSION=(()=>{
const d=window.INVENTAIRE;
const noms=['Vitalité','Vitesse','Dégâts'];
const valeurs=t=>noms.map((_,i)=>Number(t?.[i])||0);
const somme=lignes=>noms.map((_,i)=>lignes.reduce((n,l)=>n+l.valeurs[i],0));
const trois=n=>[n,n,n];
const bornes=n=>Math.min(50,Math.max(0,Math.trunc(Number(n)||0)));
const types=['casque','armure','bottes','armes','familier','autres','vehicule'];
const sceau=d.autres?.find(o=>o.id==='aventurier'&&o.nom);
const objets=types.flatMap(t=>(t==='armes'?window.ARMEMENT.armes:d[t]||[]))
.filter(o=>o&&o.nom&&o!==sceau&&!o.condition&&o.type!=='vehicule'
 &&(!o.activation||o.activation==='base')&&!['compagnon','familier-compagnon'].includes(o.partenaire))
.map(o=>({nom:o.nom,valeurs:valeurs(o.bonus).map(n=>n*Math.max(1,Math.trunc(Number(o.quantite))||1))}));
const equipement=somme(objets);
function calcul(niveau=d.niveau,classe=d.classe){
const n=bornes(niveau);
const guetteur=n>=5&&String(classe).trim().toLowerCase()==='guetteur';
const lignes=[];
function ajouter(id,libelle,v){lignes.push({id,libelle,valeurs:valeurs(v)})}
ajouter('race',d.race.nom,d.race.base);
const debut=guetteur?4:n;
const rang=Math.floor(n/10),sans=Math.floor(debut/10);
if(debut)ajouter('debut','Niveau'+(debut>1?'x 1–'+debut:' 1'),[5*(debut-sans),5*debut,5*debut]);
if(guetteur){
const acquis=n-4;
ajouter('classe','Niveau'+(n>5?'x 5–'+n:' 5'),[10*(acquis-rang),45*acquis,5*acquis]);
}
if(rang)ajouter('vitalite','Sceau de vitalité',[100*rang*(rang+1)/2,0,0]);
if(sceau)ajouter('sceau','Sceau hors rôle',sceau.horsRole);
const role=(id,libelle)=>{if(d.smilodon?.[id])ajouter('sm-'+id,'Smilodon · '+libelle,trois(d.smilodon[id]))};
role('validation','départ');
if(guetteur)role('classe','classe');
if(n>=10)role('niveau10','niv. 10');
ajouter('equipement','Équipement porté',equipement);
const partRole=somme(lignes.filter(l=>l.id.startsWith('sm-')));
return {niveau:niveau==null?null:n,guetteur,lignes,total:somme(lignes),partRole};
}
const fiche=calcul();
if(sceau){
sceau.bonus=valeurs(sceau.horsRole).map((b,i)=>b+fiche.partRole[i]);
sceau.precision='La part du Smilodon incluse dans ce sceau est de +'+fiche.partRole[0]+' par caractéristique. Chaque palier est acquis une fois, à la validation, à l’obtention de la classe puis au niveau 10.';
}
d.niveau=fiche.niveau;
d.caracteristiques=fiche.total.slice();
const libelleNiveau=d.niveau==null?'Niveau à confirmer':'Niveau '+d.niveau;
return {calcul,fiche,noms,libelleNiveau};
})();
window.PROGRESSION.interface=({ico,ton,escape:esc})=>{
 const d=window.INVENTAIRE,p=document.getElementById('p-niveaux'),q=sel=>p.querySelector(sel);
 const livre=d.experience||{initial:0,ecritures:[]};
 const nombre=new Intl.NumberFormat('fr-FR');
 const calendrier=new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 const date=s=>s?calendrier.format(new Date(s+'T00:00:00Z')):'Sans date';
 const format=n=>nombre.format(n).replace('-','−');
 const xp=n=>format(n)+' <small>XP</small>';
 const etoile=ico('etoile');
 const collier='<svg aria-hidden="true" class="p-collier" viewBox="0 0 80 80"><use href="#g-collier"/></svg>';
 const net=o=>o.sens==='gain'?o.montant:-o.montant;
 const titre=o=>o.motif||(o.sens==='gain'?'Gain d’expérience':'Perte d’expérience');
 const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/\s+/g,' ').trim();
 const parPage=6;
 let index=null,filtre='tout',numero=0,terme='',recherche=false;
 function monter(){
  const lignes=livre.ecritures.map((o,i)=>({...o,i,date:o.date||''})).sort((a,b)=>b.date.localeCompare(a.date)||b.i-a.i);
  const solde=lignes.reduce((n,o)=>n+net(o),livre.initial);
  const filtres=[['tout','Tout'],['gain','Gains'],['perte','Pertes']];
  index=lignes.map(o=>({...o,jour:date(o.date),mots:normal([titre(o),o.date,o.date.split('-').reverse().join('/'),date(o.date),o.sens,o.montant,format(o.montant),o.source].join(' '))}));
  p.innerHTML=`<section class="e-papier p-fond">
   <button type="button" data-p-fermer title="Fermer (Échap)" aria-label="Fermer la progression">${ico('fermer')}</button>
   <div class="p-enseigne">${etoile}${esc(d.race.nom)} · Smilodon${etoile}</div>
   <h2 id="p-titre"><i>P</i>rogression</h2>
   <div class="p-choix">
    <div class="p-niv" role="group" aria-label="${window.PROGRESSION.libelleNiveau}" title="${window.PROGRESSION.libelleNiveau}"><span>Niveau</span><strong>${d.niveau==null?'?':format(d.niveau)}</strong></div>
    ${index.length?`<div class="p-filtres" role="group" aria-label="Filtrer l’expérience">${filtres.map(([k,t])=>`<button data-xp-filtre="${k}" type="button">${t}</button>`).join('')}</div>`:'<div class="p-lib">Journal d’expérience</div>'}
    ${index.length>parPage?`<button type="button" aria-label="Rechercher une écriture" title="Rechercher" id="p-loupe" aria-controls="p-recherche" aria-expanded="false">${ico('loupe')}</button>`:''}
   </div>
   <div id="p-recherche" hidden><input type="search" autocomplete="off" maxlength="180" aria-label="Rechercher dans le journal d’expérience" placeholder="Motif, date, XP…"></div>
   <div id="p-journal"></div>
   ${index.length||livre.initial?`<div class="p-solde"><div>Expérience totale${livre.initial&&index.length?`<small>Départ · ${format(livre.initial)} XP</small>`:''}</div><b>${xp(solde)}</b></div>`:''}
   <footer class="p-pages" hidden><button type="button" data-xp-page="-1" aria-label="Page précédente">${ico('retour')}</button><span aria-live="polite"></span><button type="button" data-xp-page="1" aria-label="Page suivante">${ico('retour')}</button></footer>
  </section>`;
 }
 function ligne(o){
  const nom=esc(titre(o)),gain=o.sens==='gain';
  const lien=o.source&&/^https?:\/\//i.test(o.source)?`<a href="${esc(o.source)}" target="_blank" rel="noopener noreferrer" title="Ouvrir le RP" aria-label="Ouvrir le RP · ${nom}">${nom} ${ico('lien')}</a>`:nom;
  const jour=o.date?`<time class="p-jour" datetime="${o.date}">${o.jour}</time>`:`<small class="p-jour">${o.jour}</small>`;
  return `<li class="p-ligne">${jour}<span>${lien}</span><b class="p-${gain?'gain':'perte'}">${gain?'+':'−'}${xp(o.montant)}</b></li>`;
 }
 function afficher(){
  const mots=normal(terme).split(' ');
  const liste=index.filter(o=>(filtre==='tout'||o.sens===filtre)&&(!terme||mots.every(m=>o.mots.includes(m))));
  const pages=Math.ceil(liste.length/parPage);
  numero=Math.max(0,Math.min(pages-1,numero));
  const debut=numero*parPage;
  for(const b of p.querySelectorAll('[data-xp-filtre]'))b.setAttribute('aria-pressed',String(filtre===b.dataset.xpFiltre));
  q('#p-journal').innerHTML=liste.length?
   `<div class="p-colonnes" aria-hidden="true"><span>Date</span><span>Motif</span><span>Expérience</span></div>
    <ul class="p-list" aria-label="Journal d’expérience">${liste.slice(debut,debut+parPage).map(ligne).join('')}</ul>`:
   `<div class="p-vide">${collier}<p>${!index.length?'Aucun gain ni perte d’expérience.':terme?'Aucune écriture trouvée.':filtre==='gain'?'Aucun gain enregistré.':'Aucune perte enregistrée.'}</p>
   ${index.length?'<button type="button" data-xp-retour>Tout afficher</button>':''}</div>`;
  q('.p-pages').hidden=pages<2;
  q('.p-pages span').textContent=pages?format(numero+1)+' / '+format(pages):'';
  q('[data-xp-page="-1"]').disabled=numero===0;
  q('[data-xp-page="1"]').disabled=numero+1>=pages;
 }
 function chercher(ouverte){
  recherche=ouverte;
  const champ=q('#p-recherche input');
  q('#p-recherche').hidden=!ouverte;
  q('#p-loupe')?.setAttribute('aria-expanded',String(ouverte));
  if(ouverte)champ.focus();
  else champ.value=terme='';
 }
 function reinitialiser(){
  filtre='tout';numero=0;chercher(false);afficher();p.scrollTop=0;
 }
 document.addEventListener('click',e=>{
  if(!e.target.closest('[data-progression]')||p.open)return;
  if(!index)monter();
  reinitialiser();p.showModal();p.scrollTop=0;ton([294,392,587],.018);
 });
 p.addEventListener('input',e=>{
  if(e.target.matches('#p-recherche input')){terme=e.target.value;numero=0;afficher()}
 });
 p.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&recherche){
   e.preventDefault();e.stopPropagation();chercher(false);numero=0;afficher();q('#p-loupe').focus();
  }
 });
 p.addEventListener('click',e=>{
  if(e.target===p){
   const b=p.getBoundingClientRect();
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)p.close();
   return;
  }
  const b=e.target.closest('button');
  if(!b)return;
  if('pFermer'in b.dataset){p.close();return}
  if(b.dataset.xpFiltre){filtre=b.dataset.xpFiltre;numero=0;afficher()}
  else if(b.dataset.xpPage){numero+=Number(b.dataset.xpPage);afficher();p.scrollTop=0}
  else if(b.id==='p-loupe'){chercher(!recherche);if(!recherche){numero=0;afficher()}}
  else if('xpRetour'in b.dataset){reinitialiser();q('[data-xp-filtre=tout]').focus({preventScroll:true})}
  ton([330,494],.014);
 });
};
;
window.creerNuit=function(){
'use strict';
const {PI,sin,cos,sqrt,floor,abs,max,min}=Math;
const borne=v=>max(0,min(1,v));
let seed=33974;
const hasard=()=> (seed=seed*16807%2147483647)/2147483647;
const mat=Float32Array.from({length:65536},()=>hasard()*2-1);
function bruit(x,y){
let a=floor(x),b=floor(y);
x-=a;y-=b;
x*=x*(3-2*x);y*=y*(3-2*y);
const k=(b&255)*256, l=(b+1&255)*256;
a&=255;b=a+1&255;
return (mat[k+a]*(1-x)+mat[k+b]*x)*(1-y)+(mat[l+a]*(1-x)+mat[l+b]*x)*y;
}
function couche(w,h){
const c=document.createElement('canvas');
c.width=w;c.height=h;
return c.getContext('2d');
}
function pixels(ctx,teinte){
const {width:w,height:h}=ctx.canvas;
const image=ctx.createImageData(w,h),p=image.data;
for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4)teinte(p,k,x,y);
ctx.putImageData(image,0,0);
}
function aura(r,tons){
const z=couche(2*r,2*r),g=z.createRadialGradient(r,r,0,r,r,r);
for(const [f,v] of tons)g.addColorStop(f,v);
z.fillStyle=g;z.fillRect(0,0,r*2,r*2);
return z.canvas;
}
function poser(c,img,x,y,a=1){
c.globalAlpha=borne(a);
c.drawImage(img,x-img.width/2,y-img.height/2);
}
const fond=couche(789,457);
pixels(fond,(p,i,x,y)=>{
const t=borne((y-195)/225),w=x+.26*y, h=y-.31*x;
const v=bruit(w/122,h/91)*6+bruit(x/37,y/56)*3.2+bruit(w/6,h/30)*1.6+
bruit(w/1.6,h/12)*1.7+(hasard()-.5)*5;
const azur=borne(1.2-y/232),l=bruit(w/2,h/19)*1.6+bruit(w/12,h/54)*2;
p[i]=34+33*t+v+l+azur*4;p[i+1]=39+28*t+v+l+azur*7;p[i+2]=77+30*t+v*1.35+l+azur*12;p[i+3]=255;
});
const astres=Array.from({length:109},(_,j)=>({
x:204+hasard()*580,y:16+hasard()*345,r:.27+hasard()**4*.99,
teinte:j%7===0?'#ffe9b7':'#dadfff',phase:hasard()*6.28,fort:j%13===0
}));
const irise=aura(9,[[0,'#fff9e6ef'],[.11,'#cccdffaf'],[.37,'#a8c8ff41'],[1,'#93b7ff00']]);
const air=aura(235,[[0,'#c7c9fecc'],[.46,'#9baff793'],[.6,'#7c98e747'],[.81,'#7c9cfa14'],[1,'#8eafff00']]);
const couronne=aura(154,[[0,'#fff9f400'],[.7,'#fff7fd00'],[.753,'#fff5ff8b'],[.77,'#ffe9fa4b'],[.88,'#eff0ff0c'],[1,'#ffffff00']]);
const globe=couche(248,248);
pixels(globe,(p,i,x,y)=>{
const a=(x-123.5)/118,b=(y-123.5)/116,r=a*a+b*b;
if(r>1.015)return;
const c=sqrt(max(0,1-r));
const lm=borne(.62*a-.17*b+.77*c);
const u=(x+15*bruit(x/42,y/26)+.29*y)/(1+.24*c);
const v=(y+10*bruit(y/31,x/33)-.36*x)/(1+.18*c);
const brosse=bruit(u/3,v/8)+bruit(u/.93,v/3)*.51;
const mer=bruit(u/24,v/21)+.52*bruit(u/11,v/9)+.25*brosse;
const ombre=borne(.9-mer*2)*.35+borne(.08-mer*4)*.43+borne(-1.6-mer*3)*.22;
const patine=bruit(x/10,y/6)*3+brosse*6+bruit(u/.6,v/4)*4+6*(hasard()-.5);
const bord=borne((1-c)*4-2.85);
const l=.8*sqrt(lm)+.2*borne(.39+.75*a);
const marques=bruit(u/4,v/5)*.56+bruit(u/12,v/17)*.68+bruit(u*1.2,v/4)*.25;
const f=patine-ombre*(25+19*lm)+bord*26+floor(marques*3)*3;
p[i]=130+l*135+f;p[i+1]=121+l*137+f;p[i+2]=168+l*99+f*.79;
p[i+3]=255*borne(66*(1.008-r));
});
const source=document.getElementById('ville');
let texture=false;
function patiner(){
if(texture||!source.naturalWidth)return;
texture=true;
const reflet=couche(248,248);
pixels(reflet,(p,i,x,y)=>{
const u=x+335,v=y+53;
const trame=bruit(x/8,y/11)*2.4;
const d1=borne((u-405)/14)*borne((.31*(u-408)+126-v+trame)/21);
const d2=borne((v-143-.298*(u-340)+trame)/18)*
borne((210+.015*(u-368)-v+trame)/14);
const bord=borne((115-Math.hypot(x-124,y-124))/5);
p[i+3]=bord*max(d1,d2)*224;
});
reflet.globalCompositeOperation='source-in';
reflet.drawImage(source,-335,-53);
globe.save();globe.globalCompositeOperation='source-atop';
globe.drawImage(reflet.canvas,0,0);globe.restore();
reflet.canvas.width=0;
}
seed=2318;
function banc(cx,cy,w,r,pente,opacite,vent,periode,fin=false){
const h=2*Math.ceil(2.8*r+.54*w*abs(pente)+2),z=couche(w,h);
const sx=hasard()*500,sy=hasard()*310,phase=hasard()*PI*2;
const ec=fin?.57:.59+min(1,r/25)*.46, inv=1/ec;
const relief=new Float32Array(w*h),bord=new Float32Array(w*h);
const largeur=fin?.24:.42;
for(let x=0;x<w;x++){
const u=2*x/w-1;
const deviation=.35*sin(u*3.1+phase)+.27*sin(u*6.4+sx)+.33*bruit(sx+x/(52*ec),sy);
const v0=h*.5+(x-w*.5)*pente*(1-u*u*.28)+r*deviation;
const criniere=.78+.24*bruit(sy+x/(31*ec),sx)+.19*bruit(sy+x/(13*ec),sx);
const ep=(1-u*u)*criniere;
for(let y=max(0,floor(v0-r*2.35));y<min(h,v0+r*2.35);y++){
const v=y-v0,a=sx+(x+v*.45)*inv,b=sy+(v*.48+y*.52)*inv;
const pli=bruit(a/16,b/4)*.7+bruit(a/7,b/3)*.33;
const grain=bruit(a/10,b/1.36)*.62+bruit(a/4,b/.92)*.38;
const masse=bruit(a/32,b/14)*.67+bruit(a/12,b/7)*.33;
const haut=bruit((a+pli*2)/13,b/9)*.3+bruit(a/6,b/5)*.22;
const d=v/r+masse*.33+pli*.13+grain*.059;
const t=ep*1.48-.5-abs(d)*(.87+borne(d)*.24)+masse*largeur+
(pli*.28+grain*.16)*(fin?1.2:.81)+haut*borne(-d*1.6);
const j=y*w+x;
relief[j]=t;
bord[j]=borne(.51-.52*d+masse*.32+pli*.20+grain*.13);
}
}
const bordure=couche(w,h),ext=bordure.createImageData(w,h),E=ext.data;
const nx=Math.ceil(w/8),ny=Math.ceil(h/8),brume=new Float32Array(nx*ny);
pixels(z,(p,i,x,y)=>{
const j=i>>2, t=relief[j];
if(t===0||t<-.35)return;
const a=borne((t+.33)*2.8)*.21+borne((t+.015)*8)*.79;
const doux=borne(min(x,w-1-x)/(w*.12))*borne(min(y,h-1-y)/4);
const m=borne(bord[j]+.05*bruit((x+sx)/11,y/2));
const brosse=bruit((sx+x)/12,(sy+y)/2)*7+bruit(x/3,y/1.37)*4+(hasard()-.5)*4;
const encre=.54*m+.46*floor(m*5)/5;
const v=borne(1.05-abs(t)*2.7),d=borne(m*1.85-.44);
const lisere=borne((t-(relief[j-2*w+1]||0))*2.7)*v*d;
const arrete=v*(.13+.34*d)+lisere*.52;
const alpha=a*doux*opacite;
p[i]=47+68*encre+brosse+arrete*38;
p[i+1]=40+39*encre+brosse*.7+arrete*34;
p[i+2]=82+67*encre+brosse+arrete*48;
p[i+3]=255*alpha;
E[i]=210+45*m;E[i+1]=157+76*m;E[i+2]=243+12*m;
E[i+3]=255*alpha*borne(.05+.13*m+arrete*.87);
brume[(y>>3)*nx+(x>>3)]+=alpha/64;
});
bordure.putImageData(ext,0,0);
return {img:z.canvas,argent:bordure.canvas,brume,nx,ny,w,h,cx,cy,phase,vent,periode,fin};
}
const bancs=[];
function courant(cx,cy,w,r,pente,q,v,P){
bancs.push(banc(cx,cy,w,r,pente,q,v,P));
bancs.push(banc(cx-w*.1,cy-r*.78,Math.round(w*.94),r*.57,pente*.84,q*.57,v*1.127,P,true));
}
courant(319,65,215,16,.255,.77,7.8,1371);
courant(674,70,308,11,-.06,.38,6.6,1371);
courant(1001,49,234,25,-.032,.57,7.12,1371);
courant(1262,84,310,13,.1,.64,7.4,1371);
courant(692,172,349,23,-.187,.77,4.1,1309);
courant(995,112,276,19,-.045,.54,4.6,1309);
courant(1233,166,320,20,-.16,.63,4.2,1309);
courant(427,158,358,16,.262,.91,9.3,1367);
bancs.push(banc(533,183,216,9,.16,.66,9.9,1367));
courant(893,207,333,17,-.114,.82,9.6,1367);
courant(1130,176,292,19,-.146,.78,9.4,1367);
courant(1404,117,302,12,.132,.69,9.7,1367);
courant(325,269,404,21,.154,.88,13.2,1489);
courant(536,253,228,12,.145,.69,13.6,1489);
bancs.push(banc(414,293,319,11,.039,.41,14.4,1489));
courant(866,301,318,18,-.114,.71,14.3,1489);
courant(1192,257,392,17,.162,.91,13.8,1489);
courant(1456,285,214,11,.09,.63,14,1489);
const {ouverture,horizon,ajours}=window.fenetrePeinte;
const derriere=new Path2D();
derriere.rect(115,-10,822,615);derriere.addPath(new Path2D(horizon));
const vitrage=new Path2D(ouverture+ajours);
function eclairage(n,x,y){
let f=0;
for(let j=0;j<n.ny;j++){
const dy=y+j*8+4;
if(abs(dy)>122)continue;
for(let i=0;i<n.nx;i++){
const a=n.brume[j*n.nx+i];
if(!a)continue;
const dx=x+i*8+4;
f+=a*borne((14900-dx*dx-dy*dy)/2600);
}
}
return f*.0015;
}
function oiseaux(ctx,t){
const cycle=t%173;
const depart=cycle<99?10.3:107.7;
const tau=cycle-depart;
if(tau<0||tau>10.9)return;
for(let i=0;i<2;i++){
const u=tau-i*.69;
if(u<0||u>10)continue;
const virage=u*.704+.26*i,retour=depart>100;
const x=735-64*u+5*sin(virage)+i*4.4*cos(virage);
const y=331-144*sin(.11+u*.36)-u*3.1+i*(10+7*sin(u*.79))+(retour?-58:0);
const fond=borne((775-x)/50)*borne((x-167)/48);
const temps=u*(i?23.6:21.5)+i+.39*sin(virage);
const appui=borne((.23+cos(3.43*u+i*.93))*1.82);
const corps=sin(temps)*.44*appui;
const envergure=(i?.71:1)*(.87+.16*sin(.46*u));
ctx.save();ctx.translate(x,y+corps);
ctx.rotate(.58*cos(.36*u+.11)+.16*sin(virage)-.12);
ctx.scale(envergure,envergure);
ctx.globalAlpha=fond*(i?.69:.85);
ctx.fillStyle=i?'#373254':'#241e3d';
const roulis=.64*sin(virage)+.12*sin(.86*u+i);
for(const flanc of [-1,1]){
const pli=1.7+appui*(sin(temps)*3.95+1.6)+flanc*roulis*1.6;
const plume=2.2+appui*(sin(temps-.96)*5.35+.3);
const a=flanc*(6.4-abs(pli)*.23),b=flanc*(10.3-abs(plume)*.23);
ctx.beginPath();
ctx.moveTo(-.7,0);ctx.quadraticCurveTo(a*.57,-pli-1,a,-pli);
ctx.quadraticCurveTo(a+.54*flanc,-pli,b,-plume);
ctx.quadraticCurveTo(a,-pli+1.97,a*.67,-pli+1.8);
ctx.lineTo(flanc*.7,1.04);ctx.fill();
}
ctx.beginPath();
ctx.moveTo(-2.77,-.32);ctx.quadraticCurveTo(-.72,-2.16,1.16,-.51);
ctx.lineTo(3.7,-.32);ctx.lineTo(1.7,.32);ctx.lineTo(3.64,1.7);
ctx.quadraticCurveTo(-.7,1.62,-2.77,-.32);ctx.fill();
ctx.restore();
}
}
const meteo=window.atmosphereStellarae;
const nappes=meteo.nappes(banc);
function ciel(ctx,t,villeX,villeY,baie=null,tissage=null){
patiner();
const mx=459+14*sin(t*.022),my=177-11*sin(t*.029);
const passages=[];
let voile=0;
const vent=1.8*sin(t*.34)+2.4*sin(t*.18);
for(const n of bancs){
const cap=n.cx+182+n.vent*t+vent*n.vent*.094;
const x=cap%n.periode-182+villeX*n.vent*.017;
if(x+n.w*.5<(baie?-16:124)||x-n.w*.5>905)continue;
const y=n.cy+2.6*sin(t*.19+n.phase)+1.4*sin(t*.37+n.cx)+villeY*n.vent*.017;
const a=n.fin?.65+.35*sin(t*.23+n.phase):.964+.036*cos(t*.18+n.phase);
const dx=x-mx,dy=y-my;
const reflet=borne(1-(dx*dx*.56+dy*dy)/59000);
passages.push({n,x,y,a,reflet});
if(abs(dy)<n.h*.5+124&&abs(dx)<n.w*.5+124)voile+=a*eclairage(n,dx-n.w*.5,dy-n.h*.5);
}
const flux=Math.exp(-voile*4.8);
ctx.save();
if(baie){
ctx.clip(baie);
ctx.translate(1242,190);ctx.scale(.89,.89);ctx.translate(-459,-177);
ctx.drawImage(fond.canvas,-30,-57,951,551);
}else{
ctx.clip(vitrage);
ctx.translate(villeX,villeY);ctx.clip(derriere,'evenodd');
ctx.translate(-villeX*.68,-villeY*.68);
ctx.drawImage(fond.canvas,124,-9);
}
for(const a of astres){
const vif=.44+.24*sin(t*.94+a.phase)+.11*sin(t*2.35+a.x);
if(a.fort)poser(ctx,irise,a.x,a.y,vif*.94);
ctx.fillStyle=a.teinte;ctx.globalAlpha=vif*(a.fort?1:.9);
ctx.beginPath();ctx.arc(a.x,a.y,a.r,0,PI*2);ctx.fill();
}
const filante=meteo.etoile(t);
const k=filante?.type,vol=filante?.age;
if(vol>=0&&vol<1.38){
const x=[696,480,376,743][k]-[143,156,111,146][k]*vol;
const y=[65,57,124,111][k]+[67,81,62,47][k]*vol;
ctx.globalAlpha=sin(PI*vol/1.38)**2*.81;
const longe=42+36*sin(vol/1.38*PI);
const courbe=longe*[67/143,81/156,62/111,47/146][k];
const g=ctx.createLinearGradient(x,y,x+longe,y-courbe);
g.addColorStop(0,'#fffae9');g.addColorStop(1,'#dbddff00');
ctx.strokeStyle=g;ctx.lineWidth=1.15;ctx.beginPath();
ctx.moveTo(x,y);ctx.lineTo(x+longe,y-courbe);ctx.stroke();
poser(ctx,irise,x,y,ctx.globalAlpha);
}
poser(ctx,air,mx,my,.64+.36*flux);
poser(ctx,globe.canvas,mx,my);
poser(ctx,couronne,mx,my,.42+.41*flux);
const voiles=tissage&&!baie?[]:null;
for(const {n,x,y,a,reflet} of passages){
if(voiles&&n.fin&&n.vent>=13){voiles.push({n,x,y,a,reflet});continue}
poser(ctx,n.img,x,y,a);
if(reflet>.01)poser(ctx,n.argent,x,y,a*reflet*.77);
}
if(voiles){
 tissage.projeter(ctx,t,flux,villeX,villeY);
 for(const {n,x,y,a,reflet} of voiles){
  poser(ctx,n.img,x,y,a);
  if(reflet>.01)poser(ctx,n.argent,x,y,a*reflet*.77);
 }
}
const lumiere=nappes(ctx,t,mx,my);
const paire=meteo.couple(t);
if(paire)oiseaux(ctx,(paire.type?107.7:10.3)+paire.age);
meteo.rapace(ctx,t);
ctx.restore();
return flux*lumiere;
}
return ciel;
};
;
window.creerVeille = function () {
'use strict';
const lueur = document.createElement('canvas');
lueur.width = lueur.height = 64;
const b = lueur.getContext('2d');
const g = b.createRadialGradient(32,32,0,32,32,32);
g.addColorStop(0,'#ffec9c');
g.addColorStop(.14,'#ffb03fd9');
g.addColorStop(.46,'#ff80155e');
g.addColorStop(1,'#ff781000');
b.fillStyle = g;
b.fillRect(0,0,64,64);
const baies = [
[309,326.5,1.5,4,4], [322.5,244,1.1,4,17], [330,383,2.4,4,12],
[268,366,1.3,3,7], [316,419,1.6,4,1], [381,373,1.24,2.7,19],
[348,459,1.9,2.7,14], [356,459,1.7,2.4,3], [414,474,1.8,3,9],
[466,473,1.5,2.7,21], [490,506,1.9,4.7,6], [575,491,1.7,3.1,13],
[540,433,5,8,2,'M541 425 Q546 426 545 433 L545 440 L536 440 L536 431 Q536 427 541 425'],
[604,436,6.5,15,16,'M604 415 Q610 416 610 425 L610 453 L597 454 L597 426 Q597 420 604 415'],
[581,384,6,13,9,'M582 365 Q588 366 588 377 L588 399 L576 401 L576 374 Q576 369 582 365'],
[549,523,8,15,8,'M549 505 Q556 508 556 526 L549 527 L549 532 L542 533 L542 515 Q542 508 549 505']
].map(([x,y,a,h,d,trace],i)=>{
const forme=new Path2D(trace||('M'+(x-a)+' '+(y+h)+'l.3 -'+(h*1.72)+'q'+a+' -'+h+' '+a*1.85+' 0l-.2 '+(h*1.71)+'z'));
const w=Math.ceil(a+4), v=Math.ceil(h+7);
function peindre(teinte){
const pan=document.createElement('canvas');
pan.width=2*w; pan.height=2*v;
const j=pan.getContext('2d');
j.translate(w-x,v-y);
const grad=j.createLinearGradient(x,y-h,x,y+h);
grad.addColorStop(0,teinte+'88');
grad.addColorStop(.72,teinte+'ff');
grad.addColorStop(1,teinte+'af');
j.fillStyle=grad;
j.filter='blur(.65px)';
j.fill(forme);
return pan;
}
return {x,y,a,h,d,arc:!!trace,cycle:17+i*11%13,w,v,
nuit:peindre('#372744'),jour:peindre(trace?'#ffcd68':'#ffdf89')};
});
const doux = x=>{
x=Math.min(1,Math.max(0,x));
return x*x*(3-2*x);
};
const galerie = new Path2D(
'M716 362H726V383L718 382V383H715Z M729.6 360H738.6V384L729.6 383Z '+
'M750 357H761.8V386H758V382H755V385L750 384Z '+
'M776.2 354H790.3V388H787V385Q784 381 782 385V387H776Z');
const rampe = new Path2D(
'M503 451H520L521 461L526 467L535 462L542 469V479L509 484H503Z '+
'M546 478V469L553 462L559 465L561 463L563 465L566 461L565 459L567 456L566 449V434H614L609 451L615 452V468H609V467L594 470L592 461H590L588 471L563 476V474L559 475V476Z '+
'M619.4 456Q624 455 629 456L627 467H619.4Z');
const manteau = new Path2D(
'M-1.6 -13Q.3 -15 2 -12L2.4 -8L4.1 -3.4L1 -3.9L-.8 -3.2L-2.1 -4.1L-1.5 -8.7Z');
const capuche = new Path2D(
'M1.9 -12.4L.9 -16.3Q-.6 -18 -2 -16L-2.7 -14.5H-2L-1.8 -13.2L-2.5 -12Z');
const pan = new Path2D('M0 -13L2 -12L4.1 -3.4L1 -4.5L2 -4.4Z');
return function veille(c,t){
c.save();
const halo = (x,y,w,h,k)=>{
c.globalAlpha=k;
c.drawImage(lueur,x-w,y-h,w*2,h*2);
};
for(const {x,y,a,h,d,arc,cycle,w,v,nuit,jour} of baies){
const u=(t+d)%cycle;
const feu=doux(u/1.65)*doux((cycle*.64-u)/2.1);
c.globalAlpha=(1-feu)*(arc ? .46 : .54);
if(feu<1)c.drawImage(nuit,x-w,y-v);
if(feu<.001)continue;
halo(x,y+h*.32,a*3.2+5,h*2.15+3,feu*(arc ? .46 : .5));
c.globalAlpha=feu*(arc ? .3 : .86);
c.drawImage(jour,x-w,y-v);
}
function fanal(x,y,r,k){
if(k<.005)return;
y+=.38*Math.sin(t*7+x*.07);
halo(x,y,r*10,r*12,k*.62);
halo(x,y+r*2.7,r*3.8,r*1.5,k*.48);
halo(x,y,r*3.6,r*4,k);
c.globalAlpha=k;
c.fillStyle='#ffffdb';
c.beginPath();
c.ellipse(x,y,r*.77,r*1.22,.19,0,Math.PI*2);
c.fill();
}
function passage(u,bas=false){
const halte=bas ? 0 : doux((u-3.9)/.84)*doux((6.19-u)/.79);
const marche=u<3.6 ? u : u<4.2 ? 3.9-(4.2-u)**2/1.2 :
u<5.85 ? 3.9 : u<6.45 ? 3.9+(u-5.85)**2/1.2 : u-2.25;
const x=bas ? 488+8.3*u : 797-10*marche;
const y=bas ? 482.6-(x-510)*.164 : 384.35+(x-740)*.067;
const phase=bas ? u*8.3/(.77*13) : marche/1.3;
const poids=Math.cos(phase*Math.PI*4)*.23;
const balancement=Math.sin(phase*Math.PI*2);
c.save();
c.clip(bas ? rampe : galerie);
c.translate(x,y);
if(bas)c.transform(-.77,.126,0,.72+(x-510)*.00057,0,0);
else c.transform(1,.067,0,.96+(x-740)*.0028,0,0);
c.lineJoin=c.lineCap='round';
c.strokeStyle='#4b3442';
c.fillStyle='#422f41';
c.globalAlpha=.92;
for(let j=0;j<2;j++){
const p=(phase+j*.5)%1;
const pied=p<.5 ? 13*p-3.25 : 3.25-6.5*doux(2*p-1);
const leve=p<.5 ? 0 : -1.6*Math.sin((p*2-1)*Math.PI);
c.beginPath();
c.moveTo(0,-7.6+poids);
c.lineTo(pied*.51+leve*.82,-4+leve*.5);
c.lineTo(pied,leve-.5);
c.lineTo(pied-.9,leve-.42);
c.lineWidth=1.35;
c.stroke();
}
c.translate(0,poids-.33*halte);
c.save();
const pli=.085*balancement+.045*Math.sin(t*4.6)-.09*halte;
c.translate(0,-12);
c.transform(1,0,pli,1,0,0);
c.translate(0,12);
c.fill(manteau);
c.fillStyle='#79504c';
c.fill(pan);
c.restore();
c.save();
c.translate(-.57*halte,0);
c.fillStyle='#39283c';
c.fill(capuche);
c.fillStyle='#b17451';
c.beginPath();
c.moveTo(-2.2,-14.5);
c.lineTo(-1,-14.7);
c.lineTo(-1.6,-13.1);
c.fill();
c.restore();
const main=-5.4+.39*balancement, hauteur=-11.2-3.36*halte;
c.beginPath();
c.moveTo(-.9,-12);
c.lineTo(-2.8,-9.6-2.5*halte);
c.lineTo(main,hauteur);
c.lineWidth=1.46;
c.stroke();
const lampe=main+.63*balancement+.18*Math.sin(t*4.9);
c.beginPath();
c.moveTo(main,hauteur);
c.lineTo(lampe,hauteur+2);
c.lineWidth=.6;
c.stroke();
c.fillStyle='#693831';
c.fillRect(lampe-1.25,hauteur+1.55,2.5,3.54);
const eclat=bas ? doux((628-x)/9) : 1;
halo(lampe,hauteur+3,bas ? 19 : 10,bas ? 20 : 12,eclat*(bas ? .84 : .64));
halo(lampe,hauteur+3,bas ? 7 : 4,bas ? 8 : 5,eclat*.95);
c.globalAlpha=1;
c.fillStyle='#fff9ce';
c.fillRect(lampe-.76,hauteur+2.25,1.52,2.05);
halo(lampe,-.88,5.5,1.12,eclat*.66);
c.restore();
}
const meteo=window.atmosphereStellarae;
const ronde=meteo.ronde(t),releve=meteo.releve(t);
if(ronde)passage(ronde.age);
if(releve)passage(releve.age,true);
meteo.galerie(c,t);
const j=392-(meteo.fanal(t)?.age??21)*5.7;
if(j>277)fanal(j,427-(392-j)*.062,1.35,
doux((392-j)/8)*doux((j-277)/8)*doux((Math.abs(j-363)-1)/2));
c.restore();
};
};
;
window.yeuxChat=function(c,t,regard=0){
const a=t%47.83;
const doux=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
function cligner(debut,duree,retenue,reprise){
const u=a-debut;
return doux(u/duree)*doux((duree+retenue+reprise-u)/reprise);
}
const fermeture=Math.max(cligner(1.46,.37,.31,.66),cligner(9.03,.29,.26,.54),
.64*cligner(14.55,.18,.09,.28),cligner(24.4,.31,.44,.55),
cligner(33.1,.22,.11,.44),cligner(42.4,.39,.39,.67));
c.save();
c.lineCap='butt';c.setLineDash([]);
const lueur=.17+.16*Math.cos(.98*t)+regard*.46;
for(const [x,y,r] of [[406.5,213.5,6],[536.6,251.2,4.2]]){
const reflet=c.createRadialGradient(x,y,0,x,y,r);
reflet.addColorStop(0,'rgba(255,251,213,'+lueur+')');
reflet.addColorStop(1,'#c8f7ff00');
c.fillStyle=reflet;
c.fillRect(x-r,y-r,2*r,2*r);
}
function oeil(depart,fin,haut,bas,jonction,k){
const u=fermeture,v=u*u*(2-u);
const points=(ab,ratio)=>ab.map((q,i)=>q+(jonction[i]-q)*ratio);
const courbe=(ab,ratio)=>{
const p=new Path2D();
p.moveTo(...depart);
p.bezierCurveTo(...points(ab,ratio),...fin);
return p;
};
const recouvrir=(bord,origine,tons)=>{
const p=new Path2D(bord);
p.bezierCurveTo(origine[2],origine[3],origine[0],origine[1],...depart);
p.closePath();
const g=c.createLinearGradient(depart[0],depart[1],fin[0],fin[1]);
tons.forEach((v,i)=>g.addColorStop(i/(tons.length-1),v));
c.fillStyle=g;c.fill(p);
return p;
};
const trait=(p,w,teinte)=>{c.strokeStyle=teinte;c.lineWidth=w*k;c.stroke(p)};
const bordCilie=(largeur,teinte)=>{
const [a,b,d,e]=points(haut,u), w=largeur*k;
const p=new Path2D();
p.moveTo(...depart);
p.bezierCurveTo(a,b-w*.71,d,e-w*.65,...fin);
p.bezierCurveTo(d,e+w*.64,a,b+w*.71,...depart);
c.fillStyle=teinte;c.fill(p);
};
c.save();
c.globalAlpha*=doux(u*5.5);
const p=courbe(haut,u),q=courbe(bas,v);
recouvrir(q,bas,['#291214','#633930','#714339','#6b3b32','#331717']);
trait(q,2.1,'#351819ca');
bordCilie(8,'#14080c4a');
bordCilie(5.5,'#1005086e');
const paupiere=recouvrir(p,haut,['#100607','#361914','#49261f','#361616','#18090a']);
c.save();c.clip(paupiere);c.lineCap='round';
trait(courbe(haut,0),7,'#16060599');
trait(courbe(haut,.12*u),2,'#17080b5e');
for(let j=0;j<21;j++){
const trace=courbe(haut,u*(.17+(j*13%21)/29));
const f=(j*7%11);
c.setLineDash([0,2+f*3,3+(j*5%7),2+j*3,6,80]);
trait(trace,.45+j%6*.23,j%3?'#1a040635':'#b068473c');
}
c.restore();
bordCilie(4.4,'#18080ac0');
bordCilie(2.9,'#0e0606');
bordCilie(1.7,'#050204');
c.restore();
}
if(fermeture>.001){
oeil([382.5,208.3],[440,236.1],[400.4,194.7,432.8,203.6],
[399.2,227.2,422,238.7],[399,219.8,422,234],1);
oeil([510,253.4],[543,252],[514.6,236.8,540.6,231.7],
[517.3,263.3,537,267.8],[518,258,535,256.5],.91);
}
c.restore();
};
;
window.yeuxFauve=function(ctx,t,regard=0){
const doux=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
const seconde=t%71;
let p=0;
for(const [instant,duree] of [[3,1],[11.03,1.18],[20.6,.81],[32.5,1.12],[39.34,.88],[52.48,1.3],[65.1,.94]]){
const u=(seconde-instant)/duree;
p=Math.max(p,doux((u+.108)/.108)*doux((.233-u)/.189));
}
const guet=doux(regard);
const k=Math.max(p,.118*guet),f=Math.sin(k*.91)/.79;
ctx.save();
const opa=ctx.globalAlpha;
function touche(c,d,a=1){
ctx.globalAlpha=a*opa;
ctx.fillStyle=c;
ctx.fill(new Path2D(d));
}
const or=.37+.13*Math.sin(t*2.7)+.09*Math.sin(t*6.4);
const x=758+guet*4.4,y=140.4+guet*3.1;
touche('#fff8ae',`M${x-1.6} ${y}l2 -1.3 1.4 2 -2.35 .45Z`,or);
if(guet){
touche('#c3611396','M755 138L765 142L769 146Q759 144.3 755 141Z',guet);
touche('#361313',`M${x+.1} ${y-3.1}q1.6 2.4 -1 4.4q-.85 -2.6 1 -4.4Z`,guet*.9);
touche('#fffdd6',`M${x-2.6} ${y-.5}l1.5 -1.2 1.3 1.75 -1.6 .8Z`,guet);
}
if(k>.001){
const a=doux(k*3.57);
const peau=ctx.createLinearGradient(743,128,777,143);
for(const [u,c] of [[0,'#492925'],[.26,'#875145'],[.43,'#bd8673'],[.55,'#c38b75'],[.75,'#915346'],[1,'#482621']])peau.addColorStop(u,c);
const c1=132.3+10.8*f,c2=134.3+9.4*f;
touche(peau,`M740 130.4Q753 131 758 132.69Q775 138 777.6 149.8C772 ${c2+1.9} 751 ${c1+2} 741 131`,a);
touche('#693433',`M747 132.4Q753 132 759 134L753 ${133.6+4*f}Z`,a*.33);
touche('#ffe0b6',`M759 134L764 135.7 768 ${138+4.4*f} 765 ${137+5.9*f}Z`,a*.34);
touche('#442023',`M742 132C752 ${c1-.7} 771 ${c2-1} 778 150L777 150.7C770 ${c2+5.6} 750 ${c1+5} 742 132Z`,a*.61);
touche('#230e12',`M743 133Q${751+f} ${142.7-f*2.4} 776 149.4L778 152Q750 144 743 133Z`,a*.92);
touche('#14080d',`M733 127.9Q739 130.3 742 131.5C752 ${c1} 771 ${c2} 779.2 152C770 ${c2+4.25} 750 ${c1+4} 742 134Z`,a);
touche('#f2b490',`M750 ${131.9+6.6*f}L757 ${133.2+7.5*f}L764 ${135.1+7.8*f} 758 ${134.9+7.4*f}Z`,a*.61);
touche('#411d18','M831 165.5Q837 164.1 839.7 171.5L839 174Q833.8 170.8 831 165.5Z',doux(k*1.5));
touche('#1a080b',`M831.8 166Q838 ${164.9+5.4*f} 839.5 173.3L839 174.5Q837 ${167.5+5*f} 831.8 166Z`,a);
}
ctx.restore();
};
;
window.creerPresence=function(){
'use strict';
const {sin,cos,min,max,round,ceil}=Math;
const gestes=window.INVENTAIRE?.decor?.gestes!==false;
const sat=x=>min(1,max(0,x));
const doux=x=>(x=sat(x),x*x*(3-2*x));
const pas=(a,b,x)=>doux((x-a)/(b-a));
const bulle=(x,y,u,v,a,b)=>sat(1-((x-u)/a)**2-((y-v)/b)**2);
const bombe=(x,y,u,v,a,b)=>{const f=bulle(x,y,u,v,a,b);return f*(1.63-.63*f)};
function ligne(x,...p){
for(let i=2;i<p.length;i+=2)
if(x<p[i])return p[i-1]+sat((x-p[i-2])/(p[i]-p[i-2]))*(p[i+1]-p[i-1]);
return p[p.length-1];
}
function respire(t,chat){
const u=t*(chat?.284:.212)+.019*sin(t*.71)+.041*sin(.22*t)+.06*sin(.44*t+2)+(chat?.38:0);
const x=u-Math.floor(u);
return (x<.39?doux(x/.39):1-doux((x-.39)/.59))*(.91+.09*sin(.89*t+(chat?2:0)));
}
function geste(t,a,b,c,d){return pas(a,b,t)*pas(d,c,t)}
function sursaut(t,debut,duree){
const x=(t-debut)/duree;
return x<=0||x>=1?0:geste(x,0,.26,.31,.76)-.17*geste(x,.53,.74,.76,1);
}
function os(x,y,z,rx,ry,rz,dx=0,dy=0,dz=0){
const a=cos(rx),b=sin(rx),c=cos(ry),d=sin(ry),e=cos(rz),f=sin(rz);
const u=c*e-1,v=b*d*e-a*f,w=a*d*e+b*f,
i=c*f,j=b*d*f+a*e-1,k=a*d*f-b*e,l=-d,m=c*b,n=a*c-1;
return [u,v,w,dx-u*x-v*y-w*z,i,j,k,dy-i*x-j*y-k*z,l,m,n,dz-l*x-m*y-n*z];
}
function fauve(x,y){
if(gestes&&x>=173&&x<359&&y<605){
const poignet=pas(584,464,y)*pas(174,227,x)*pas(355,312,x);
return [ligne(y,448,166,550,22),0,0,0,0,0,0,0,poignet];
}
if(y>621||x<310||x>1075)return [0];
const racine=ligne(x,335,526,404,492,466,503,506,600,700,597,751,548,830,489,906,446,974,386,1071,350);
const main=pas(330,402,x)*pas(1071,996,x)*pas(racine,racine-104,y);
const droite=pas(982,885,x)+pas(237,294,y)*pas(1054,990,x);
const prise=pas(ligne(y,0,300,179,357,222,445,312,439,338,416,420,413,530,329)-5,
ligne(y,0,390,179,437,222,461,312,453,338,432,420,431,530,388)+6,x);
const tronc=main*prise*sat(droite);
const base=ligne(x,425,318,548,318,633,359,700,331,817,268,901,267,976,280);
const tete=pas(base+32,base-64,y)*pas(427,487,x)*pas(1000,934,x);
const masque=pas(558,637,x)*pas(948,871,x)*pas(288,233,y);
const cote=bombe(x,y,669,419,272,310);
const crane=bombe(x,y,743,150,206,218);
const museau=bombe(x,y,793,182,91,72);
const z=105*cote*pas(219,334,y)+tete*(82*crane+38*museau+16*masque);
const oreille=pas(624,645,x)*pas(700,666,x)*pas(96,120,y)*pas(175,147,y);
const meche=pas(701,535,x)*pas(388,287,y)*pas(411,454,x);
const chaine=doux(bulle(x,y,665,442,61,115)*1.8);
const crin=pas(619,547,x)*pas(475,524,x)*pas(225,331,y)*pas(617,480,y);
const fourrure=pas(842,930,x)*pas(1110,989,x)*pas(245,310,y)*pas(442,360,y);
return [z,tronc*(1-tete),tete,oreille,meche,chaine,crin,fourrure];
}
function poseFauve(t,attention){
const r=respire(t,false),poitrine=respire(t-.16,false),e=poitrine-r;
const u=t%47.3;
const ecoute=sursaut(u,5.13,.53)+.56*sursaut(u,20.31,.48)+sursaut(u,37.16,.49);
const vent=.67*sin(t*1.63)+.33*sin(t*2.7+1.2);
const flexion=.012*sin(t*.84)+.007*sin(t*1.9);
const temps=gestes?t%53.41:0;
const salut=geste(temps,13.4,14.61,15.77,17.92);
const leve=geste(temps,13.29,14.53,15.41,17.69);
const incline=geste(temps,13.57,14.9,15.6,17.21);
const signe=geste(temps,14.75,15.32,15.42,16.56);
const bras=os(295,551,21,.158*leve,.045*leve,-.063*leve);
const coupe=enchaine(bras,os(275,443,166,-.152*leve,0,-.197*incline));
return [
os(668,557,5,.026*r,-.014*r,-.004*r,-1.2*r,-3.65*r,7.8*r),
os(730,245,0,-.045*attention+.005*r-.049*signe,-.018*attention+.006*vent-.041*salut,.048*attention+flexion+.036*signe,
-.96*r+1.1*attention-5*salut,-2.8*poitrine+4.0*attention-3*salut+7*signe,2.1*r+2.7*attention),
os(686,144,31,.08*ecoute,.052*ecoute,-.145*ecoute,-1*ecoute,1.8*ecoute),
os(672,213,3,.006*vent,.015*vent,.011*vent,-1.8*vent,1.6*vent,1.4*vent),
os(676,369,75,0,.01*e,.011*sin(t*1.33)*r+.024*e,1.1*e,-5.7*e,.9*r),
os(594,355,21,0,-.009*vent,.019*vent,1.7*vent,.6*vent,3.8*vent),
os(892,346,26,.004*r,.008*vent,-.006*poitrine,1.3*poitrine,-1.1*poitrine,2*poitrine),
bras,coupe
];
}
function felin(x,y){
if(y>800||x<53||x>1578)return [0];
const assise=ligne(x,53,653,143,617,265,607,354,656,476,611,551,569,697,676,799,663,931,658,1098,580,1204,537);
const corps=pas(assise,assise-143,y)*pas(57,126,x)*pas(1249,1020,x);
const encolure=ligne(x,81,314,178,374,334,432,465,406,558,368,633,398,718,454);
const tete=pas(encolure+39,encolure-86,y)*pas(735,578,x)*pas(81,154,x);
const near=pas(216,141,y)*pas(471,340,x)*pas(56,247,x);
const far=pas(248,123,y)*pas(383,541,x)*pas(784,591,x);
const thorax=bombe(x,y,493,415,469,385);
const front=bombe(x,y,408,215,221,240);
const museau=bombe(x,y,481,295,99,69);
const z=129*thorax*pas(255,446,y)+(163*front+68*museau)*tete;
const dos=doux(bulle(x,y,828,388,385,340)*1.25)*corps;
const contour=ligne(x,885,693,915,616,970,576,1040,553,1118,551,1202,569,1325,561,1401,560);
const contact=ligne(x,888,734,948,769,1010,789,1085,797,1278,793,1390,778,1480,750);
const touffe=pas(865,966,x)*pas(1475,1255,x)*pas(contour-90,contour+69,y)*pas(contact,contact-118,y);
const pointe=touffe*pas(1253,960,x);
const medaille=doux(bulle(x,y,377,519,83,104)*1.67);
const queue=93*bombe(x,y,1156,680,298,140);
return [z+queue,corps*(1-tete)*(1-.5*dos),tete,near,far,dos,touffe,pointe,medaille];
}
function poseChat(t,attention){
const r=respire(t,true),s=respire(t-.21,true),u=t%34.67;
const f=sursaut(u,.44,.72)+.48*sursaut(u,1.08,.46)+sursaut(u,5.54,.59)+.82*sursaut(u,14.61,.71)+sursaut(u,27.7,.64);
const g=sursaut(u,4.27,.61)+.53*sursaut(u,5.96,.6)+sursaut(u,18.22,.55)+.54*sursaut(u,29.3,.63);
const penche=.008*sin(1.43*t)+.012*sin(t*.84);
const bout=x=>geste(x,2.64,3.45,3.51,4.7)+.63*geste(x,10.36,11.06,11.41,12.85)+
geste(x,18.7,19.35,19.46,20.52)+.46*geste(x,20.36,20.9,21.13,21.77)+.88*geste(x,26.67,27.63,27.84,29.36);
const bas=bout(u),fin=bout(u-.15);
const alerte=gestes?geste(u,3.54,3.78,4.52,5.33):0;
const dresse=gestes?geste(u,3.71,4.31,4.93,6.17):0;
const etire=gestes?geste(u,17.79,19.36,20.44,22.64):0;
const appui=gestes?geste(u,18.02,19.49,20.29,22.19):0;
const patte=os(419,734,5,-.221*etire,.047*etire,-.21*etire);
const doigts=enchaine(patte,os(443,841,88,.284*appui,0,-.09*appui));
return [
os(471,603,0,.043*r,-.018*r,-.006*r,-2.8*r+5*etire,-6*r-3.1*attention-6*dresse+6*etire,9.3*r),
os(381,368,0,.032*attention+.008*s,-.056*attention+.083*dresse,-.066*attention+penche-.035*dresse+.029*etire,
-1.9*s-5*attention+9*dresse+13*etire,-6.8*s-11*attention-12*dresse+8*etire,4*s+9*attention),
os(310,158,83,-.27*f,.18*f,-.31*f-.091*attention,-6.3*f,6*f,-5*f),
os(537,169,94,.22*g*(1-alerte),-.15*g*(1-alerte),.34*g*(1-alerte)+.075*attention-.35*alerte,
8.5*g*(1-alerte)-3*alerte,6*g*(1-alerte)-2*alerte,-8*g),
os(864,565,18,.022*s,-.009*s,.026*s,4*s,-12.1*s,10*s),
os(1324,718,36,-.022*bas,.035*bas,.047*bas,4*bas,-2*bas,8*bas),
os(1130,708,23,.115*fin,-.072*fin,.116*fin,3.3*fin,-3*fin,13*fin),
os(376,444,93,-.016*s,0,.033*sin(t*2.1)*s-.066*attention+.047*etire,1.7*(r-s),7.2*(r-s),6*s),
patte,doigts
];
}
const lin=[[692,1006],[756,1008],[829,987],[899,974],[970,997],
[1032,1040],[1090,1064],[1133,1049],[1175,1014]];
const diff=(a,b)=>a.map((x,i)=>x-b[i]);
const plus=(a,b,k=1)=>a.map((x,i)=>x+k*b[i]);
const produit=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norme=a=>Math.hypot(...a);
const unitaire=a=>{const n=norme(a)||1;return a.map(x=>x/n)};
function transporte(m,p){
 return p.map((c,i)=>c+m[i*4]*p[0]+m[i*4+1]*p[1]+m[i*4+2]*p[2]+m[i*4+3]);
}
function enchaine(a,b){
 const c=[];
 for(let i=0;i<12;i+=4)for(let j=0;j<4;j++)
 c.push(a[i+j]+b[i+j]+a[i]*b[j]+a[i+1]*b[4+j]+a[i+2]*b[8+j]);
 return c;
}
function aligne(a,b,A,B){
 const u=unitaire(diff(b,a)),v=unitaire(diff(B,A));
 const x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0];
 const k=1/(1+produit(u,v));
 const m=[-k*(y*y+z*z),k*x*y-z,k*x*z+y,0,
 k*x*y+z,-k*(x*x+z*z),k*y*z-x,0,
 k*x*z-y,k*y*z+x,-k*(x*x+y*y),0];
 const ecart=diff(A,transporte(m,a));
 for(let i=0;i<3;i++)m[i*4+3]=ecart[i];
 return m;
}
function appui(epaule,coude,poignet){
 const a=norme(diff(coude,epaule)),b=norme(diff(poignet,coude));
 const axe=unitaire(diff(poignet,epaule)),bras=diff(coude,epaule);
 const pole=unitaire(plus(bras,axe,-produit(axe,bras)));
 return buste=>{
  const E=transporte(buste,epaule),v=diff(poignet,E),d=norme(v),u=unitaire(v);
  const x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(max(0,a*a-x*x));
  const normale=unitaire(plus(pole,u,-produit(pole,u)));
  const C=plus(plus(E,u,x),normale,h);
  return [aligne(epaule,coude,E,C),aligne(poignet,coude,poignet,C)];
 };
}
const gauche=appui([311,540,36],[284,824,157],[204,1092,9]);
const droite=appui([678,586,31],[689,856,96],[926,890,10]);
function vigie(x,y){
 if(y>=1165||(x>928&&y<930))return [0];
 const dos=bombe(x,y,486,625,236,295);
 const occiput=bombe(x,y,475,241,185,192);
 const chignon=bombe(x,y,579,311,97,96);
 const nuque=pas(476,365,y)*pas(891,730,x)*pas(5,292,x);
 const meche=pas(552,657,x)*pas(856,750,x)*pas(297,409,y)*pas(531,434,y);
 const joue=pas(322,377,x)*pas(438,387,x)*pas(300,373,y)*pas(464,392,y);
 const manche=bombe(x,y,285,554,97,136);
 const mancheD=bombe(x,y,692,612,112,127);
 const hanche=bombe(x,y,502,1020,338,164);
 const pli=pas(907,981,y)*pas(1158,1040,y)*pas(785,692,x)*pas(223,369,x);
 const noeud=bombe(x,y,550,876,128,98);
 const penche=pas(940,524,y)*pas(882,692,x)*pas(0,231,x);
 const jonctionG=ligne(y,498,359,669,357,746,366,820,374,900,330);
 const jonctionD=ligne(y,513,651,664,643,744,614,806,623,891,665);
 const g=pas(466,572,y)*pas(jonctionG+47,jonctionG-34,x);
 const d=pas(496,602,y)*pas(jonctionD-39,jonctionD+43,x)*pas(963,897,y);
 const pliG=pas(760,884,y),pliD=pas(785,872,y)*.46+pas(694,774,x)*.54;
 const avantG=pas(1090,984,y),avantD=pas(920,825,x);
 const brasG=g*(1-pliG),brasD=d*(1-pliD)*pas(816,704,x);
 const coudeG=g*pliG*avantG,coudeD=d*pliD*avantD;
 const thorax=pas(858,574,y)*(1-g-d)*(1-nuque)*pas(928,816,x);
 const tempe=gestes?43*pas(402,263,x)*pas(154,239,y)*pas(387,341,y):0;
 const z=110*dos*(1-g-d)+nuque*(108*occiput+71*chignon-tempe)+39*manche+72*hanche+63*noeud+
   g*ligne(y,530,24,823,157,1092,9)+d*ligne(y,587,22,856,96,920,72)*pas(960,730,x);
 const poids=[z,thorax,nuque,brasG,coudeG,brasD,coudeD,meche,joue,manche,mancheD,pli,noeud,penche];
 const libre=pas(684,843,x)*pas(928,973+55*pas(902,1075,x),y)*pas(1161,1087,y);
 if(libre>0){
  const f=ligne(x,687,0,760,1,829,2,899,3,970,4,1032,5,1090,6,1133,7,1175,8);
  const i=min(7,Math.floor(f)),a=f-i;
  for(let j=0;j<9;j++)poids.push(libre*(j===i?1-a:j===i+1?a:0));
 }
 return poids;
}
const regards=[
 [.80,2.25,3.54,5.46,-.95,.58],[2.65,3.21,3.55,4.35,-.14,.20],
 [5.26,7.23,9.12,11.69,.85,-.35],[8.29,8.94,9.47,10.43,.12,-.20],
 [13.32,14.48,15.31,17.42,-.49,-.68],
 [19.25,21.13,22.64,25.9,.61,.45],[26.48,28.22,30.73,33.48,-1,.49],
 [29.19,29.88,30.46,31.87,.17,-.41],[35.22,36.55,38.75,41.12,.52,-.65],
 [44.22,45.55,45.98,47.82,-.39,.38],[49.62,51.58,54.1,56.88,.96,-.3],
 [57.29,58.86,60.9,63.26,-.77,-.32],[65.43,66.84,68.33,71.2,.36,.41]
];
function leverLesYeux(t){
 let hauteur=0,tour=0;
 const u=t%73.73;
 for(const [a,b,c,d,h,r] of regards){
  if(u<a)break;
  if(u>d)continue;
  const f=geste(u,a,b,c,d);
  hauteur+=f*h;tour+=f*r;
 }
 return [hauteur,tour];
}
function poseVigie(t,regard){
 const temps=gestes?t%59.13:0;
 const tourne=s=>geste(s,9.23,10.43,11.94,13.63);
 const profil=tourne(temps),epaule=tourne(temps-.26);
 const vise=regard[0]*(1-.7*profil),tour=regard[1]*(1-.7*profil);
 const [suite,pivot]=leverLesYeux(t-.36).map(v=>v*(1-.7*epaule));
 const u=t%32.31;
 const appuyer=geste(u,1.22,2.93,4.07,6.52)-.69*geste(u,9.45,11.6,13.2,15.86)
   +.58*geste(u,17.69,19.1,19.38,21.33)-.77*geste(u,24.22,26.61,28.48,31.64);
 const airLong=geste(t%24.23,5.04,7.34,7.56,10.18);
 const souffle=respire(t*.93+1.35,false),r=respire(t*.93+1.10,false);
 const inspire=souffle*(1-.46*airLong)+.92*airLong;
 const lent=.015*sin(t*.71+.55)+.007*sin(t*1.1-.6);
 const vent=1.8*sin(t*.34)+2.4*sin(t*.18);
 const brise=.68+.061*vent+.12*sin(1.38*t-.3);
 const air=s=>brise*(.58*sin(s*2.4+.3)+.29*sin(4.21*s-1.6)+.13*sin(6.6*s));
 const b=air(t),c=air(t-.21);
 const buste=os(502,857,38,.024*inspire+.021*suite,.059*pivot-.018*appuyer-.081*epaule,
  -.031*appuyer+.011*suite-.004*inspire+.037*epaule,-5.7*appuyer-2*inspire+4*epaule,
  -10.6*inspire+5.9*appuyer-2.7*suite,11.5*inspire-9*appuyer);
 const tete=enchaine(buste,os(462,379,42,.064*vise-.025*tour,
  -.102*tour+.012*sin(.62*t)-.239*profil,.148*vise+lent+.012*tour-.108*profil,
  -4*tour+2.3*vise+22*profil,-4.1*vise+5.5*(inspire-r)+5*profil,-5*tour));
 const inertie=suite-vise+1.6*(epaule-profil);
 const pose=[
  buste,tete,...gauche(buste),...droite(buste),
  os(570,382,0,.066*b,.058*c,.146*b+.059*c+.208*inertie,3.6*b,-1.8*b,6*c),
  os(372,320,0,.028*c,.021*b,-.062*c-.127*vise+.095*inertie,-1.5*b,.9*c,3*b),
  os(327,600,0,.022*b,.021*b,.023*c,-2.8*b-2*inspire,-2.1*b-2.7*inspire,3*c),
  os(674,619,0,.015*c,-.022*b,.025*b,2*c+2*inspire,-2.8*c-1.3*inspire,4*b),
  os(512,917,22,.022*c,.018*c,.008*b,1.9*c,-1.85*b,3*b),
  os(557,854,82,.022*b,.016*c,-.024*b,.8*c-1.4*appuyer,-2.2*b,2*c),
  os(517,912,38,.012,-.06,-.045,-56,-2,9)
 ];
let dx=0,dy=0,dz=0;
for(let i=0;i<lin.length;i++){
const [x,y]=lin[i],u=i/8;
const a=air(t-1.84*u),q=air(t-1.84*u-.16);
const torsion=(.04+.19*u)*q;
const angle=(.024+.23*u)*a-.011*vent*(.1+.9*u)-.007*b;
const m=os(x,y,0,torsion,.088*q*u,angle,dx,dy,dz);
pose.push(m);
if(i===8)break;
const [X,Y]=lin[i+1];
dx=m[0]*X+m[1]*Y+m[3];dy=m[4]*X+m[5]*Y+m[7];dz=m[8]*X+m[9]*Y+m[11];
}
return pose;
}
const plans={
 coupe:{
  x:193,y:185,w:266,h:263,
  contour:'M202 394 V195 H450 V259 L432 307 L418 361 L418 369 L401 374 L398 394 C399 402 424 402 427 420 Q425 437 360 433 L326 431 H243 L242 411 Z',
  reserve:'M202 394 V195 H450 V259 L432 307 L419 361 L419 371 L401 374 L400 393 C402 400 428 401 430 422 Q425 440 359 436 L326 432 H243 L242 411 Z',
  poids:(x,y)=>[166,7,pas(381,431,y)*pas(333,312,x)],
  fond(c,img){
   c.clearRect(193,185,266,239);
   c.clearRect(322,390,110,60);
   c.clip(new Path2D('M351 441 L391 409 L367 420 L396 401 L387 402 L411 384 L446 390 V446 Z'));
   c.drawImage(img,418,353,52,55,352,384,82,61);
  }
 },
 patte:{
  x:348,y:711,w:166,h:235,
  contour:'M372 791 Q393 727 431 734 Q454 734 479 805 C497 837 498 881 476 900 Q451 950 408 902 Q378 884 377 852Z',
  reserve:'M369 791 Q390 725 431 732 Q459 733 482 805 C507 840 508 889 481 908 Q449 959 402 906 Q367 881 371 849Z',
  poids:(x,y)=>[ligne(y,744,5,842,88,934,99),8,pas(871,816,y),pas(741,785,y)],
  fond(c,img){
   c.clearRect(348,744,166,194);
   c.drawImage(img,531,733,142,171,363,733,142,171);
  }
 }
};
function separe(img,plan,w,h,hauteur){
 if(!plan)return img;
 const {x,y,w:l,h:r,contour}=plan,masque=new Path2D(contour);
 const c=surface(w,hauteur).getContext('2d');
 c.drawImage(img,0,0);
 c.save();
 c.translate(-x,h-y);
 c.clip(masque);
 c.drawImage(img,x,y,l,r,x,y,l,r);
 c.restore();
 c.clip(new Path2D(plan.reserve));
 plan.fond(c,img);
 return c.canvas;
}
function relief(chat,w,h,servante,plan){
const pos=[],tri=[],points=[];
const hauteur=plan?h+plan.h:h;
const X=[],Y=[];
for(let x=0;x<w;x+=servante?(x<295?18:x>740?9:13):chat?(x<625?11:21):(x<300||x>980?23:10))X.push(x);
for(let y=0;y<h;y+=servante?(y>310&&y<475?7:y>865?7:18):chat?(y<398?10:17):(y<277?8:y<632?13:135))Y.push(y);
X.push(w);Y.push(h);
for(const y of Y)for(const x of X){
const id=pos.length/4;
if(x&&y)tri.push(id-X.length-1,id-X.length,id-1,id-1,id-X.length,id);
const p=(servante?vigie:chat?felin:fauve)(x,y);
const os=[];
for(let j=1;j<p.length;j++)if(p[j]>.0001)os.push(j-1,p[j]);
if(os.length)points.push({k:4*id,x,y,z:p[0],os});
pos.push(x,y,x/w,y/hauteur);
}
const limite=pos.length;
if(plan){
 const cols=ceil(plan.w/18),lignes=ceil(plan.h/8);
 for(let i=0;i<=lignes;i++)for(let j=0;j<=cols;j++){
  const u=j*plan.w/cols,v=i*plan.h/lignes;
  const id=pos.length/4,x=plan.x+u,y=plan.y+v;
  if(i&&j)tri.push(id-cols-2,id-cols-1,id-1,id-1,id-cols-1,id);
  const [z,k,a,libre=1]=plan.poids(x,y);
  points.push({k:4*id,x,y,z,os:[k,a*libre,k+1,(1-a)*libre]});
  pos.push(x,y,u/w,(h+v)/hauteur);
 }
}
const sommets=new Float32Array(pos);
function projette(t,regard){
const joints=servante?poseVigie(t,regard):chat?poseChat(t,regard):poseFauve(t,regard);
const foyer=servante?3720:chat?3240:2960;
for(let i=0;i<points.length;i++){
const {x,y,z,os,k}=points[i];
let u=0,v=0,q=0;
for(let j=0;j<os.length;j+=2){
const m=joints[os[j]],a=os[j+1];
u+=a*(m[0]*x+m[1]*y+m[2]*z+m[3]);
v+=a*(m[4]*x+m[5]*y+m[6]*z+m[7]);
q+=a*(m[8]*x+m[9]*y+m[10]*z+m[11]);
}
const p=(foyer-z)/(foyer-z-q);
sommets[k]=(x+u-w*.5)*p+w*.5;
sommets[k+1]=(y+v-h*.4)*p+h*.4;
}
}
return {sommets,indices:new Uint16Array(tri),projette,limite,hauteur,X,Y};
}
const surface=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function regardMobile(img,chat,lecture){
const [x,y,w,h]=chat?[360,180,210,110]:[710,107,148,83];
const ctx=surface(w,h).getContext('2d',{willReadFrequently:lecture});
ctx.translate(-x,-y);
function dessine(t,regard){
ctx.clearRect(x,y,w,h);
ctx.drawImage(img,x,y,w,h,x,y,w,h);
if(chat)window.yeuxChat(ctx,t,regard);else window.yeuxFauve(ctx,t,regard);
}
return {x,y,w,h,ctx,dessine};
}
function materiel(gl,canvas,img,w,h,pad,maillage,face){
const prg=gl.createProgram();
function shader(type,corps){
const s=gl.createShader(type);
gl.shaderSource(s,corps);gl.compileShader(s);gl.attachShader(prg,s);
gl.deleteShader(s);
}
shader(gl.VERTEX_SHADER,`attribute vec4 point;
uniform vec3 taille;
varying vec2 uv;
void main(){
uv=point.zw;
vec2 p=(point.xy+vec2(0.,taille.z))/taille.xy;
gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);
}`);
shader(gl.FRAGMENT_SHADER,`precision highp float;
varying vec2 uv;
uniform sampler2D peinture;
uniform float lune;
void main(){
vec4 c=texture2D(peinture,uv);
if(lune>0.0){
float profil=clamp(4.0*(.73-uv.x),0.,1.)*clamp(3.0*(.815-uv.y),0.,1.);
float eclat=profil*lune*(.12*c.b+max(0.,c.b-c.r));
c.rgb=min(vec3(c.a),c.rgb+eclat*vec3(.62,.85,1.));
}
gl_FragColor=c;
}`);
gl.linkProgram(prg);
if(!gl.getProgramParameter(prg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prg));
gl.useProgram(prg);gl.uniform3f(gl.getUniformLocation(prg,'taille'),w,h+pad,pad);
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
for(const reglage of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,reglage,gl.CLAMP_TO_EDGE);
for(const reglage of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,reglage,gl.LINEAR);
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,maillage.indices,gl.STATIC_DRAW);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
const a=gl.getAttribLocation(prg,'point');
gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,0,0);
gl.viewport(0,0,canvas.width,canvas.height);
gl.disable(gl.DITHER);
if(maillage.hauteur>h){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}
const direction=gl.getUniformLocation(prg,'lune');
return function(clair){
gl.uniform1f(direction,clair);
gl.clear(gl.COLOR_BUFFER_BIT);
if(face)gl.texSubImage2D(gl.TEXTURE_2D,0,face.x,face.y,gl.RGBA,gl.UNSIGNED_BYTE,face.ctx.canvas);
gl.bufferData(gl.ARRAY_BUFFER,maillage.sommets,gl.DYNAMIC_DRAW);
gl.drawElements(gl.TRIANGLES,maillage.indices.length,gl.UNSIGNED_SHORT,0);
};
}
function logiciel(canvas,img,w,h,pad,maillage,face,chat){
const {sommets:v,indices:id,hauteur,limite}=maillage;
const W=canvas.width,H=canvas.height,haut=ceil((!face?1175:chat?hauteur>h?970:840:654)*H/(h+pad)+pad*H/(h+pad));
const e=canvas.getContext('2d');
e.drawImage(img,0,0,w,h,0,pad*H/(h+pad),W,H*h/(h+pad));
const cible=e.createImageData(W,haut),sortie=new Uint32Array(cible.data.buffer);
const a=surface(w,hauteur).getContext('2d',{willReadFrequently:true});
a.drawImage(img,0,0);
const couleur=new Uint32Array(a.getImageData(0,0,w,hauteur).data.buffer);
const X=W/w,Y=H/(h+pad),part=face?.ctx;
return function(clair){
if(face){
const src=new Uint32Array(part.getImageData(0,0,face.w,face.h).data.buffer);
for(let iy=0;iy<face.h;iy++)couleur.set(src.subarray(iy*face.w,(iy+1)*face.w),(face.y+iy)*w+face.x);
}
sortie.fill(0);
for(let i=0;i<id.length;i+=3){
const l=4*id[i],m=4*id[i+1],n=4*id[i+2];
const x0=v[l]*X,y0=(v[l+1]+pad)*Y;
if(y0>haut+100)continue;
const x1=v[m]*X,y1=(v[m+1]+pad)*Y,x2=v[n]*X,y2=(v[n+1]+pad)*Y;
const gauche=max(0,ceil(min(x0,x1,x2)-.5)),droite=min(W,ceil(max(x0,x1,x2)-.5));
const bas=min(haut,ceil(max(y0,y1,y2)-.5)),top=max(0,ceil(min(y0,y1,y2)-.5));
const inv=1/((x1-x0)*(y2-y0)-(x2-x0)*(y1-y0));
const b1=(y2-y0)*inv,b2=(y0-y1)*inv,c1=(x0-x2)*inv,c2=(x1-x0)*inv;
const u0=v[l+2]*w-.5,t0=v[l+3]*hauteur-.5;
const u1=(v[m+2]-v[l+2])*w,t1=(v[m+3]-v[l+3])*hauteur;
const u2=(v[n+2]-v[l+2])*w,t2=(v[n+3]-v[l+3])*hauteur;
for(let y=top;y<bas;y++){
let r=(gauche+.5-x0)*b1+(y+.5-y0)*c1,s=(gauche+.5-x0)*b2+(y+.5-y0)*c2;
for(let x=gauche;x<droite;x++,r+=b1,s+=b2){
if(r<-.00001||s<-.00001||r+s>1.00001)continue;
const u=u0+u1*r+u2*s,t=t0+t1*r+t2*s,ix=u|0,iy=t|0,o=ix+iy*w;
const f=(u-ix)*256|0,g=(t-iy)*256|0;
const c=couleur[o],d=couleur[o+1],e=couleur[o+w],k=couleur[o+w+1];
const A=0xff00ff;
const a=(((c&A)*(256-f)+(d&A)*f)>>>8)&A;
const b=(((e&A)*(256-f)+(k&A)*f)>>>8)&A;
const p=((((c>>>8)&A)*(256-f)+((d>>>8)&A)*f)>>>8)&A;
const q=((((e>>>8)&A)*(256-f)+((k>>>8)&A)*f)>>>8)&A;
const pixel=(((a*(256-g)+b*g)>>>8)&A)|((p*(256-g)+q*g)&0xff00ff00);
const dest=y*W+x,alpha=pixel>>>24;
if(l<limite||alpha===255)sortie[dest]=pixel;
else if(alpha){
 const fond=sortie[dest],reste=(fond>>>24)*(1-alpha/255),somme=alpha+reste;
 const melange=i=>round((((pixel>>>i)&255)*alpha+((fond>>>i)&255)*reste)/somme);
 sortie[dest]=melange(0)|(melange(8)<<8)|(melange(16)<<16)|(round(somme)<<24);
}
}
}
}
if(clair>0){
const c=cible.data;
for(let y=0;y<H*.815;y++){
const a=clair*sat(3*(.815-y/H));
for(let x=0,j=4*W*y;x<W*.73;x++,j+=4)if(c[j+3]){
const f=a*sat(4*(.73-x/W))*(.12*c[j+2]+max(0,c[j+2]-c[j]));
c[j]+=.62*f;c[j+1]+=.85*f;c[j+2]+=f;
}
}
}
e.putImageData(cible,0,0);
};
}
function acteur(id,chat){
const img=document.getElementById(id);
const portrait=id==='an-chat';
const servante=id==='servante';
const w=servante?1254:chat?1610:1173,h=servante?1254:chat?977:1341,pad=servante?0:chat?75:33;
const plan=gestes&&!servante?(chat?plans.patte:plans.coupe):null;
const m=relief(chat,w,h,servante,plan);
let page,rendu,face,dernier=-1,indisponible=false;
function installer(){
const ratio=portrait?.83:min(1,max(servante?.35:chat?.34:.53,img.clientWidth*(window.devicePixelRatio||1)*1.95/w));
page=surface(round(w*ratio),round((h+pad)*ratio));
const gl=page.getContext('webgl',{alpha:true,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});
face=servante?null:regardMobile(img,chat,!gl);
const peinture=separe(img,plan,w,h,m.hauteur);
if(gl){
rendu=materiel(gl,page,peinture,w,h,pad,m,face);
page.addEventListener('webglcontextlost',evt=>{
evt.preventDefault();img.style.visibility='';page.hidden=true;
if(servante)window.projeterVeilleuse?.(null);
});
page.addEventListener('webglcontextrestored',()=>{
rendu=materiel(gl,page,peinture,w,h,pad,m,face);
dernier=-1;page.hidden=false;
});
}else{
page.width=round(w*min(ratio,portrait?.57:servante?.51:chat?.41:.71));page.height=round((h+pad)*page.width/w);
rendu=logiciel(page,peinture,w,h,pad,m,face,chat);
}
page.className='souffle';
page.id=portrait?'an-souffle':servante?'souffle-servante':chat?'souffle-chat':'souffle-vahresh';
page.setAttribute('aria-hidden','true');
Object.assign(page.style,{top:(-100*pad/h)+'%',height:100*(h+pad)/h+'%'});
img.after(page);
}
return (t,flux)=>{
if(indisponible||dernier===t||!img.complete||!img.naturalWidth)return;
try{
if(!page)installer();
if(page.hidden)return;
const u=t%47.3;
const regard=servante?leverLesYeux(t):chat?geste(u,6.34,7.23,9.23,10.65)+.68*geste(u,27.56,28.27,29.24,30.77):
geste(u,6.02,7.16,9.78,11.38)+.58*geste(u,31.28,32.79,34.41,35.63);
m.projette(t,regard);
if(face)face.dessine(t,regard);
rendu(servante?(.07+.49*pas(.23,.94,flux))*(1+.21*regard[0]-.08*regard[1]):0);
if(servante)window.projeterVeilleuse?.(m);
if(img.style.visibility!=='hidden'){
img.parentElement.setAttribute('role','img');
img.parentElement.setAttribute('aria-label',img.alt);
img.style.visibility='hidden';
}
dernier=t;
}catch(err){
indisponible=true;img.style.visibility='';page?.remove();
console.warn('Portrait au repos',err);
}
};
}
window.portraitAnimalerie=()=>acteur('an-chat',true);
const premier=acteur('personnage',false),second=acteur('chat',true),troisieme=acteur('servante',false);
const dame=document.getElementById('servante');
let tempsInitial=0,luminosite=.56;
const asseoir=()=>troisieme(tempsInitial,luminosite);
if(dame.complete)asseoir();else dame.addEventListener('load',asseoir,{once:true});
return function(t,flux=.56){tempsInitial=t;luminosite=flux;premier(t);second(t);troisieme(t,flux)};
};
;
(() => {
'use strict';
const W = 1672, H = 941, pas = 1000 / 27;
const { sin, cos, PI } = Math;
const baies = [
[267,366,3,5], [302,385,3,5], [338,389,2,4], [382,373,3,6],
[291,419,3,4], [281,440,3,4], [309,441,3,4], [346,460,2,3],
[389,443,3,3], [424,440,2,4], [458,433,3,3], [470,472,2,4],
[382,482,3,5], [395,487,5,4], [442,522,2,6], [458,524,4,5],
[488,528,5,7], [511,531,4,7], [549,524,7,16], [505,446,4,5],
[523,443,2,4], [564,395,4,10], [580,385,5,14], [575,447,5,10],
[603,442,6,12], [659,448,4,12], [675,436,4,12], [704,415,5,6],
[726,415,6,7], [733,375,5,9], [756,374,6,12], [783,373,7,15]
];
const reflets = [
[0.35, 1227,503, 10, -0.29,1.04], [1.32, 1255,562, 5,0.82,0.55],
[3.74, 1086,470,  8,  0.39,1.16], [6.82,  957,389, 8,0.24,0.84],
[7.62,  950,464,  7,  0.13,0.62], [11.4,  899,498, 8,-0.2,0.92],
[14.1, 1093,451,  5, -0.52,0.62], [14.9, 1085,474, 9,0.26,1.08],
[18.5, 1246,545,  6,  0.83,0.71], [22.2,  961,393, 7,-0.3,1.23],
[26.9,  882,516,  5,  1.41,0.66], [29.9, 1086,470, 6,0.18,0.92]
];
function halo(couleurs, taille = 96) {
const c = document.createElement('canvas');
c.width = c.height = taille;
const ctx = c.getContext('2d'), r = taille / 2;
const g = ctx.createRadialGradient(r,r,0,r,r,r);
for (const [t, couleur] of couleurs) g.addColorStop(t, couleur);
ctx.fillStyle = g;
ctx.fillRect(0,0,taille,taille);
return c;
}
function poser(ctx, dessin, x, y, rx, ry, opacite) {
if (opacite < 0.006) return;
ctx.globalAlpha = Math.min(1, opacite);
ctx.drawImage(dessin, x-rx, y-ry, rx*2, ry*2);
}
function grains() {
let graine = 17491;
const hasard = () => (graine = graine * 16807 % 2147483647) / 2147483647;
return Array.from({length: 55}, (_, i) => {
const avant = i >= 45;
const piste = hasard();
return {
avant, x: (avant ? 493 : 235) + piste * (avant ? 576 : 522),
y: avant ? 515 + hasard()*294 : 120 + piste*276 + hasard()*340,
taille: (avant ? 1.45 : 0.83) + hasard()**2 * 1.46,
phase: hasard(), duree: 7 + hasard()*9, vitesse: 19 + hasard()*48,
derive: 26 + hasard()*52, eclat: 0.38 + hasard()*0.54,
chaud: hasard() < 0.22
};
});
}
/* Tapis de Stellaraë. Les coordonnées de tissage se rapportent à l'illustration de 800 × 320.
   Le ciel fournit l'heure, la lumière et le masque des flèches de la ville. */
function creerTapis(){
 const img=document.getElementById('tapis-volant'),cadre=img.parentElement;
 const repos=matchMedia('(prefers-reduced-motion: reduce)');
 const {min,max,abs,round,exp,sqrt}=Math;
 const borne=v=>max(0,min(1,v));
 function toile(w,h,lire=false){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  return c.getContext('2d',{willReadFrequently:lire});
 }
 // Les deux lisières, relevées tous les 20 pixels, servent à repérer les fils de trame.
 // Le revers foncé sous le dernier pli se prolonge après le bord brodé.
 const loin=[91,91,91,89,86,83,78,74,72,71,73,77,82,86,87,87,86,83,79,72,63,55,47,41,37,34,34,37,43,51,59,64,66,65,59,50,45,43,43,43,43];
 const pres=[257,257,257,257,256,255,254,251,250,247,243,239,237,236,236,237,238,237,234,231,226,220,213,205,196,186,176,166,157,149,143,139,139,144,153,158,158,158,158,158,158];
 function guide(g,x){
  const i=min(39,x/20|0),r=x/20-i;
  return g[i]+(g[i+1]-g[i])*r;
 }
 const franges=[
  {x:78,y:95,dx:-53,dy:61},{x:127,y:238,dx:-74,dy:62},
  {x:739,y:53,dx:45,dy:55},{x:699,y:154,dx:43,dy:62}
 ];
 const noeuds=[],triangles=[],n=50,m=32,colonnes=Array.from({length:n+1},()=>({}));
 // Une maille commune aux bordures et aux pompons évite les coutures ouvertes.
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const x=i*800/n,y=j*320/m,ar=guide(loin,x),av=guide(pres,x);
  const v=(y-ar)/(av-ar),k=noeuds.length;
  const droite=x>400,devant=droite?y>=140:y>=190;
  const pompon=franges[(droite?2:0)+(devant?1:0)];
  // Les deux glands de droite se superposent en abscisse, mais leur séparation
  // est dans la zone transparente entre les deux ourlets.
  const horsBord=(x-pompon.x)*(droite?1:-1);
  const ancrage=devant?borne((y-pompon.y+18)/29):1;
  let poids=borne((horsBord+14+max(-22,y-pompon.y)*.14)/30)*ancrage;
  poids=poids*poids*(3-2*poids);
  noeuds.push({x,y,v:min(1,v),dessous:max(0,y-av),i,pompon,poids,
    bout:borne(((x-pompon.x)*pompon.dx+(y-pompon.y)*pompon.dy)/(pompon.dx**2+pompon.dy**2))});
  if(i&&j)triangles.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
 }
 const fibre=toile(1,1,true),scene=toile(1,1),optique=toile(130,71);
 const plume=halo([[0,'#ffecb7'],[.11,'#ffd4849c'],[.38,'#ffb64636'],[1,'#ff9b2600']],64);
 const eclair=halo([[0,'#fffff8'],[.38,'#ffe9bda3'],[1,'#fff2c300']],48);
 let source,pixels,cible,scale=0,prete=false,panne=false;
 let temps=-1,appel=0,vitesse=0,vent=0,lune=.6,hausse=0,derive=0;
 let largeur=0,hauteur=0,tw=0,th=0;
 const faces=[];
 repos.addEventListener?.('change',()=>{
  if(repos.matches){cadre.classList.remove('tisse');prete=false}
 });
 function dimensionner(){
  const s=min(.5,max(.25,Math.ceil(cadre.clientWidth*(devicePixelRatio||1)*2/100)/8));
  if(scale===s)return;
  scale=s;
  largeur=scene.canvas.width=fibre.canvas.width=1120*s;
  hauteur=scene.canvas.height=fibre.canvas.height=608*s;
  // Filtrage à la résolution de la fibre avant l'échantillonnage bilinéaire.
  tw=800*s;th=320*s;
  const base=toile(tw+2,th+2,true);
  base.imageSmoothingQuality='high';
  base.drawImage(img,1,1,tw,th);
  source=base.getImageData(0,0,tw+2,th+2).data;
  for(let i=0;i<source.length;i+=4){
   const a=source[i+3]/255;
   if(a<1){source[i]*=a;source[i+1]*=a;source[i+2]*=a}
  }
  // Écarter les mailles transparentes pour la durée de vie de cette texture.
  faces.length=0;
  for(let i=0;i<triangles.length;i+=3){
   const a=noeuds[triangles[i]],b=noeuds[triangles[i+2]];
   const x0=a.x*s|0,x1=Math.ceil(b.x*s)+1;
   let visible=false;
   for(let y=a.y*s|0;y<=Math.ceil(b.y*s)+1&&!visible;y++){
    for(let x=x0;x<=x1;x++)if(source[(y*(tw+2)+x)*4+3]){visible=true;break}
   }
   if(visible)faces.push(a,noeuds[triangles[i+1]],b);
  }
  pixels=fibre.createImageData(largeur,hauteur);cible=pixels.data;
  for(const p of noeuds){p.U=.5+p.x*s;p.V=.5+p.y*s}
 }
 // Chaque section du tissu pivote autour de la chaîne. Le pas est mesuré sur l'arc,
 // pour que le motif se courbe sans s'allonger quand une crête traverse la soie.
 function onduler(t,dt){
  const cibleAppel=cadre.classList.contains('appel')||document.getElementById('fiche').matches('[data-carte=vehicules]:not([hidden])');
  const pas=min(.05,dt);
  vitesse+=((Number(cibleAppel)-appel)*24-8.3*vitesse)*pas;
  appel+=vitesse*pas;
  vent=.58*sin(t*.71+.7)+.42*sin(t*1.27-.24);
  hausse=23*sin(t*.79+.29)+6*sin(t*1.56-1.42)+15*appel;
  derive=10*sin(.814*t-.58)+5*sin(1.45*t);
  const phase=1.73*t+.57*sin(.68*t)-1.34+.42*appel;
  const roulis=.037*sin(1.47*t+.9)+.023*sin(.63*t)+.014*appel;
  const tangage=.139+.042*sin(1.23*t-.67)-.02*appel;
  const amplitude=20+4.4*vent+3.1*appel;
  const inclinaison=.377+roulis;
  const c=sqrt(1-inclinaison*inclinaison);
  let longueur=0;
  for(let i=0;i<=n;i++){
   const a=colonnes[i],u=(i*16-80)/650,f=phase-u*7.9;
   const h=amplitude*sin(f)+4.8*sin(1.53*phase-u*12.3+.67)+
     6.1*cos(u*6.28+.5)+7.5*sin(t*.93-u*3.1)+tangage*(i*16-400);
   const torsion=.067*cos(f+.57)+.021*sin(1.82*phase-u*13)+.038*sin(t*1.65+u*3.3);
   if(i){const dh=h-colonnes[i-1].h;longueur+=sqrt(max(115,16.33**2-dh*dh))}
   a.h=h;a.x=longueur;a.torsion=torsion;a.profondeur=169-24*(u-.5);
  }
  const centre=colonnes[n/2].x;
  for(let i=0;i<=n;i++){
   const a=colonnes[i],b=colonnes[max(0,i-1)],d=colonnes[min(n,i+1)];
   a.pente=(d.h-b.h)/(i===0||i===n?16:32);
   a.biais=(d.torsion-b.torsion)/(i===0||i===n?16:32);
   a.xx=400+a.x-centre+derive;
  }
  function position(p,x,v,revers){
   const a=colonnes[round(x/16)],bord=2*v-1;
   const z=a.profondeur*bord,h=a.h+z*a.torsion+8*bord*bord;
   const pente=a.pente+a.biais*z,pli=a.torsion+.096*bord;
   const camera=1+.00017*(h*inclinaison+z*(c-.9));
   p.X=400+(a.xx+(x-round(x/16)*16)-400)*camera-4.3*bord*vent;
   p.Y=145-hausse+camera*(inclinaison*z-c*h)+revers*(.55-.18*cos(phase));
   const face=(.81-.23*pente+.62*pli)/sqrt(1+pente*pente+pli*pli);
   const clair=borne((face-.57)*3.1),froid=borne(1-v*4.8);
   p.l=.69+.195*clair+.149*lune+.09*appel-.26*borne(revers*.08);
   p.bleu=(.30+.70*lune)*(.5*clair+.67*froid+2.55*borne(1-v*10))*(.91-.48*v);
   const fil=(x-410)/323-.31*bord;
   p.or=borne(1-abs(fil-.84*cos(phase*.67)-.24*sin(t*.78))*2.75)**2*(.22+.5*clair+.68*appel);
  }
  // Pendules aux quatre coins. L'accélération du point d'attache entraîne les glands,
  // les fils en extrémité suivent avec davantage de retard.
  for(const [j,g] of franges.entries()){
   position(g,g.x,j%2,0);
   let acceleration=0;
   if(dt>0&&g.avant!=null){
    const vitesse=(g.Y-g.avant)/dt;
    acceleration=max(-1,min(1,(vitesse-g.vy)/(dt*205)));
    g.vy=vitesse;
   }else g.vy=0;
   g.avant=g.Y;
   if(g.angle==null){g.angle=0;g.omega=0;g.retard=0}
   const direction=g.dx<0?-1:1;
   const cible=.27*direction-.17*vent-.11+.055*sin(2.77*t-j*1.8)-.102*acceleration*direction;
   g.omega+=((cible-g.angle)*(30+j*2)-4.5*g.omega)*pas;
   g.angle+=g.omega*pas;g.retard+=(g.angle-g.retard)*(1-exp(-pas*9));
  }
  for(const p of noeuds){
   position(p,p.x,p.v,p.dessous);
   if(p.poids>0){
    const g=p.pompon,x=p.x-g.x,y=p.y-g.y,k=p.poids;
    const angle=g.angle+(g.retard-g.angle)*p.bout*1.75+.085*sin(t*3.76-g.x-p.bout*3.63)*p.bout;
    const a=cos(angle),b=sin(angle);
    p.X+=k*(g.X+x*a-y*b-p.X);p.Y+=k*(g.Y+x*b+y*a-p.Y);
    p.l+=k*(.944+.07*sin(3*angle+g.x)-p.l);p.or+=k*.24;
   }
   p.X=(p.X+160)*scale-.5;p.Y=(p.Y+144)*scale-.5;
  }
 }

 // Rasterisation locale de la soie et de ses fils métalliques. La texture n'est lue
 // qu'à l'installation ou à un changement de définition, sans recours à WebGL.
 function tisser(){
  cible.fill(0);
  const ligne=4*(tw+2),couleur=source;
  for(let i=0;i<faces.length;i+=3){
   const a=faces[i],b=faces[i+1],c=faces[i+2];
   const x0=max(0,Math.ceil(min(a.X,b.X,c.X))),x1=min(largeur-1,max(a.X,b.X,c.X)|0);
   const y0=max(0,Math.ceil(min(a.Y,b.Y,c.Y))),y1=min(hauteur-1,max(a.Y,b.Y,c.Y)|0);
   const xb=b.X-a.X,yb=b.Y-a.Y,xc=c.X-a.X,yc=c.Y-a.Y;
   const det=xb*yc-yb*xc;
   if(det<=.00001)continue;
   const ds=yc/det,dt=-yb/det;
   const du=b.U-a.U,dv=b.V-a.V,eu=c.U-a.U,ev=c.V-a.V;
   const dl=b.l-a.l,el=c.l-a.l,db=b.bleu-a.bleu,eb=c.bleu-a.bleu,dor=b.or-a.or,eor=c.or-a.or;
   for(let y=y0;y<=y1;y++){
    let s=(x0-a.X)*ds-(y-a.Y)*xc/det,t=(x0-a.X)*dt+(y-a.Y)*xb/det;
    for(let x=x0;x<=x1;x++,s+=ds,t+=dt){
     if(s<-.00001||t<-.00001||s+t>1.00001)continue;
     const u=a.U+du*s+eu*t,v=a.V+dv*s+ev*t;
     const ix=u|0,iy=v|0,q=u-ix,r=v-iy,j=ix*4+iy*ligne,k=j+ligne;
     const A=(1-q)*(1-r),B=q*(1-r),C=(1-q)*r,D=q*r;
     const alpha=A*couleur[j+3]+B*couleur[j+7]+C*couleur[k+3]+D*couleur[k+7];
     if(alpha<1)continue;
     const rr=A*couleur[j]+B*couleur[j+4]+C*couleur[k]+D*couleur[k+4];
     const vv=A*couleur[j+1]+B*couleur[j+5]+C*couleur[k+1]+D*couleur[k+5];
     const bb=A*couleur[j+2]+B*couleur[j+6]+C*couleur[k+2]+D*couleur[k+6];
     const o=(y*largeur+x)*4,correction=255/alpha;
     const argent=a.bleu+s*db+t*eb,or=a.or+s*dor+t*eor;
     const lum=(a.l+s*dl+t*el)*correction;
     const eclat=borne((vv*correction-40)/114)*or;
     // Lumière diffusée par la brume bleue. Liseré froid du côté de la lune.
     const air=.82+.08*appel;
     cible[o]=(rr*lum+argent*17+eclat*54)*air+17;
     cible[o+1]=(vv*lum+argent*22+eclat*48)*air+16;
     cible[o+2]=(bb*lum+argent*41+eclat*40)*air+36;
     cible[o+3]=alpha;
    }
   }
  }
  fibre.putImageData(pixels,0,0);
 }
 function scintiller(ctx,x,y,r,vif){
  poser(ctx,plume,x,y,r*1.6,r*1.6,.48*vif);
  ctx.save();ctx.translate(x,y);ctx.rotate(-.16);
  poser(ctx,eclair,0,0,r,2.4,vif);
  poser(ctx,eclair,0,0,2.3,r*1.2,vif);
  poser(ctx,eclair,0,0,4.7,4.7,vif);ctx.restore();
 }
 const graines=Array.from({length:20},(_,i)=>({
  phase:(i*.61803398875)%1,cycle:1.55+1.23*((i*.454545)%1),taille:1.9+1.22*sin(i*31.7)**2,
  point:[1,0,1,3,1][i%5],angle:2.34*i
 }));
 // Des poussières se détachent des fils. Leurs positions sont libres après l'émission.
 function poussiere(t,dt){
  for(const p of graines){
   const vie=(t/p.cycle+p.phase)%1,g=franges[p.point];
   if(p.age==null||vie<p.age){
    const a=cos(g.retard),b=sin(g.retard);
    p.x=g.X+g.dx*a-g.dy*b;p.y=g.Y+g.dy*a+g.dx*b;
    p.dx=-22+15*cos(p.angle);p.dy=18+15*sin(p.angle);
    if(p.age==null){p.x+=p.dx*vie*p.cycle;p.y+=p.dy*vie*p.cycle}
   }
   p.age=vie;
   p.x+=dt*(p.dx+8*vent+11*sin(p.angle+4*vie));
   p.y+=dt*(p.dy+12*vie+12*cos(p.angle+6*vie));
   const intensite=sin(PI*vie)**1.5*(.68+.31*sin(t*4.3+p.angle)+.22*appel);
   const r=p.taille*(1.12+.27*appel);
   poser(scene,plume,p.x,p.y,r*4,r*4,intensite*.76);
   poser(scene,eclair,p.x,p.y,r*1.32,r*1.32,intensite);
  }
  scene.globalAlpha=1;
 }
 function composer(t,dt){
  scene.setTransform(1,0,0,1,0,0);scene.clearRect(0,0,largeur,hauteur);
  scene.setTransform(scale,0,0,scale,160*scale,144*scale);
  poussiere(t,dt);
  // Lueur locale au creux du tissu, sans disque d'ombre sur le ciel.
  poser(scene,plume,417+derive,172-hausse,310,136,.026+.07*appel);
  scene.globalAlpha=1;
  scene.drawImage(fibre.canvas,-160,-144,1120,608);
  const centre=noeuds[12*(n+1)+26];
  const cx=(centre.X+.5)/scale-160,cy=(centre.Y+.5)/scale-144;
  const e=borne((sin(t*1.18-.4)-.82)/.18)**2;
  const vif=borne(.62*e+.86*max(0,vitesse)+.16*appel);
  if(vif>.01)scintiller(scene,cx,cy,30,vif);
  for(const [i,g] of franges.entries()){
   const q=borne((cos(1.43*t+1.57*i+.53*sin(.68*t))-.90)/.10);
   if(q>.01)scintiller(scene,g.X,g.Y,15,.8*q*q);
  }
  scene.globalAlpha=1;
 }
 function peindre(t,flux){
  if(panne||!img.complete||!img.naturalWidth)return;
  if(repos.matches){cadre.classList.remove('tisse');prete=false;return}
  try{
   const dt=temps<0?0:min(.1,max(0,t-temps));
   const s=scale;dimensionner();
   if(prete&&s===scale&&dt<1/120)return;
   temps=t;lune=borne((flux-.18)/.77);
   onduler(t,dt);tisser();composer(t,dt);
   // Une ouverture douce dans le plan du ciel. Échantillonner une fois ici
   // évite de flouter toute la chambre ou la surface tactile.
   optique.globalCompositeOperation='copy';
   optique.imageSmoothingEnabled=true;
   optique.imageSmoothingQuality='high';
   optique.drawImage(scene.canvas,0,0,optique.canvas.width,optique.canvas.height);
   if(!prete){
    cadre.classList.add('tisse');prete=true;
   }
  }catch(erreur){
   // Une restriction de lecture du canvas doit toujours laisser l'illustration disponible.
   panne=true;prete=false;cadre.classList.remove('tisse');
   console.warn('Tapis de Stellaraë en pose fixe.',erreur);
  }
 }

 // Une trajectoire lente dans la baie, en contrebas de la lune. La tour et
 // les toits sont au premier plan du ciel. Aucun objet ne projette d'ombre
 // sur le carrelage depuis cette distance.
 function projeter(ctx,t,flux,vx,vy){
  peindre(t,flux);
  if(!prete||panne||repos.matches)return;
  const phase=.232*t+.23*sin(.16*t);
  const eloignement=.5-.5*cos(phase);
  const k=(116-12*eloignement+2*appel)/800;
  const x=397-39*eloignement+vx*.36,y=253+9*sin(phase+.19)-9*eloignement+vy*.36;
  const w=1120*k,h=608*k;
  const o=optique.canvas;
  ctx.save();
  ctx.globalAlpha=1;
  ctx.imageSmoothingEnabled=true;
  ctx.imageSmoothingQuality='high';
  ctx.translate(x,y);
  ctx.rotate(-.05+.042*sin(.64*t+.5));
  ctx.drawImage(o,-w/2,-h/2,w,h);
  ctx.restore();
 }
 return {peindre,projeter};
}

window.creerAmbiance = function creerAmbiance(fond, premier) {
const arriere = fond.getContext('2d'), devant = premier.getContext('2d');
const couches = [arriere, devant];
let villeX = 0, villeY = 0, tableX = 0, tableY = 0;
let actif = false, detruit = false, animation = 0, dernier = 0, temps = 0;
const poussieres = grains();
const tapisLunaire=creerTapis();
const veille = window.creerVeille();
const presence=window.creerPresence();
let gestuelle=true, attente=0, repos=0;
let nuit, recadrage=0, dureeSalon=0;
const baieSalon = new Path2D(`
M832 447 V411 Q846 375 883 358
C850 321 853 247 944 236 C924 178 990 119 1046 153
C1036 94 1093 60 1134 88 C1138 51 1183 35 1213 -2 L1224 -2
C1240 27 1300 39 1300 97 C1349 68 1398 116 1375 170
C1418 151 1484 204 1455 259 Q1400 273 1365 299
L1327 289 L1325 310 L1317 314 L1316 324 L1310 326 V343
L1249 332 V377 L1224 379 L1209 383 L1180 406 L1187 423
L1178 426 L1174 432 L1164 431 L1160 425 L1154 427
L1153 403 L1150 400 V373 L1144 363 L1143 353 L1141 363 L1135 372
L1135 404 L1120 403 L1120 391 L1113 391 L1112 387 L1107 389
L1100 283 L1097 233 L1095 230 L1094 246 L1092 219 L1090 212
L1088 224 L1087 243 L1085 231 L1082 245 L1080 283 L1065 389
L1053 390 L1053 401 L1048 401 L1047 370 L1040 359 L1038 350
L1037 358 L1030 370 L1029 403 L1015 407 L1013 413 L1003 413
L1001 421 L989 420 L986 417 L982 421 L965 422 L965 433
L946 435 L944 440 L914 442 L904 447 L879 444 L861 448 Z`);
const lumieresSalon=[
[1032,379,2,4],[1043,379,2,4],[1061,397,3,6],[1088,382,7,9],
[1116,397,2,5],[1140,381,2,4],[1148,380,2,4],[1059,429,3,4],
[1020,446,3,5],[1163,442,2,3],[1199,433,3,9],[1213,423,4,10],
[1233,418,4,10],[1255,413,3,9],[1298,394,5,11],[1340,338,4,8],
[1335,393,5,9],[1405,389,5,11],[1424,380,7,15],[1452,372,6,15],
[1477,386,5,10],[1281,453,5,13],[1298,450,5,12],[1356,453,6,15],
[1387,459,5,10],[1457,442,5,11],[1178,471,3,4],[1412,542,4,9]
];
function salon(ctx,dt){
if(!nuit)nuit=window.creerNuit();
dureeSalon+=dt;
const t=temps+dureeSalon;
ctx.clearRect(0,0,842,676);
ctx.save();
ctx.translate(-829,0);
const flux=nuit(ctx,t,0,0,baieSalon);
const e=.43+.19*sin(t*1.67)+.09*cos(t*4.27)+.22*sin(t*.71)**8;
poser(ctx,or,1090,192,50,53,.28+e*.41);
ctx.save();ctx.translate(1090,192);
ctx.beginPath();
for(let j=0;j<16;j++){
const angle=j*PI/8;
const r=j%2?3.4:j%4?20:j%8?32:27;
ctx.lineTo(cos(angle)*r,sin(angle)*r);
}
ctx.fillStyle='#ffb349';ctx.globalAlpha=.89;ctx.fill();
ctx.scale(.68,.75);ctx.fillStyle='#fff9cd';ctx.fill();
ctx.restore();
eclat(ctx,1090,192,21,0,.53+e*.55);
for(const [x,y,a,b] of lumieresSalon){
const v=.51+.23*sin(t*.87+x)+.14*sin(t*1.67+y)+.09*cos(t*4.15+x-y);
poser(ctx,ambre,x,y,4.3*a,2.4*b,.05+.39*v*v);
poser(ctx,or,x,y,1.42*a,b*1.31,.08+.57*v*v);
}
const flamme=.54+.19*sin(t*2.7)+.09*cos(8*t)+.06*sin(17*t);
poser(ctx,ambre,1545,562,112,118,.09+.28*flamme);
poser(ctx,or,1544,562,48,59,.07+.3*flamme);
poser(ctx,ambre,1515,649,171,24,.11*flamme);
ctx.restore();
return flux;
}
const dalle = new Path2D('M402 681 L687 671 L1309 916 L1350 942 H402 Z');
const penombre=halo([[0,'#1a1734f7'],[.46,'#201e43a8'],[.83,'#27204543'],[1,'#27204300']],256);
const reflet=halo([[0,'#dedaff'],[.54,'#94afff70'],[1,'#90aaff00']],256);
function faisceaux(){
const c=document.createElement('canvas');
c.width=460;c.height=396;
const j=c.getContext('2d');
for(const [x,r,pente,op] of [[43,34,.48,.45],[129,43,.52,.71],[216,27,.56,.47],[284,20,.59,.22]]){
j.save();j.transform(1,0,pente,1,x,0);
const lum=j.createLinearGradient(-r,0,r,0);
for(const [u,q] of [[0,0],[.36,.74],[.45,1],[.55,.93],[.74,.34],[1,0]])
lum.addColorStop(u,'rgba(182,195,255,'+q*op+')');
j.fillStyle=lum;j.fillRect(-r,0,r*2,c.height);j.restore();
}
const g=j.createLinearGradient(0,0,0,396);
for(const [q,a] of [[0,0],[.22,.33],[.38,.9],[.58,.72],[.87,.2],[1,0]])
g.addColorStop(q,'rgba(0,0,0,'+a+')');
j.globalCompositeOperation='destination-in';j.fillStyle=g;j.fillRect(0,0,460,396);
return c;
}
const rais=faisceaux();
function clairDeLune(ctx,t,flux){
const x=144*sin(t*.146-1)+42*cos(t*.27);
const degage=Math.min(1,Math.max(0,(flux-.27)/.64));
ctx.save();
ctx.clip(dalle);
window.fenetrePeinte.horsBureau(ctx,tableX,tableY);
ctx.translate(825,795);ctx.rotate(.31);
poser(ctx,penombre,x,0,585,176,.25+.54*(1-degage));
ctx.globalCompositeOperation='screen';
poser(ctx,reflet,-116+x*.62,-10,382,89,.06+.31*degage);
ctx.restore();
ctx.save();
ctx.globalCompositeOperation='screen';
const lumiere=.024+.152*degage;
const p=sin(t*.022);
poser(ctx,rais,590-8*p,592,230,198,lumiere);
poser(ctx,reflet,513-19*p,555,155,8,.03+.36*degage);
poser(ctx,reflet,560-18*p,591,211,12,.02+.24*degage);
ctx.restore();
}
let echelleGrain = 1;
const ambre = halo([[0,'#ffb545'],[.23,'#ff8b23ad'],[.53,'#ff72143c'],[1,'#ff5b0800']], 192);
const or = halo([[0,'#ffffe4'],[.16,'#ffefab'],[.42,'#ffba5488'],[1,'#ff8c2900']]);
const perle = halo([[0,'#ffffff'],[.22,'#fff8df'],[.54,'#d7e4ff56'],[1,'#c4daff00']], 48);
const poudre = halo([[0,'#fffdf3'],[.3,'#f8f6ffed'],[.6,'#d6e4ff94'],[1,'#c6daff00']], 24);
const filet = halo([[0,'#fffde6'],[.18,'#fff6d8dd'],[.64,'#ffd9a358'],[1,'#ffdcac00']], 48);
function ajuster() {
if (detruit) return;
const largeur = fond.clientWidth || W;
const ratio = Math.min(1, largeur * (window.devicePixelRatio || 1) / W);
const w = Math.max(1, Math.round(W * ratio)), h = Math.max(1, Math.round(H * ratio));
echelleGrain = Math.min(1.7, Math.sqrt(W/w));
for (const ctx of couches) {
if (ctx.canvas.width !== w) ctx.canvas.width = w;
if (ctx.canvas.height !== h) ctx.canvas.height = h;
ctx.setTransform(w / W, 0, 0, h / H, 0, 0);
}
if (actif||nuit||window.atmosphereStellarae?.force) peindre(temps);
}
function flamme(x, base, hauteur, t, graine) {
const ctx = arriere;
const souffle = sin(t*2.7) * .43 + sin(t*1.43 + graine) * .57;
const vif = sin(t*9.8 + graine + sin(t*2.5))*0.47 +
sin(t*15.3 + graine*4.3)*.29 + cos(t*23.7 + graine)*.16 + sin(t*32.1)*.08;
const intensite = .54 + .34*vif + .12*souffle;
const ecart = 3.25*souffle + 2.35*vif;
const h = hauteur * (.91 + .12*vif + .07*souffle);
const centre = base - .38*h;
poser(ctx, ambre, x, centre + 17, 114,145, .045 + .17*intensite);
poser(ctx, ambre, x + ecart, centre, 40,57, .16 + .34*intensite);
poser(ctx, or, x, base + 14, 33,9, .09 + .24*intensite);
ctx.save();
ctx.translate(x,base);
const a = 6.35 + vif*.9;
ctx.globalAlpha = .56;
ctx.fillStyle = '#ffae25';
ctx.beginPath();
ctx.moveTo(-2,1);
ctx.bezierCurveTo(-a*1.8,-h*.19,ecart-2,-h*.58,ecart,-h*1.09);
ctx.bezierCurveTo(ecart+1,-h*.68,a*2,-h*.24,3,1);
ctx.quadraticCurveTo(0,-9,-2,1);
ctx.fill();
ctx.globalAlpha = .81 + .16*intensite;
ctx.fillStyle = '#fff6cb';
ctx.beginPath();
ctx.moveTo(-2,-2);
ctx.bezierCurveTo(-a*1.38,-h*.26,ecart-.7,-h*.56,ecart*.76,-h*.85);
ctx.bezierCurveTo(ecart+2,-h*.5,a*1.38,-h*.34,2,-2);
ctx.quadraticCurveTo(-.5,-13,-2,-2);
ctx.fill();
poser(ctx, perle, ecart*.32, -h*.35, 5, h*.33, .66);
ctx.restore();
return intensite;
}
function eclat(ctx,x,y,r,angle,force) {
poser(ctx, or, x,y, r*1.57,r*1.57,force*.67);
ctx.save();
ctx.translate(x,y);
ctx.rotate(angle);
poser(ctx, filet, 0,0, r*1.65,1.1,force);
poser(ctx, filet, 0,0, 1,r,force*.83);
poser(ctx, perle, 0,0, r*.34,r*.34,force);
ctx.restore();
}
function peindre(t) {
arriere.clearRect(0,0,901,673);
arriere.clearRect(0,673,1360,H-673);
if(!nuit)nuit=window.creerNuit();
const flux=nuit(arriere,t+dureeSalon,villeX,villeY,null,tapisLunaire);
if(gestuelle)presence(t-attente,flux);
clairDeLune(arriere,t,flux);
devant.clearRect(411,336,919,550);
arriere.save();
arriere.translate(tableX,tableY);
const feu1 = flamme(43,314,53,t,0.71);
const feu2 = flamme(111.6,474,50,t,3.98);
window.eclairerOmbres?.(flux,.26*feu1+.74*feu2);
poser(arriere, ambre, 76,360, 132,197, feu1*.12);
poser(arriere, ambre, 84,552, 106,148, feu2*.19);
poser(arriere, or, 185,616, 28,7, feu2*.25);
poser(arriere, or, 312,720, 233,78, (feu1+feu2)*.054);
arriere.restore();
arriere.save();
arriere.translate(villeX,villeY);
veille(arriere,t);
for (let i=0; i<baies.length; i++) {
const [x,y,a,b] = baies[i];
const f = sin(t*(.76+(i%7)*.21)+x) * .49 +
cos(t*3.09+i*1.76) * .26 + sin(t*6.23+y) * .13 + sin(t*.44+x)*.12;
const q = (.52+.47*f)**2;
poser(arriere, ambre, x,y, a*3.85,b*2.48, .045+.23*q);
poser(arriere, or, x,y, a*1.35,b*1.16, .05+.47*q);
}
const cielT=t+dureeSalon;
const etoile = .43 + .19*sin(cielT*1.67) + .09*cos(cielT*4.27) + .22*sin(cielT*.71)**8;
poser(arriere, or, 320,177, 42,46, etoile*.52);
eclat(arriere,320,177,18,-.03,etoile);
arriere.restore();
for (const p of poussieres) {
const q = (t / p.duree + p.phase) % 1;
const phi = p.phase * 17;
const x = p.x + (q-.5)*p.derive + sin(.67*t + phi)*6;
const y = p.y + (.5-q)*p.vitesse + cos(.48*t + phi)*5;
const alpha = p.eclat * sin(PI*q)**2 * (.83+.17*cos(t*2+phi));
const ctx = p.avant ? devant : arriere;
const r = p.taille * echelleGrain;
if (r > 1.45) poser(ctx,p.chaud ? or : perle,x,y,r*3.2,r*3.2,alpha*.19);
poser(ctx,p.chaud ? or : poudre,x,y,r,r*.91,alpha);
}
const phase = t % 33.65;
for (const [debut,x,y,r,angle,duree] of reflets) {
const q = (phase-debut)/duree;
if (q<=0 || q>=1) continue;
const force = sin(q*PI)**3;
eclat(devant, x + (q-.5)*1.8, y, r*(.72+.42*force), angle, force*.89);
}
arriere.globalAlpha = devant.globalAlpha = 1;
}
function avancer(stamp) {
if (!actif) return;
const delta = stamp - dernier;
if (delta >= pas) {
const reste = delta % pas;
dernier = stamp - reste;
temps += Math.min(100, delta - reste) / 1000;
if(!recadrage)peindre(temps);
}
recadrage=0;
animation = requestAnimationFrame(avancer);
}
function activer(valeur) {
if (detruit || Boolean(valeur) === actif) return;
actif = Boolean(valeur);
if (actif) {
dernier = performance.now();
ajuster();
animation = requestAnimationFrame(avancer);
} else {
cancelAnimationFrame(animation);
}
}
const preferenceTapis=matchMedia('(prefers-reduced-motion: reduce)');
preferenceTapis.addEventListener?.('change',ajuster);
const observateur = typeof ResizeObserver === 'function' ? new ResizeObserver(ajuster) : null;
for (const ctx of couches) ctx.canvas.style.pointerEvents = 'none';
observateur?.observe(fond);
ajuster();
return {
activer,
salon,
gestes(activerGestes){
if(gestuelle===activerGestes)return;
if(activerGestes)attente+=temps-repos;
else repos=temps;
gestuelle=activerGestes;
},
recaler(vx,vy,bx,by) {
if(vx===villeX&&vy===villeY&&bx===tableX&&by===tableY)return;
villeX=vx;villeY=vy;tableX=bx;tableY=by;
if(nuit){peindre(temps);recadrage=1}
},
detruire() {
activer(false);
preferenceTapis.removeEventListener?.('change',ajuster);
detruit = true;
observateur?.disconnect();
}
};
};
})();
;
(() => {
'use strict';
const W=1672, H=941;
const ouverture=`
M202.5 265 Q223 240 227 200 Q230 177 241 158
Q256 136 260 136 L282 115.5 Q326 102 371 96 Q390 92 405 100
Q397 73 400 48 Q412 28 451 21 Q505 20 565 34 L573 60
Q576 50 593 40 Q639 47 678 60 L787.5 194
L792 387.4 L658.5 546.8 L372 548.4 L202.5 357 Z`;
const horizon=`
M164 390 L228 378 L254 382 L255.5 355 L265 344 L266 336 L268 336 L269 344
L277.8 355 L278.6 389 L284 389 L284 381 L294.8 380
L299 340 L304 291 L310.5 233 L311.5 216 L314 217 L314.2 207 L316.6 206
L318.5 186 L314 191 L314 186 L304 193 L314 181 L306 181 L311 178.4
L293.5 176 L311 175 L308 172 L313 174 L301.5 158 L316 171
L318.5 161 L319.6 117 L321 116 L322 166 L324 166 L324 171
L336.7 163 L329 173.5 L332 173.6 L329.3 177 L345.7 180.5
L339 182 L327.6 181.7 L330 184.2 L326 183 L335.5 196
L324.1 186 L325 191 L322.4 189 L322.4 201 L324.5 202
L325 208 L327 207 L327 218 L330.4 216 L330 233 L329 237 L331.6 235
L335 311 L341 380 L345 380 L345 377 L348 377 L348 381 L355 381
L355 392 L368 393 L369.2 361 L377.3 351 L378 344 L380 344 L380.5 351
L389 362 L389 395 L392 395 L394 417 L411 419 L414 406 L416 418
L430 419 L468 422 L468 417 L475 414 L464 391.6
L492 371.5 Q511 366 531 366 L530.5 359 L544 357.5 L537 316.8 L539 314.4
L610 323 L607 308 L615.3 306 L614.7 296 L627 289 L624.6 271.4 L626 269.7
L686.8 281.5 Q731 240.8 790 217 L824 204 V580 H164 Z`;
const ajours=`
M282 94.8 Q298 64 324.5 25.8 L345.8 34.1 Q310.8 66 284 94.8 Z
M299.2 97.9 Q324 70 357.5 43.8 L386.7 52.8 Q385.7 69 389.6 84.4
Q358.4 81.6 299.2 97.9 Z
M331 13.5 L339.5 -1 342 2 345.6 19 Z M353.6 2 374 4 356.6 20 Z
M366.4 32.6 L387.3 11 402.7 15.5 401 29 397 31 391 38.8 Z
M412 15 414 10 439 11.6 416 21 Z M418 -2 H441 L442 6 418 3 Z
M459.6 6.7 L467 -2 H536 L556.5 11 556 19.3 Q498 7 459.6 6.7 Z
M566 12 L574 -2 596 -2 604.5 20.7 591.6 29.8 576 28.7 575 24 570 23 Z
M609 -1 618 0 625 8 614 12 Z M615 24 L633.7 18 Q647 26 657 41.5 L615 32 Z
M242 0 H260 L243 12 Z M242.7 43 L248 22 277 8 Z
M300 28 L306.7 19 310.5 19.5 303 34 Z M285 54 290 43 295 42 288 59 Z
M274 54 283 44 281 52 Z M245 83 261 69 258 82 Z M274 79 277 69 282 69 Z
M227 101 232 95 252 97 245 106 233 108 Z M244 118 251 108 262 100 253 117 Z
M216 132 220 119 227 138 Z M227 122 232 118 233 132 Z
M236 141 240 122 251 119 Z M209 152 215 150 227 153 224 167 215 177 Z
M202.5 243.5 L203 206 212 193 215.7 204 Q215 228 202.5 243.5 Z
M164 318 180.5 282 181 333 Z M162 246 167 240 180 260 164 264 Z
M707 7 709 1 720 6 725 22 717 19 Z M724 6 736 15 727 20 Z
M720 36 726 34 734 37 737 53 Z M745 22 753 20 760 36 747 30 Z
M767 17 783 23 771 33 Z M791.8 35 Q802 43 804 55 L793 58 Z
M799 19.5 L825 34 828 41 808 35 Z M749 59 759 55 762 65 756 71 Z
M792 85 793 65 812 75 807 85 Z M772 81 778 78 786 89 786 92 Z
M775.5 103 L811 119 792 124 Z M811 92 815 84 822 106 Z
M802 139 821 133 815 155 Z M838 52 865 76 853 79 Z
M836 68 848 84 836 99 Z M844 111 854 96 865 92 877 95 863 107 Z
M853 125 875 117 879 143 Z M842 135 870 154 859 159 Z
M832 173 836 141 848 165 Z M838 178 848 171 853 182 Z
M872 176 875 162 891 189 882 190 Z M840 202 L875 208 857 232 Z
M832 216 846 241 833 251 Z`;
window.fenetrePeinte={ouverture,horizon,ajours};
const plateau=`
M-10 663 Q102 661 190 658 V649 L230 643 L240 642 L277 640 L318 648
V665 Q332 657 360 658 Q421 662 445.5 652.5 L449 657 L461 665
L464 663.5 L492 681 L515 696.3 L658.7 732 L661 734.4 V757.6 L651 762
V790 L646.2 792.6 V798 L654 795 V815 L640.5 821 L636 947 H-10 Z`;
const horsPlateau=new Path2D(plateau);
horsPlateau.rect(-32,-32,W+64,H+64);
window.fenetrePeinte.horsBureau=(ctx,x,y)=>{
ctx.translate(x,y);
ctx.clip(horsPlateau,'evenodd');
ctx.translate(-x,-y);
};
const chandelles=`
M-5 452 L9 454 L14 430 Q9 434 10 427 L15 417 L15 408 L10.5 408
Q15 400 14 391 L10 391 L16 357 L8.5 355 L13 343 L12 321 Q14 310 23 313 L37.5 318
C25 295 40 280 41.7 250 Q43 244 45 250 C46 270 61 292 47.6 320
Q55 323 62 319 Q71 318 69.5 334 L73 359 Q73 366 68 367
L68 380 Q77 396 66 399 L64 397 L65 407 L68 423 L64 423 L64 447
L68 456 L85 457 L82 466 L73 468 L61 479 L61 495 L52 506 L51 519
Q66 531 63 540 L54 553 Q46 601 54 636 L62 644 L62 655 L53 661 L56 686
H14 L21 662 L11 653 L12 642 L19 636 Q27 592 21 555
L13 541 Q9 532 25 521 L26 506 Q14 502 15 484 L12 475 L-5 465 Z
M86 682 L85 670 L97 663 L99 639 L90 632 L90 625 L95 618 L93 590
L91 589 Q91 640 81 619 L83 594 L80 588 Q80 601 71.5 596
L73 581 Q74 574 83 574 L87 549 Q80 550 84 538 L88 517 L83 518
Q87 500 86 485 Q87 473 95 476 L106.6 477
C96 453 109 437 111 410 L113 408 C117 433 130 458 116 479
L129 477 Q137 477 135 493 L138.5 526 L133 530 L136 550 L132 553
L136 564 L134 573 L138 579 Q149 580 142 592 L138 591
Q140 611 131 610 L132 627 Q141 638 131 647 L129 646 L133 680 Z
M87 627 Q92 638 87 645 Q82 639 87 627 Z`;
const fleau=`
M224 651 L239 634 Q231 623 239.8 616 L239.8 528 L235 521 L188 514
L182 514 L170.5 511 L170.5 502 L182 503 L187 505 L235 508 L241 504
L242 493 Q236 488 245 475 L246 470 L250 470 Q261 484 254 492
L254 499 L259 504 L259 510 L318 518 L318 526 L259 522 L253 535
L253 616 Q263 622 255 629 L254 635 L267 646 V654 Z
M141 617 Q142 604 149 606 L151 610 Q182 604 211 610
L212 606 Q220 606 220 617 Q184 649 141 617 Z
M274 614 Q275 603 282 604 L282 608 Q308 602 336 608
L336 604 Q343 603 344 614 Q310 644 274 614 Z`;
const chaines=`M181 512 L177 516 L181 526 L185 516 Z
M184 524 L181 528 L177 532 M181 523 L145 615 M181 523 L181 614 M181 523 L217 615
M306 523 Q304 534 309 537 Q315 534 313 522
M309 536 L278 613 M309 536 L308 614 M309 536 L341 613`;
function surface(w,h){
const c=document.createElement('canvas');
c.width=w;c.height=h;
return c.getContext('2d');
}
function positionner(parent,ctx,id,u,v){
const c=ctx.canvas;
c.id=id;
Object.assign(c.style,{left:100*u/W+'%',top:100*v/H+'%',
width:100*c.width/W+'%',height:100*c.height/H+'%'});
parent.append(c);
}
function prolonger(ctx,dernierPas){
const {width:w,height:h}=ctx.canvas, copie=surface(w,h);
ctx.save();ctx.globalCompositeOperation='destination-over';
for(let d=1;d<=dernierPas;d*=2){
copie.globalCompositeOperation='copy';copie.drawImage(ctx.canvas,0,0);
for(const [a,b] of [[0,-1],[0,1],[1,0],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]])
ctx.drawImage(copie.canvas,a*d,b*d);
}
ctx.restore();
copie.canvas.width=0;
}
function decouper(ctx,forme,creux=false,trait=0){
ctx.save();ctx.globalCompositeOperation=creux?'destination-out':'destination-in';
ctx.fill(forme);
if(trait){
ctx.globalCompositeOperation='destination-out';
ctx.lineWidth=trait;ctx.lineJoin='round';ctx.stroke(forme);
}
ctx.restore();
}
function paysage(source,baie){
const x=164,y=0,w=660,h=581;
const vue=surface(w,h), ciel=surface(w,h);
vue.drawImage(source,-x,-y);
vue.save();vue.translate(-x,-y);
decouper(vue,new Path2D(ouverture),false,3.8);
vue.restore();
prolonger(vue,8);
ciel.drawImage(vue.canvas,0,0);
const ligne=new Path2D(horizon);
ciel.save();ciel.translate(-x,-y);decouper(ciel,ligne,true,3.2);ciel.restore();
prolonger(ciel,4);
vue.translate(-x,-y);decouper(vue,ligne);
positionner(baie,ciel,'ciel',x,y);
positionner(baie,vue,'toits',x,y);
return [ciel.canvas,vue.canvas];
}
function premierPlan(source,groupe){
const x=0,y=220,w=680,h=H-y;
const table=surface(w,h), mur=surface(w,h), masque=surface(w,h);
masque.translate(-x,-y);
masque.lineJoin=masque.lineCap='round';
for(const trace of [plateau,chandelles,fleau]){
const forme=new Path2D(trace);
masque.fill(forme);masque.lineWidth=1.5;masque.stroke(forme);
}
masque.lineWidth=5.4;masque.stroke(new Path2D(chaines));
table.drawImage(source,-x,-y);
table.globalCompositeOperation='destination-in';table.drawImage(masque.canvas,0,0);
mur.drawImage(source,-x,-y);
mur.globalCompositeOperation='destination-out';
mur.drawImage(masque.canvas,0,0);
for(const [a,b] of [[2,0],[-2,0],[0,2],[0,-2]])mur.drawImage(masque.canvas,a,b);
mur.globalCompositeOperation='source-over';prolonger(mur,8);
masque.canvas.width=0;
const bord=surface(w+6,h+4);
bord.drawImage(table.canvas,6,0);
bord.drawImage(table.canvas,0,0,1,h,0,0,6,h);
bord.drawImage(bord.canvas,0,h-1,w+6,1,0,h,w+6,4);
table.canvas.width=0;
positionner(groupe,mur,'arriereBureau',x,y);
window.fenetrePeinte.fondBureau={toile:mur.canvas,x,y};
positionner(groupe,bord,'bureau',x-6,y);
return bord.canvas;
}
window.creerParallaxe=function(source,plans){
const baie=document.getElementById('baie'), bord=document.getElementById('ouverture');
bord.setAttribute('d',ouverture);bord.setAttribute('transform','scale('+(1/W)+' '+(1/H)+')');
let couches=null;
function bouger(plan,x,y){
plan.style.transform='translate3d('+(100*x/plan.width)+'%,'+(100*y/plan.height)+'%,0)';
}
function preparer(){
if(couches||!source.naturalWidth)return;
couches=paysage(source,baie);
couches.push(premierPlan(source,plans));
}
function enAttente(){
if(!matchMedia('(min-width:681px) and (any-pointer:fine)').matches||
matchMedia('(prefers-reduced-motion:reduce)').matches)return;
if('requestIdleCallback' in window)window.requestIdleCallback(preparer);
else setTimeout(preparer,100);
}
if(source.complete)enAttente();
else source.addEventListener('load',enAttente,{once:true});
return function placer(dx,dy,procheX,procheY){
if((dx===0&&dy===0)||!source.naturalWidth){
plans.hidden=true;
return;
}
preparer();
const [ciel,toits,bureau]=couches;
bouger(ciel,dx*.32,dy*.32);
bouger(toits,dx,dy);
bouger(bureau,procheX,procheY);
plans.hidden=false;
};
};
})();
;
'use strict';
window.creerPinceau=function(v,app){
let raf=0, fond=null, transition=null, empreinte=null;
const taille=1000, pi=Math.PI;
function hasard(seed){return ()=>((seed=seed*16807%2147483647)/2147483647)}
function matiere(){
if(fond)return fond;
const toile=document.createElement('canvas');
toile.width=toile.height=taille;
const g=toile.getContext('2d'), r=hasard(180712);
const od=(n)=>n*(r()-.5);
function brosse(x,y,xx,yy,ep,c,c2,courbe=0,sec=70,force=1){
const l=Math.hypot(xx-x,yy-y);
g.save();g.translate(x,y);g.rotate(Math.atan2(yy-y,xx-x));
g.globalAlpha=force;g.fillStyle=c;g.beginPath();
g.moveTo(0,-ep*.35);g.quadraticCurveTo(l*.43,courbe-ep*.64,l,-ep*.39);
g.lineTo(l+od(sec*.5),ep*.35);
g.quadraticCurveTo(l*.4,courbe+ep*.67,0,ep*.39);
g.closePath();g.fill();
const n=Math.floor(35+Math.min(ep*1.7,210));
for(let i=0;i<n;i++){
let a=od(1),k=ep*a,f=1-Math.abs(a),t=od(sec)+Math.sin(a*22)*sec*.28,fin=l+od(sec)+Math.cos(a*26)*sec*.3;
if(i%9===0){fin+=r()*sec*.73;t-=r()*sec*.76}
const finSec=i%6===0;
g.strokeStyle=finSec?c2:c;
g.lineWidth=finSec?.4+r()*2.2:1.1+r()*Math.min(ep*.12,11);
g.globalAlpha=force*(finSec?.05+r()*.26:.22+r()*.66);
g.beginPath();g.moveTo(t,k*.92+od(ep*.056));
g.quadraticCurveTo(l*.42,courbe+k*1.24+od(ep*.05),fin,k*.93+od(ep*.075));
g.stroke();
}
g.restore();
}
brosse(118,283,876,88,77,'#7c1d19','#d4924e',-31,97,.95);
brosse(85,744,891,573,206,'#2c1314','#b84920',32,108);
brosse(167,922,889,767,94,'#841d16','#fa9961',12,82,.89);
brosse(143,192,786,131,129,'#1c1517','#ac864d',3,90);
brosse(847,175,125,367,211,'#151116','#936e59',-13,83);
brosse(170,460,884,233,200,'#100e11','#695143',5,89);
brosse(851,392,123,585,237,'#0e0d10','#403032',-17,104);
brosse(118,728,869,492,218,'#0e0e10','#453231',-40,83);
brosse(886,633,133,792,175,'#131113','#593829',-8,86);
brosse(165,840,834,714,170,'#100e11','#654333',25,71);
brosse(212,895,856,822,107,'#171315','#775442',-8,86);
brosse(805,875,275,897,77,'#0c0b0e','#8d6948',14,63);
g.save();g.globalCompositeOperation='source-atop';
const voile=g.createRadialGradient(491,420,72,508,482,439);
voile.addColorStop(0,'#0c0b0dfb');voile.addColorStop(.64,'#111013e8');voile.addColorStop(1,'#0f0d1100');
g.fillStyle=voile;g.fillRect(0,0,1000,1000);
const laque=g.createRadialGradient(633,175,4,577,218,360);
laque.addColorStop(0,'#85392045');laque.addColorStop(1,'#77270e00');
g.fillStyle=laque;g.fillRect(0,0,1000,610);
g.restore();
function rehaut(x,y,xx,yy,ep,courbe,tons){
const l=Math.hypot(xx-x,yy-y),arc=t=>4*courbe*t*(1-t);
g.save();g.translate(x,y);g.rotate(Math.atan2(yy-y,xx-x));
for(let i=0;i<102;i++){
const m=(r()+r()-1)*.84, sat=(1-Math.abs(m));
const d=(r()**3)*.52+od(.21)+.16*m;
const f=1-(r()**2)*.34+od(.17)-.23*Math.abs(m);
if(f<=d)continue;
g.strokeStyle=tons[Math.floor(r()*tons.length)];
g.globalAlpha=(.16+.75*r())*sat;
g.lineWidth=.25+r()**3*ep*.144;
let deb=d;
for(let j=0;j<4&&deb<f;j++){
const fin=Math.min(f,deb+.05+r()**1.25*.83);
const h=t=>arc(t)+ep*m*(.42+.69*Math.sin(pi*t));
g.beginPath();g.moveTo(deb*l,h(deb));g.quadraticCurveTo((deb+fin)*.5*l,2*h((deb+fin)*.5)-.5*(h(deb)+h(fin))+od(2.4),fin*l,h(fin)+od(1));g.stroke();
deb=fin+r()**3*.08;
}
}
for(let i=0;i<185;i++){
const t=r(),u=arc(t)+od(ep*2.9),z=.53+r()**4*3.3;
g.fillStyle=tons[i%tons.length];g.globalAlpha=.24+.72*r();
g.beginPath();g.ellipse(t*l,u,z*1.35,z*.58,od(.79),0,2*pi);g.fill();
}
g.restore();
}
const or=['#fbdb88','#a56832','#efc679','#fff4ba','#48281b','#e39a42'];
const cinabre=['#c34220','#eb5532','#9d1c0c','#922210','#bd2f10'];
rehaut(148,130,705,49,22,-11,or);
rehaut(838,910,237,951,20,-7,or);
rehaut(118,642,149,328,14,-14,or);
rehaut(838,737,896,416,17,7,or);
rehaut(831,196,944,127,33,1,cinabre);
rehaut(161,765,66,853,39,-3,cinabre);
rehaut(834,180,941,129,8,-3,or);
rehaut(158,789,69,867,7,2,or);
for(let i=0;i<1480;i++){
const k=r(), angle=pi*2*r(),rad=343+od(90)+k*k*132;
const x=502+Math.cos(angle)*rad*1.04,y=504+Math.sin(angle)*rad*1.12;
if(x<14||y<21||x>980||y>980)continue;
const z=.4+Math.pow(r(),4)*3.1;
g.fillStyle=['#f6dda0','#c6863a','#fff3ba','#db6737','#e8bf72'][i%5];
g.globalAlpha=(.28+.67*r())*(1-k*.63);
g.beginPath();g.ellipse(x,y,z*(.8+r()),z*.56,-.58+od(.8),0,2*pi);g.fill();
}
g.globalAlpha=1;
fond=toile;return toile;
}
function tracer(t,from,to,b,phase){
const largeur=b.width,hauteur=b.height;
const x=from.x-b.left,y=from.y-b.top,dx=to.x-from.x,dy=to.y-from.y;
const l=Math.hypot(dx,dy),ii=dx<0?-1:1;
const r=hasard(1682),progres=Math.min(1,phase/.49);
const debut=Math.pow(Math.max(0,Math.min(1,(phase-.23)/.51)),1.54);
const fin=1-(1-progres)**1.56;
if(debut>=fin||l<1)return;
const ep=Math.min(l*.20,largeur*.071);
t.save();t.translate(x,y);t.rotate(Math.atan2(dy,dx));
const courbe=ii*Math.min(largeur*.052,l*.19);
const arc=u=>-4*courbe*u*(1-u);
function point(u,offset){return arc(u)+ep*offset*(.28+Math.sin(.78*pi*u))}
for(let j=0;j<127;j++){
const couleur=j<20?'#160f11':j<49?'#95251a':j<75?'#c88032':j%3?'#fff0b0':'#291119';
const offset=(r()-.58)*(j<20?1.18:j<49?.95:.87)+(j<49?0:-.18);
const a=debut+(fin-debut)*r()**3*.49;
const c=fin-(fin-debut)*(r()**1.12*(j<20?.34:.46)-(j%7===0?.12:0));
t.strokeStyle=couleur;t.globalAlpha=(.36+.51*r())*Math.min(1,Math.max(0,3.98*(.675-phase)));
t.lineWidth=j<20?ep*(.04+.117*r()):j<49?ep*(.015+.084*r()):.28+ep*.025*r()**2;
t.beginPath();t.moveTo(a*l,point(a,offset)+ep*.092*(r()-.5));
const milieu=(a+c)*.5,h=2*point(milieu,offset)-.5*(point(a,offset)+point(c,offset));
t.quadraticCurveTo(milieu*l,h+ep*.14*(r()-.5),c*l,point(c,offset)+ep*.11*(r()-.5));t.stroke();
}
for(let j=0;j<185;j++){
const u=r()*1.08,part=u-fin;
const z=.31+r()**5*ep*.035,w=arc(u)+(r()-.58)*ep*(1.16+u*.88);
if(u<debut||part>.12)continue;
t.fillStyle=j%3?'#ffe9a1':'#de6a27';
t.globalAlpha=Math.min(1,Math.max(0,.84-2.6*part))*Math.min(1,(.83-phase)*2.6);
t.beginPath();t.ellipse(u*l,w,z*1.98,z*.72,0,0,2*pi);t.fill();
}
t.restore();
}
function effacer(){
cancelAnimationFrame(raf);raf=0;
transition?.cancel();empreinte?.cancel();
const c=v.querySelector('.v-jete');
if(c)c.hidden=true;
}
function peindre(fiche,bouton,suite,immobile){
effacer();
const paint=matiere(), canvas=fiche.querySelector('.v-gouache'), jete=v.querySelector('.v-jete');
const premier=canvas.width!==taille;
if(premier)canvas.width=canvas.height=taille;
const g=canvas.getContext('2d');
const fixe=()=>{g.clearRect(0,0,taille,taille);g.drawImage(paint,0,0)};
if(immobile||!bouton){fixe();return}
const contenu=fiche.querySelector('article'), icone=fiche.querySelector('.v-embleme');
const pos=el=>{const b=el.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}};
const from=pos(bouton),to=pos(fiche),final=pos(icone);
const b=v.getBoundingClientRect(), verso=canvas.getBoundingClientRect();
const dx=from.x-to.x,dy=from.y-to.y;
const tps=suite?446:568;
const pr=Math.min(1.7,devicePixelRatio||1,2050/b.width,1850/b.height);
jete.hidden=false;jete.width=Math.round(b.width*pr);jete.height=Math.round(b.height*pr);
const t=jete.getContext('2d');
t.scale(pr,pr);
const angle=Math.atan2(-dy/verso.height,-dx/verso.width);
const envers=dx>0?-1:1;
if(suite&&!premier)fixe();
if(contenu.animate){
transition=contenu.animate([{opacity:0,translate:(dx*.14)+'px '+(dy*.14)+'px'},{opacity:1,translate:'0px 0px'}],
{duration:tps*.54,delay:tps*.39,easing:'cubic-bezier(.13,.74,.15,1)',fill:'backwards'});
empreinte=icone.animate([{transform:'translate('+(from.x-final.x)*.35+'px,'+(from.y-final.y)*.35+'px) rotate('+(-22*envers)+'deg) scale(.46)'},{transform:'none'}],
{duration:tps*.56,delay:tps*.31,easing:'cubic-bezier(.13,.79,.19,1)',fill:'backwards'});
}
let debut;
function etape(maintenant){
if(!debut)debut=maintenant;
const p=Math.min(1,(maintenant-debut)/tps);
if(p>=1||!fiche.isConnected||app.classList.contains('fixe')){
fixe();jete.hidden=true;raf=0;return;
}
t.clearRect(0,0,b.width,b.height);
if(p<.75)tracer(t,from,to,b,p);
if(!suite||premier){
const av=Math.min(1,Math.max(0,(p-.135)/.705)),k=1-Math.pow(1-av,1.56);
const front=-750+1660*k;
g.clearRect(0,0,taille,taille);
g.save();g.translate(500,500);g.rotate(angle);g.beginPath();
g.moveTo(-810,-800);const r=hasard(578);
for(let y=-800;y<=800;y+=4){
const sec=33*Math.sin(y*.025)+18*Math.cos(y*.18)+r()**3*90;
g.lineTo(front+sec-.00036*y*y,y);
}
g.lineTo(-810,800);g.closePath();g.clip();g.rotate(-angle);g.translate(-500,-500);g.drawImage(paint,0,0);g.restore();
}
raf=requestAnimationFrame(etape);
}
raf=requestAnimationFrame(etape);
}
if('requestIdleCallback' in window)requestIdleCallback(()=>matiere(),{timeout:1700});
return {peindre,effacer};
};
;
;(()=>{
 'use strict';
 window.activationObjet=o=>{
  if(o.type==='vehicule')return 'bord';
  if(o.type==='familier'&&['compagnon','familier-compagnon'].includes(o.partenaire))return 'independant';
  if(o.type!=='autres'||o.id==='aventurier')return 'base';
  if(o.sousType==='respirateur')return 'terrain';
  return o.activation||({artefact:'combat',enchantement:'combat',sac:'usage','porte-bonheur':'usage'})[o.sousType]||'base';
 };
 const noms={faction:'Faction',slots:'Slots RP',points:'Points métier',rang:'Rang métier',bons:'Bons points',wysteria:'Accès à Wysteria',nord:'Accès au Grand Nord',specialisation:'Spécialisation',raciale:'Compétence raciale',capacites:'Capacités spéciales',malus:'Malus',informations:'Informations complémentaires',modifications:'Modifications d’inventaire'};
 window.voirProfil=()=>{
  const profil=window.INVENTAIRE.profil;
  if(!profil||document.getElementById('vp-infos'))return;
  const fiche=document.createElement('dialog');
  fiche.id='vp-infos';
  fiche.setAttribute('aria-labelledby','vp-nom');
  fiche.innerHTML='<header><span>Stellaraë &nbsp; ✦ &nbsp; Profil</span><h2 id="vp-nom"></h2><button type="button" aria-label="Fermer le profil" autofocus>×</button></header><dl tabindex="0"></dl>';
  fiche.querySelector('h2').textContent=window.INVENTAIRE.nom;
  const liste=fiche.querySelector('dl');
  for(const [cle,lib] of Object.entries(noms)){
   if(!profil[cle])continue;
   const ligne=document.createElement('div'),titre=document.createElement('dt'),valeur=document.createElement('dd');
   if(['specialisation','raciale','capacites','malus','informations','modifications'].includes(cle))ligne.className='vp-long';
   titre.textContent=lib;
   valeur.textContent=profil[cle];
   ligne.append(titre,valeur);
   liste.append(ligne);
  }
  if(!liste.childElementCount)return;
  fiche.querySelector('button').onclick=()=>fiche.close();
  fiche.onkeydown=e=>e.stopPropagation();
  fiche.onclick=e=>{
   e.stopPropagation();
   if(e.target!==fiche)return;
   const r=fiche.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)fiche.close();
  };
  fiche.onclose=()=>fiche.remove();
  document.getElementById('chambre').append(fiche);
  fiche.showModal();
 };
})();

'use strict';
window.creerVolet=function({esc,insigne,ico,star,signe,stats,valeur,preuve,nomsObjet,arm,ref,ornement,cadre,aBord}){
const retour='<button type="button" class="v-replier" data-replier aria-label="Refermer les détails" title="Refermer (Échap)">'+ico('fermer')+'</button>';
function base(){
return '<canvas class="v-jete" aria-hidden="true"></canvas>'+
'<aside id="volet-objet" aria-labelledby="titre-objet" inert aria-hidden="true">'+
'<canvas aria-hidden="true" class="v-gouache"></canvas>'+
'<div class="v-lecture" tabindex="0" role="region" aria-live="polite" aria-label="Détail de l’objet"></div>'+retour+
'<button data-suite aria-label="Lire la suite" hidden>'+ico('retour')+'</button></aside>';
}
function categorie(o){
const infos=[];
if(o.vide)infos.push(o.cat,'Libre');
else if(o.type==='armes')infos.push(o.nature,arm.emplacement(o));
else if(o.type==='vehicule')infos.push(o.nature,({terrestre:'Terrestre',marin:'Marin',volant:'Volant'})[o.milieu],o.placesVehicule?o.placesVehicule+(Number(o.placesVehicule)===1?' place':' places'):'');
else if(o.type==='familier')infos.push(o.categorie,o.nature);
else if(o.type==='autres')infos.push(o.categorie,o.sousType==='enchantement'&&o.ecole&&'Type · '+o.ecole,o.nature);
else infos.push(o.nature,'Protection');
const uniques=infos.filter((x,i)=>x&&!infos.slice(0,i).some(y=>y&&String(y).toLowerCase()===String(x).toLowerCase()));
return '<div class="v-type">'+uniques.map(x=>'<span>'+esc(x)+'</span>').join(star())+'</div>';
}
function conditions(o){
const statut=o.condition?'':cadre(o),uses=o.usages!=null;
const texte=uses?esc(o.usages)+(o.maximum!=null?' / '+esc(o.maximum):'')+' '+(Number(o.maximum??o.usages)>1?'usages restants':'usage restant'):'';
if(!statut&&!uses)return '';
return '<div class="rel-statut">'+(statut?'<span>'+esc(statut)+'</span>':'')+(uses?'<span class="'+(o.usages===0?'rel-epuise':'')+'">'+texte+'</span>':'')+'</div>';
}
function attributs(o){
const valeurs=o.bonus.map((n,i)=>n?'<div class="v-bonus'+(n<0?' v-malus':'')+'">'+signe(i)+
'<div><b>'+valeur(n)+'</b><span>'+stats[i]+'</span></div></div>':'').join('');
const vide=o.vide?'Aucun bonus':o.capacites?.length||cadre(o)||o.usages!=null?'':'Aucun bonus direct';
return (valeurs||vide?'<div class="v-effets">'+(valeurs||'<i>'+vide+'</i>')+'</div>':'')+conditions(o);
}
function regles(o){
let indications=[];
if(!o.vide&&o.type==='armes'){
const part=o.bonus.map((n,i)=>n?valeur(n/o.n)+' '+stats[i].toLowerCase():'').filter(Boolean).join(', ');
indications.push(o.n>1?(o.places===2?'Deux places':'Une place')+' par arme.'+(part?' Chaque exemplaire apporte '+part+'.':''):o.places===2?'Cette arme occupe deux emplacements.':'Cette arme occupe un emplacement.');
}
if(o.precision)indications.push(esc(o.precision));
return indications.length?'<p class="v-regles">'+indications.join(' ')+'</p>':'';
}
function pouvoirs(o){
return (o.capacites||[]).map(a=>'<section class="v-talent"><header>'+star()+'<h4>'+esc(a.nom)+'</h4>'+
(a.statut?'<span>'+esc(a.statut)+'</span>':'')+'</header><p>'+esc(a.texte)+'</p></section>').join('');
}
function sources(o){
if(o.vide)return '';
const lien=o.id==='aventurier'?ref(1,'Rôle de Smilodon'):ref(0,'Catalogue');
return '<footer class="v-origine">'+(o.condition?'<div class="v-action">'+trajet()+'</div>':'')+
(o.source?preuve(o):'')+'<div class="v-liens">'+lien+(o.condition?ref(2,'Combat'):'')+'</div></footer>';
}
function trajet(){
const bord=aBord();
return '<button class="v-trajet" data-toggle aria-pressed="'+bord+'">'+ico(bord?'bottes':'oeuf')+
'<span>'+(bord?'Revenir à pied':'Monter à bord')+'</span></button>';
}
function mesures(liste){
return liste.map((v,i)=>!v?'':'<span class="r-mesure'+(v<0?' r-malus':'')+'" title="'+stats[i]+'">'+
signe(i)+'<span class="r-sr">'+stats[i]+' </span>'+valeur(v)+'</span>').join('');
}
function choixArmes(armes,active){
const somme=stats.map((_,j)=>armes.reduce((n,a)=>n+a.bonus[j],0));
const rangees=armes.map((a,i)=>{
const actif=i===active;
const gains=mesures(a.bonus);
return '<button type="button" class="r-ligne" data-arme="'+i+'" aria-pressed="'+actif+'" aria-controls="r-detail">'+
'<span class="r-rang">'+esc(arm.plage(a).replaceAll(' ',''))+'</span>'+
'<span class="r-nom">'+nomsObjet(a)+'</span>'+
'<span class="r-chiffres'+(actif?' v-effets':'')+'">'+(gains||'—')+'</span></button>';
}).join('');
const cumul=armes.length>1?'<div class="r-cumul"><span>Total des armes</span><span class="r-chiffres">'+(mesures(somme)||'0')+'</span></div>':'';
const extra=arm.depassement?'<div class="r-exces">'+esc(arm.avertissement)+'</div>':'';
return '<div class="r-groupe" role="group" aria-label="Choisir une arme">'+
'<div class="r-intitule">'+star()+'<span>Armes équipées</span>'+star()+'</div>'+
'<div class="r-liste">'+rangees+'</div>'+cumul+extra+'</div>';
}
function valeurPlace(o){return o.places===2?'Deux places':'Une place'}
function detailArme(o){
const unitaire=o.bonus.map((v,i)=>v?valeur(v/o.n)+' '+stats[i].toLowerCase():'').filter(Boolean).join(', ');
const part=o.n>1&&unitaire?'<p class="v-regles">'+valeurPlace(o)+' · '+unitaire+' par arme</p>':'';
const quantite=part+(o.precision?'<p class="v-regles">'+esc(o.precision)+'</p>':'');
const desc=o.description?'<p class="v-recit">'+esc(o.description)+'</p>':'';
const image='<div class="v-embleme" aria-hidden="true">'+insigne(o.art,'v-gravure')+'</div>';
const titre='<h3 id="titre-objet"'+(o.nom.length>24?' class="v-long"':'')+'>'+nomsObjet(o)+'</h3>';
const navigation='<div class="r-outils"><button data-liste-armes>'+ico('retour')+' Armes</button><span class="r-chiffres">'+mesures(o.bonus)+'</span></div>';
return navigation+'<div class="v-haut">'+image+'<div class="v-titres">'+categorie(o)+titre+'</div></div>'+
quantite+pouvoirs(o)+desc+sources(o);
}
function listeLots(groupe){
const classes=new Map();
for(const o of groupe.pieces)classes.set(o.sousType,o.categorie);
const art={accessoire:'joyau',sceau:'sceau',artefact:'artefact',enchantement:'enchantement','porte-bonheur':'bracelet','objet-special':'reliques',sac:'sac',respirateur:'respirateur'};
const ordre=[...classes.keys()];
const options=['',...ordre].map(k=>{
const nom=classes.get(k)||'Tout';
return '<button type="button" data-famille="'+esc(k)+'" aria-label="'+esc(nom)+'" title="'+esc(nom)+'" aria-pressed="'+(k===groupe.filtre)+'">'+(k?insigne(art[k]||'reliques','rel-icone'):'Tout')+'</button>';
}).join('');
const filtres=ordre.length>1?'<div class="rel-filtres" role="group" aria-label="Filtrer par catégorie">'+options+'</div>':'';
const lignes=groupe.pieces.map((o,i)=>{
const actif=groupe.lu===i;
return '<button type="button" class="r-ligne" data-lot="'+i+'" aria-pressed="'+actif+'" aria-controls="r-detail"'+(groupe.filtre&&o.sousType!==groupe.filtre?' hidden':'')+'>'+
insigne(o.art,'rel-icone')+'<span class="r-nom">'+nomsObjet(o)+'</span><span class="rel-cat">'+esc(o.categorie)+'</span></button>';
}).join('');
return '<div class="r-groupe rel-groupe" role="group" aria-label="Choisir un objet">'+
'<div class="r-intitule">'+star()+'<span>'+esc(classes.get(groupe.filtre)||groupe.cat)+'</span>'+star()+'</div>'+filtres+'<div class="r-liste">'+lignes+'</div></div>';
}
function detail(o,groupe){
if(o.type==='armes'&&groupe.pieces.length>1)return detailArme(o);
const multiple=groupe.pieces?.length>1;
const recit=o.description||(o.vide?'Cet emplacement est libre.':'');
const image='<div class="v-embleme" aria-hidden="true">'+insigne(o.art,'v-gravure')+'</div>';
const titre='<h3 id="titre-objet"'+(o.nom.length>(multiple?24:31)?' class="v-long"':'')+'>'+nomsObjet(o)+'</h3>';
const face='<div class="v-haut">'+image+'<div class="v-titres">'+categorie(o)+titre+'</div></div>';
const description=recit?'<p class="v-recit">'+esc(recit)+'</p>':'';
const navigation=multiple?'<div class="r-outils"><button data-liste-lots>'+ico('retour')+groupe.cat+'</button></div>':'';
return navigation+face+attributs(o)+regles(o)+pouvoirs(o)+description+sources(o);
}
function situer(aside){
const liste=aside.querySelector('.rel-groupe .r-liste'),b=liste?.querySelector('[aria-pressed=true]');
if(!b||liste.scrollHeight<=liste.clientHeight+1)return;
const r=b.getBoundingClientRect(),t=liste.getBoundingClientRect();
if(r.top<t.top)liste.scrollTop+=r.top-t.top;
if(r.bottom>t.bottom)liste.scrollTop+=r.bottom-t.bottom;
}
function changer(aside,o,groupe,calme,filtrer){
const fiche=aside.querySelector('#r-detail');
if(!fiche)return;
for(const b of aside.querySelectorAll('.r-ligne')){
const i=Number(b.dataset.arme??b.dataset.lot);
const actif=i===groupe.lu;
b.setAttribute('aria-pressed',String(actif));
b.querySelector('.r-chiffres')?.classList.toggle('v-effets',actif);
if(filtrer)b.hidden=!!groupe.filtre&&groupe.pieces[i].sousType!==groupe.filtre;
}
if(filtrer){
aside.querySelector('.rel-groupe .r-intitule span').textContent=groupe.filtre?o.categorie:groupe.cat;
for(const b of aside.querySelectorAll('[data-famille]'))b.setAttribute('aria-pressed',String(b.dataset.famille===groupe.filtre));
aside.querySelector('.v-lecture').scrollTop=0;
}
fiche.innerHTML=detail(o,groupe);
ajuster(aside);
if(!calme&&fiche.animate&&!matchMedia('(max-width:760px)').matches){
for(const a of fiche.getAnimations())a.cancel();
fiche.animate([{opacity:.06,translate:'0 .35em'},{opacity:1,translate:'0 0'}],{duration:218,easing:'ease-out'});
}
}
function dessiner(aside,o,groupe){
const zone=aside.querySelector('.v-lecture'),liste=groupe.pieces;
if(liste?.length>1){
const armes=groupe.type==='armes';
const sommaire=armes?choixArmes(liste,groupe.lu):listeLots(groupe);
zone.innerHTML='<article class="v-fiche r-fiche" data-'+(armes?'armes':'lots')+'="'+liste.length+'">'+sommaire+
'<section id="r-detail" aria-live="polite">'+detail(o,groupe)+'</section></article>';
}else zone.innerHTML='<article class="v-fiche'+(o.vide?' v-libre':'')+' '+((o.capacites||[]).length||o.condition?'v-ample':'')+'">'+detail(o,groupe)+'</article>';
zone.scrollTop=0;
zone.onscroll=()=>indicateur(aside);
}
function indicateur(aside){
const z=aside.querySelector('.v-lecture'),b=aside.querySelector('[data-suite]');
b.hidden=z.scrollHeight-z.scrollTop-z.clientHeight<4;
aside.classList.toggle('suite',!b.hidden);
}
function ajuster(aside){
const z=aside.querySelector('.v-lecture');
z.classList.remove('v-court','v-serre');
if(z.scrollHeight-z.clientHeight>2)z.classList.add('v-court');
if(z.scrollHeight-z.clientHeight>2)z.classList.add('v-serre');
indicateur(aside);
situer(aside);
}
return {base,dessiner,trajet,ajuster,changer};
};
;
'use strict';
window.creerInsignes=function({app,ton,panneau,quitterSurvol,recentrer}){
const $=id=>document.getElementById(id), d=window.INVENTAIRE,
v=$('visions'),menu=$('commandes'),dialog=$('examen');
const esc=x=>String(x??'').replace(/[<>"'&]/g,k=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[k]));
const arm=window.ARMEMENT;
const stats=['Vitalité','Vitesse','Dégâts'];
const sources=['t63-liste-des-equipements-disponibles','t1381-liste-des-roles-vacants-rp','t3635-memo-explication-des-effets-en-combat'];
const ref=(num,txt)=>'<a class="source" target="_blank" rel="noopener noreferrer" href="https://www.lemondededuralas.org/'+sources[num]+'">'+txt+'</a>';
const qty=o=>Math.max(1,Math.trunc(+o.quantite||1));
const types={casque:['Casque','casque'],armure:['Armure','penderie'],bottes:['Bottes','bottes'],familier:['Partenaire','chat'],armes:['Armes','armes'],autres:['Accessoire','sceau'],vehicule:['Véhicule','oeuf']};
const partenaires={familier:['Familier','chat'],monture:['Monture','monture'],compagnon:['Compagnon','compagnon'],'familier-compagnon':['Familier-compagnon','compagnon']};
const reliques={accessoire:['Accessoire','joyau'],artefact:['Artefact','artefact'],'porte-bonheur':['Porte-bonheur','bracelet'],enchantement:['Enchantement','enchantement'],sceau:['Sceau','sceau'],'objet-special':['Objet spécial','reliques'],respirateur:['Respirateur','respirateur'],sac:['Sac à dos','sac']};
const expedition=o=>o.sousType==='sac'||o.sousType==='respirateur';
const situations={independant:'Caractéristiques du partenaire',bord:'À bord uniquement',terrain:'Selon le terrain',usage:'À l’utilisation',combat:'Début de combat'};
const cadre=o=>o.vide?'':situations[window.activationObjet(o)]||'';
function preparer(o,type,rang){
const [label,art]=types[type],n=qty(o);
const sousType=o.sousType||(o.id==='aventurier'?'sceau':'accessoire');
const [categorie,defaut]=type==='familier'&&o.nom?partenaires[o.partenaire]||partenaires.familier:type==='autres'?reliques[sousType]||reliques.accessoire:[label,art];
const cat=type==='armes'?arm.designation(o):label;
return {...o,n,cat,categorie,sousType,rang,art:type==='armes'?arm.art(o):o.art||defaut,type,vide:!o.nom,nature:o.nature||categorie,
nom:(n>1&&o.pluriel?o.pluriel:o.nom)||'Emplacement libre',
bonus:(o.bonus||[0,0,0]).map(b=>b*n),source:/^https?:\/\//i.test(o.source)?o.source:''};
}
const inventaire=Object.keys(types).flatMap(type=>(type==='armes'?arm.armes:d[type]||[]).map((o,i)=>preparer(o,type,i)));
const pieces=type=>inventaire.filter(o=>o.type===type);
const simple=type=>pieces(type)[0]||preparer({},type,0);
const armes=pieces('armes'),autres=pieces('autres');
function groupe(type,cat,liste,libre,description){
return {type,cat,categorie:cat,art:type,nature:cat,nom:libre,description,pieces:liste,lu:0,filtre:'',vide:!liste.length,n:1,bonus:[0,0,0]};
}
const ratelier=groupe('armes','Armes',armes,'Aucune arme','Aucune arme équipée.');
const objets=[...['casque','armure','bottes','familier'].map(simple),ratelier,
groupe('reliques','Reliques',autres.filter(o=>!expedition(o)),'Aucune relique','Aucune relique équipée.'),
groupe('expedition','Expédition',autres.filter(expedition),'Emplacement libre','Aucun sac à dos ni respirateur équipé.'),simple('vehicule')];
const placeArmes=objets.indexOf(ratelier);
const courant=()=>objets[sel].pieces?.[objets[sel].lu]||objets[sel];
const premierePiece=Math.max(0,objets.findIndex(o=>!o.vide));
let sel=premierePiece,origine=null,vehicule=false;
const aVehicule=inventaire.some(o=>o.type==='vehicule'&&o.condition);
const insigne=(id,classe='gravure')=>'<svg aria-hidden="true" class="'+classe+'" viewBox="0 0 100 100"><use href="#art-'+esc(id)+'"/></svg>';
const ico=id=>'<svg aria-hidden="true" class="icone"><use href="#i-'+id+'"/></svg>';
const star=()=>ico('etoile');
const valeur=(v,plus=true)=>v<0?'−'+Math.abs(v):plus?'+'+v:v;
const plume=[
'M25 47L7 29L10 34C-7 18 2 0 15 4Q22 5 25 13C33 -2 48 3 48 15L46 12Q50 22 38 32L43 25L27 43L32 39Z M9 10Q3 16 13 27L9 19L13 22Q9 15 16 9Z M36 9L40 13L38 8Z M28 11L23 22L17 23L23 25L26 38L29 25L36 22L29 21Z',
'M1 49Q8 33 32 17Q21 23 11 33Q17 12 30 9L25 15Q30 8 41 6L38 8L49 2L42 18L32 22L42 20L37 27L29 30L34 30Q29 36 15 36L12 36L20 27L11 37Z M1 49Q20 21 41 11Q30 17 2 49Z M16 38L27 37L21 39Z',
'M1 44Q6 24 24 4L20 12L27 3L12 30L14 22L7 37L9 31Z M11 49Q17 28 35 5L31 15L39 3L27 26L26 23L18 40L20 33Z M24 48Q30 28 48 9L44 18L50 12L36 34L38 27L28 45L33 32Z'];
const signe=i=>'<svg class="stat-signe s'+i+'" viewBox="0 0 50 50" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="'+plume[i]+'"/></svg>';
const nomsObjet=o=>o===ratelier?'Aucune arme':o.vide?(o.type==='casque'?'Aucun casque':'Emplacement libre'):arm.nom(esc(o.nom),o)+(o.n>1?' <em>×'+o.n+'</em>':'');
const trait=()=>'<div class="ornement" aria-hidden="true"><i></i>'+star()+'<i></i></div>';
const total=i=>d.caracteristiques[i]+(vehicule?inventaire.filter(o=>o.type==='vehicule'&&o.condition).reduce((a,b)=>a+b.bonus[i],0):0);
function chiffres(){
const note=[vehicule?'À bord · aperçu':'',d.niveau==null?'Hors bonus de niveau':''].filter(Boolean).join(' · ');
return (note?'<span class="affichage-bord">'+note+'</span>':'')+stats.map((nom,i)=>'<button data-stat="'+i+'" title="Voir le détail de la '+(i===2?'puissance d’attaque':nom.toLowerCase())+'">'+signe(i)+'<span><b>'+total(i)+'</b><small>'+nom+'</small></span></button>').join('');
}
function bonus(o){
const lignes=o.bonus.map((b,i)=>!b?'':'<span class="'+(b<0?'moins':'')+'">'+signe(i)+'<b>'+valeur(b)+'</b><span>'+stats[i]+'</span></span>').join('');
const indication=o.condition&&vehicule?'À bord · aperçu':cadre(o);
const neutre=o.vide?'Aucun bonus':o.capacites?.length?'Voir les capacités':'Aucun bonus direct';
return '<div class="bonus">'+(lignes||(!indication?'<i>'+neutre+'</i>':''))+'</div>'+
(indication?'<div class="situation">'+esc(indication)+'</div>':'');
}
function preuve(o){
if(o.vide)return '';
return o.source?'<a class="preuve" title="Ouvrir le message d’obtention sur Dùralas" href="'+esc(o.source)+'" target="_blank" rel="noopener noreferrer">'+ico('registre')+'<span>'+esc(o.recit||o.origine||'Obtention')+'</span>'+ico('lien')+'</a>':'<span class="manque">'+(o.origine||o.recit?esc(o.origine||o.recit):'<i class="trace-absente">'+ico('plume')+'Non consignée</i>')+'</span>';
}
const texteNote=o=>o.mot?'« '+o.mot+' »':'';
const ornement='<svg class="arabesque" viewBox="0 0 230 42" aria-hidden="true"><path d="M1 22Q120 20 224 23M125 19C152 20 179 36 201 25C211 20 206 13 199 17C191 21 192 30 217 23M106 23Q161 15 166 16C190 11 193 30 174 23Q181 30 196 26M148 24Q180 40 205 23" fill="none" stroke="currentColor" stroke-width=".85"/><path d="M82 21l17-2 12 2-12 2zm78 3q15 9 23 9-9 4-23-9zm41-1 16-2 5-7 1 5 7 3-7 2-2 6-4-7zM112 20l39-7-11 5Z" fill="currentColor"/></svg>';
function compteur(){
const nombre=arm.utilises+' / '+arm.capacite;
const cases=arm.capacite<=12?Array.from({length:arm.capacite},(_,j)=>{
const o=arm.armes.find(a=>a.debut<=j+1&&a.fin>=j+1);
const suite=o&&o.places===2&&(j+1-o.debut)%2===1;
return '<i class="'+(o?'pris':'')+(suite?' relie':'')+'"></i>';
}).join(''):'';
const aide=arm.avertissement||'Voir les emplacements d’armes';
return '<button class="v-cap'+(arm.depassement?' exces':'')+'" data-places aria-haspopup="dialog" aria-label="Emplacements d’armes · '+nombre+' · '+aide+'" title="'+aide+'">'+
ico('armes')+'<span><small>Armes</small><b>'+arm.utilises+' <em>/</em> '+arm.capacite+'</b></span>'+
'<span class="rep-armes" aria-hidden="true">'+cases+'</span></button>';
}
function tete(){
const titreNiveau=window.PROGRESSION.libelleNiveau+' · Voir le journal d’expérience';
return '<header class="v-titre"><button class="v-niv" data-progression aria-haspopup="dialog" title="'+titreNiveau+'" aria-label="'+titreNiveau+'"><b>'+esc(d.niveau??'?')+'</b><span><small>Niveau</small><span class="p-metier">Expérience</span></span></button>'+
'<div class="cartouche"><div class="ville-nom">Stellaraë '+star()+' Inventaire</div><div class="aile">'+ornement+'<h2><i>É</i>quipement</h2>'+ornement+'</div></div>'+
compteur()+'</header>';
}
function details(){
const o=courant(),t=nomsObjet(o);
return '<div class="descriptif"><div class="nature"><h3 class="'+(o.nom.length>18?'long':'')+'">'+t+'</h3>'+bonus(o)+'</div>'+
'<div class="provenance">'+(!o.vide?'<small>Provenance</small>'+preuve(o):'')+'</div>'+
'<button class="examiner" data-exam aria-controls="volet-objet" aria-expanded="false">'+ico('loupe')+' Examiner</button></div>';
}
function insigneArmes(i,j){
const lignes=armes.map(a=>a.nom+(a.places===2?' ²':'')+(a.n>1?' ×'+a.n:''));
const nom=lignes.join(', ')||'Aucune arme';
const liste=armes.slice(0,4).map((a,id)=>'<span class="nom-p" data-nom-arme="'+id+'">'+nomsObjet(a)+'</span>').join('');
const suite=armes.length>4?'<span class="r-suite">+ '+(armes.length-4)+'</span>':'';
const dense=armes.length>2||lignes.some(l=>l.length>24);
return '<button class="piece r-insigne'+(armes.length?'':' vide')+(dense?' r-dense':'')+'" style="--n:'+Math.max(0,j-4)+'" data-i="'+i+
'" aria-controls="volet-objet" aria-expanded="false" aria-pressed="'+(i===sel)+'" aria-label="'+esc('Armes · '+nom+' · '+arm.utilises+' / '+arm.capacite)+'">'+
'<span class="medaille">'+insigne('armes')+'</span><span class="libel"><small>Armes'+suite+'</small>'+
(liste||'<span class="nom-p">Aucune arme</span>')+'</span></button>';
}
function nomsGroupe(o){
const l=o.pieces;
if(!l.length)return '<span class="nom-p">'+esc(o.nom)+'</span>';
const index=l.length>1?[0,Math.max(o.lu,1)]:[0];
return index.map(i=>'<span class="nom-p" data-nom-lot="'+i+'">'+nomsObjet(l[i])+'</span>').join('');
}
function insigneGroupe(o,i){
const suite=o.pieces.length>2?'<span class="r-suite">+ '+(o.pieces.length-2)+'</span>':'';
const label=o.cat+' · '+(o.pieces.length?o.pieces.slice(0,4).map(x=>x.nom).join(', ')+(o.pieces.length>4?' et '+(o.pieces.length-4)+' autres':''):o.nom);
return '<button class="piece r-insigne rel-ensemble'+(o.vide?' vide':'')+'" style="--n:'+(i-4)+'" data-i="'+i+'" data-groupe="'+o.type+'" aria-controls="volet-objet" aria-expanded="false" aria-pressed="'+(i===sel)+'" aria-label="'+esc(label)+'">'+
'<span class="medaille">'+insigne(o.art)+'</span><span class="libel"><small>'+o.cat+suite+'</small><span class="rel-noms">'+nomsGroupe(o)+'</span></span></button>';
}
function choix(){
return objets.map((o,i)=>{
if(o===ratelier)return insigneArmes(i,i);
if(o.pieces)return insigneGroupe(o,i);
const nom=o.nom+(o.n>1?' ×'+o.n:'');
const longueur=nom.length+(o.places===2?2:0);
const issue=longueur>26?' etendu':longueur>20?' allonge':'';
return '<button class="piece '+(o.vide?'vide':'')+issue+'" style="--n:'+(i<4?i:i-4)+'" data-i="'+i+'" aria-controls="volet-objet" aria-expanded="false" aria-pressed="'+(i===sel)+'" aria-label="'+esc(o.cat+' · '+nom)+'">'+
'<span class="medaille">'+insigne(o.art)+'</span>'+
'<span class="libel"><small>'+esc(o.cat)+'</small><span class="nom-p">'+nomsObjet(o)+'</span></span></button>';
}).join('');
}
function fil(){
return '<div class="lisere" aria-hidden="true">'+ornement+star()+ornement+'</div>';
}

function poussiere(){
let suite=971;
const tirage=()=>{suite=(137*suite+17)%3701;return suite/3701};
const broche=Array.from({length:42},(_,i)=>{
const a=tirage()*6.283, rayon=.68+tirage()*.64;
return '<i style="left:'+(50+Math.cos(a)*rayon*25).toFixed(2)+'%;top:'+(52+Math.sin(a)*rayon*33).toFixed(2)+'%;--taille:'+(tirage()*.23+.065).toFixed(3)+'cqw;--dx:'+(tirage()*6-3).toFixed(1)+'cqw;--dy:'+(tirage()*13+5).toFixed(2)+'cqw;--temps:'+(tirage()*9+8).toFixed(2)+'s;--debut:-'+(tirage()*21).toFixed(2)+'s"></i>';
});
return '<div id="poudre" aria-hidden="true">'+broche.join('')+'</div>';
}
function contenu(){
const corps='<div class="objets" data-nombre="'+objets.length+'">'+choix()+'</div>';
const legende='<footer class="bas">'+fil()+'<div class="precis" aria-live="polite">'+details()+'</div><div class="totaux" aria-live="polite">'+chiffres()+'</div></footer>';
v.innerHTML='<section aria-label="Équipement" class="insignes"><i class="eclat" aria-hidden="true"></i>'+poussiere()+tete()+corps+volet.base()+legende+'</section>';
$('citation').textContent=texteNote(courant());
}
function choisir(i,focal=false){
const nouvelle=(i+objets.length)%objets.length;
if(sel===nouvelle)return;
sel=nouvelle;
v.querySelectorAll('.piece').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.i===sel)));
const zone=v.querySelector('.precis');
zone.innerHTML=details();
$('citation').textContent=texteNote(courant());
if(!calme()&&zone.animate){
zone.animate([{opacity:.52},{opacity:1}],{duration:200,easing:'ease-out'});
$('citation').animate([{opacity:0},{opacity:1}],{duration:480,easing:'ease-out'});
}
if(lecture())actualiser();
if(focal)v.querySelector('[data-i="'+sel+'"]').focus({preventScroll:true});
ton([392],.019);
}
function ouvert(t){
dialog.innerHTML='<button data-close aria-label="Fermer" title="Fermer (Échap)">'+ico('fermer')+'</button>'+t;
if(!dialog.open)dialog.showModal();
dialog.scrollTop=0;
}
function emplacements(){
delete dialog.dataset.stat;
const lignes=arm.fiches.map(o=>{
const cible=o.indexArme;
const libre=!o.nom;
const prix=o.places===2?'Deux emplacements':'Un emplacement';
const nom=libre?'Emplacement libre':arm.nom(esc(o.nom),o);
const rangs=Array.from({length:Math.min(o.quantite,arm.capacite+1)},(_,i)=>{
const premier=o.debut+i*o.places;
const chiffres='<i>'+arm.romain(premier)+'</i>'+(o.places===2?'<i>'+arm.romain(premier+1)+'</i>':'');
return '<button class="rang-arme'+(libre?' vacant" disabled':'" data-rang="'+cible+'"')+'>'+
'<span class="numeros">'+chiffres+'</span>'+insigne(o.art||'dague')+
'<span class="nom-rang">'+nom+'<small>'+(libre?'Disponible':prix)+'</small></span>'+
'<span class="fleche-rang" aria-hidden="true">'+(libre?'':'›')+'</span></button>';
});
return rangs.join('')+(o.quantite>rangs.length?'<small>+ '+(o.quantite-rangs.length)+' autres exemplaires</small>':'');
}).join('');
ouvert('<div class="rangs"><div class="marque-armes">'+ico('armes')+'</div><small>Armes · '+arm.utilises+' / '+arm.capacite+'</small>'+
'<h2 id="titre-examen">Emplacements</h2>'+trait()+
(arm.depassement?'<div class="alerte-armes">'+arm.avertissement+'</div>':'')+lignes+'</div>');
}
const volet=window.creerVolet({
esc,insigne,ico,star,signe,stats,valeur,preuve,nomsObjet,arm,ref,ornement,cadre,aBord:()=>vehicule
});
const pinceau=window.creerPinceau(v,app);
const lecture=()=>v.classList.contains('lecture');
const actif=()=>v.querySelector('[data-i="'+sel+'"]');
const calme=()=>app.classList.contains('fixe')||matchMedia('(prefers-reduced-motion: reduce)').matches;
function acces(ouvert){
const aside=$('volet-objet');
aside.inert=!ouvert;
aside.setAttribute('aria-hidden',String(!ouvert));
v.querySelectorAll('.piece').forEach(b=>b.setAttribute('aria-expanded',String(ouvert&&Number(b.dataset.i)===sel)));
const bouton=v.querySelector('[data-exam]');
bouton.setAttribute('aria-expanded',String(ouvert));
bouton.innerHTML=ouvert?ico('fermer')+' Refermer':ico('loupe')+' Examiner';
}
function actualiser(){
const suite=lecture();
const fiche=$('volet-objet');
acces(true);
volet.dessiner(fiche,courant(),objets[sel]);
v.classList.add('lecture');
souligner();
const insigne=actif()?.querySelector('.medaille');
volet.ajuster(fiche);
pinceau.peindre(fiche,insigne,suite,calme());
}
function souligner(){
const groupe=objets[sel];
v.querySelectorAll('.nom-p.consultee').forEach(n=>n.classList.remove('consultee'));
if(!groupe.pieces||!lecture())return;
const el=actif();
if(groupe!==ratelier)el.querySelector('.rel-noms').innerHTML=nomsGroupe(groupe);
if(groupe.pieces.length>1)el.querySelector('[data-nom-arme="'+groupe.lu+'"],[data-nom-lot="'+groupe.lu+'"]')?.classList.add('consultee');
}
function defiler(versDetail){
const zone=v.querySelector('.v-lecture'),detail=$('r-detail');
if(!detail||!matchMedia('(max-width:760px)').matches)return;
const retour=detail.querySelector('[data-liste-armes],[data-liste-lots]');
const cible=versDetail?retour:zone.querySelector('.r-ligne[aria-pressed=true]');
cible?.focus({preventScroll:true});
const haut=el=>el.getBoundingClientRect().top-zone.getBoundingClientRect().top+zone.scrollTop;
zone.scrollTo({top:versDetail?haut(detail):Math.max(0,haut(cible)-zone.clientHeight*.46),behavior:calme()?'instant':'smooth'});
}
function consulter(groupe,i,clavier=false,filtre=groupe.filtre){
const o=groupe.pieces[i];
if(!o)return;
const changer=groupe.lu!==i,filtrer=filtre!==groupe.filtre;
groupe.lu=i;groupe.filtre=filtre;
if(objets[sel]!==groupe){
choisir(objets.indexOf(groupe),clavier);
if(!lecture())examine(clavier);
return;
}
if(changer||filtrer){
v.querySelector('.precis').innerHTML=details();
$('citation').textContent=texteNote(o);
if(lecture()){
acces(true);
volet.changer($('volet-objet'),o,groupe,calme(),filtrer);
souligner();
}
ton([392,494],.013);
}
if(!lecture())examine(clavier);
if(clavier){
const b=v.querySelector('.r-ligne[aria-pressed=true]');
if(!b){actif()?.focus({preventScroll:true});return}
b.focus({preventScroll:true});
const z=v.querySelector('.v-lecture'),r=b.getBoundingClientRect(),t=z.getBoundingClientRect();
if(r.top<t.top)z.scrollTop-=t.top-r.top+4;
if(r.bottom>t.bottom)z.scrollTop+=r.bottom-t.bottom+4;
}
}
function examine(entree=false){
if(lecture()){replier();return}
actualiser();
if(entree)actif()?.focus({preventScroll:true});
ton([220,330,440],.018);
}
function replier(focal=true){
if(!lecture())return;
pinceau.effacer();
v.classList.remove('lecture');
souligner();
acces(false);
if(focal)actif()?.focus({preventScroll:true});
ton([330,220],.016);
}
function lireObjet(i,focal){
if(i===sel&&lecture()){replier();return}
choisir(i,focal);
if(!lecture())examine(focal);
}
function trajet(){
vehicule=!vehicule;
v.querySelector('.totaux').innerHTML=chiffres();
v.querySelector('.precis').innerHTML=details();
if(lecture()){
const action=v.querySelector('.v-action');
if(action)action.innerHTML=volet.trajet();
acces(true);
}
if(!calme())v.querySelector('.totaux').animate([{filter:'brightness(1.95)'},{filter:'none'}],{duration:500});
ton(vehicule?[294,392,587]:[392,294],.02);
}
function bascule(){
if(!aVehicule)return '';
return '<button class="embarquer" data-toggle aria-pressed="'+vehicule+'">'+ico('oeuf')+(vehicule?'Revenir aux valeurs à pied':'Simuler le trajet à bord')+'</button>';
}
function repartition(i){
const ligne=(nom,n,plus=true)=>'<li><span>'+nom+'</span><b>'+valeur(n,plus)+'</b></li>';
const fiche=window.PROGRESSION.fiche;
const profil=d.profil&&Object.keys(d.profil).length?'<button type="button" class="source" data-voir-profil aria-haspopup="dialog">Profil</button>':'';
const repartition=fiche.lignes.filter(l=>l.id!=='equipement'&&l.valeurs[i]).map(l=>ligne(esc(l.libelle),l.valeurs[i],l.id!=='race'));
const equipe=inventaire.filter(o=>!o.vide&&o.id!=='aventurier'&&o.bonus[i]&&(!cadre(o)||(o.type==='vehicule'&&o.condition&&vehicule)));
ouvert('<div class="g-signe">'+signe(i)+'</div><small>'+(d.niveau==null?'Hors bonus de niveau':window.PROGRESSION.libelleNiveau)+' · '+(vehicule?'À bord':'À pied')+'</small>'+
'<h2 id="titre-examen">'+stats[i]+' &nbsp; '+total(i)+'</h2>'+trait()+
'<ul>'+repartition.join('')+equipe.map(o=>ligne(nomsObjet(o),o.bonus[i])).join('')+'</ul>'+
'<button class="p-acces" data-progression aria-haspopup="dialog">'+ico('etoile')+' Voir le journal d’expérience</button>'+
bascule()+'<footer>'+ref(0,'Équipements')+(inventaire.some(o=>o.id==='aventurier')?ref(1,'Sceau'):'')+ref(2,'Véhicule')+profil+'</footer>');
dialog.dataset.stat=i;
}
let retourRangement=null;
function ouvrir(retour,clavier,compagnon,selectionExplicite=false){
if(!selectionExplicite&&objets[sel]?.vide)sel=premierePiece;
vehicule=false;
const lien=compagnon&&typeof compagnon==='object'?compagnon:null;
retourRangement=lien?.retour||null;
const lieu=lien?.label||'Chambre';
$('quitter-v').querySelector('span').textContent=lieu;
const titreRetour=lieu==='Animalerie'?'Retour à l’animalerie':lieu==='Registre'?'Retour au carnet':lieu==='Tenues'?'Retour aux tenues':lieu==='Armes'?'Retour aux armes':lieu==='Coffre'?'Retour au coffre':'Retour à la chambre';
$('quitter-v').title=titreRetour+' (Échap)';
$('quitter-v').setAttribute('aria-label',titreRetour);
if(lien||Number.isInteger(compagnon)){
const type=lien?.type||'familier',rang=lien?.rang??compagnon;
const piece=inventaire.find(o=>o.type===type&&o.rang===rang);
const index=objets.findIndex(o=>o===piece||o.pieces?.includes(piece));
if(index>=0){
sel=index;
const groupe=objets[sel];
if(groupe.pieces){groupe.lu=groupe.pieces.indexOf(piece);groupe.filtre=''}
}
}
origine=retour;
app.classList.add('mode');
for(const el of [$('zones'),$('entete'),$('rubriques'),$('fiche')])el.inert=true;
v.hidden=menu.hidden=false;contenu();
if(window.scrollY>5&&innerWidth<=760)window.scrollTo(0,0);
if(clavier)v.querySelector('[data-i="'+sel+'"]').focus({preventScroll:true});
if(lien){examine(true);if(objets[sel].pieces?.length>1)defiler(true)}
}
function fermer(){
if(lecture())replier(false);
v.hidden=menu.hidden=true;
app.classList.remove('mode');
if(window.scrollY>5&&innerWidth<=760)window.scrollTo(0,0);
for(const el of [$('zones'),$('entete'),$('rubriques'),$('fiche')])el.inert=false;
panneau();quitterSurvol();recentrer();
if(retourRangement){const retour=retourRangement;retourRangement=null;retour();return}
if(origine&&document.activeElement===document.body&&origine.matches('button'))origine.focus({preventScroll:true});
ton([392,196],.023);
}
menu.innerHTML='<button aria-label="Retour à la chambre" id="quitter-v" title="Retour à la chambre (Échap)">'+ico('retour')+'<span>Chambre</span></button>'+
'<div id="citation"></div><div class="outils-v"><button id="v-son" aria-label="Son"></button><button id="v-pause" aria-label="Suspendre les animations"></button><button id="v-plein" aria-label="Plein écran"></button></div>';
$('quitter-v').onclick=fermer;
for(const nom of ['son','pause','plein']){
const a=$(nom), b=$('v-'+nom);
b.hidden=a.hidden;b.innerHTML=a.innerHTML;b.title=a.getAttribute('aria-label');b.setAttribute('aria-label',b.title);
if(nom!=='plein')b.setAttribute('aria-pressed',a.getAttribute('aria-pressed'));
b.onclick=()=>a.onclick();
}
v.onclick=e=>{
const b=e.target.closest('button');
if(!b){
if(lecture()&&!e.target.closest('#volet-objet,.objets,.v-titre,.pageur,.totaux,a'))replier(false);
return;
}

if(b.hasAttribute('data-i'))lireObjet(+b.dataset.i,false);
if(b.matches('[data-arme],[data-lot]')){
consulter(objets[sel],Number(b.dataset.arme??b.dataset.lot));
defiler(true);
}
if(b.hasAttribute('data-famille')){
const groupe=objets[sel],filtre=b.dataset.famille;
const i=!filtre||filtre===courant().sousType?groupe.lu:groupe.pieces.findIndex(o=>o.sousType===filtre);
consulter(groupe,i,false,filtre);
}
if(b.matches('[data-liste-armes],[data-liste-lots]'))defiler(false);
if(b.hasAttribute('data-places'))emplacements();
if(b.hasAttribute('data-exam'))examine(true);
if(b.hasAttribute('data-replier'))replier();
if(b.hasAttribute('data-suite')){
const z=v.querySelector('.v-lecture');
if($('r-detail')&&matchMedia('(max-width:760px)').matches&&z.scrollTop+z.clientHeight*1.14>=$('r-detail').offsetTop&&z.scrollTop<$('r-detail').offsetTop-4){
defiler(true);
return;
}
z.scrollBy({top:z.clientHeight*.86,behavior:calme()?'instant':'smooth'});
}
if(b.hasAttribute('data-toggle')){trajet();v.querySelector('.v-action button')?.focus({preventScroll:true})}
if(b.hasAttribute('data-stat'))repartition(+b.dataset.stat);
};
dialog.onclick=e=>{
if(e.target.closest('[data-voir-profil]')){window.voirProfil();return}
const rang=e.target.closest('[data-rang]');
if(rang){
const i=Number(rang.dataset.rang);
dialog.close();
consulter(ratelier,i,true);
defiler(true);
return;
}
if(e.target.closest('[data-close]'))dialog.close();
else if(e.target.closest('[data-toggle]')){
trajet();
if(dialog.dataset.stat!==undefined)repartition(+dialog.dataset.stat);
dialog.querySelector('[data-toggle]')?.focus({preventScroll:true});
}else if(e.target===dialog){
const r=dialog.getBoundingClientRect();
if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
}
};
dialog.onclose=()=>{if(!dialog.open)delete dialog.dataset.stat};
document.addEventListener('keydown',e=>{
if(document.querySelector('dialog[open]:not(#examen)')||e.defaultPrevented||!app.classList.contains('mode')||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
if(dialog.open){
if(e.key==='Escape'){e.preventDefault();dialog.close()}
return;
}
if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(lecture())replier();else fermer();return}
const chiffre=e.code?.match(/^Digit([1-9])$/)?.[1]||e.key;
if(!e.repeat&&/^[1-9]$/.test(chiffre)){
const i=Number(chiffre)-1;
if(i<objets.length){e.preventDefault();choisir(i,true);if(!lecture())examine(true)}
return;
}
if(lecture()&&objets[sel].pieces?.length>1){
const pas=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1})[e.key];
const filtre=e.target.closest('[data-famille]');
if(filtre&&pas){
e.preventDefault();
const a=[...v.querySelectorAll('[data-famille]')],b=a[(a.indexOf(filtre)+pas+a.length)%a.length];
b.focus({preventScroll:true});b.click();
return;
}
if(pas&&(e.target.closest('.r-ligne')||e.key==='ArrowRight'||e.key==='ArrowLeft')){
e.preventDefault();
const groupe=objets[sel],liste=groupe.pieces.filter(o=>!groupe.filtre||o.sousType===groupe.filtre);
const suivant=liste[(liste.indexOf(courant())+pas+liste.length)%liste.length];
consulter(groupe,groupe.pieces.indexOf(suivant),true);
return;
}
}
if(lecture()&&e.target.closest('.v-lecture')&&['ArrowDown','ArrowUp'].includes(e.key))return;
if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)){
e.preventDefault();
if(lecture()){
choisir(sel+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1),true);
return;
}
if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
choisir(sel<4?sel+4:sel-4,true);
}else choisir(sel+(e.key==='ArrowDown'?1:-1),true);
}
});
const ajuster=()=>{if(lecture())volet.ajuster($('volet-objet'))};
new ResizeObserver(ajuster).observe(v);
document.fonts.ready.then(ajuster);
return {ouvrir,signe,arsenal(retour){sel=placeArmes;ouvrir(retour,false,null,true);examine()},demonstration(retour){
const index=objets.findIndex(o=>o.type==='vehicule'&&!o.vide);
if(index>=0)sel=index;
ouvrir(retour,false);examine();
}};
};
;
'use strict';
window.creerEssayage=function({contenu,ico,embleme,esc,ton,signe,types,propre,suivants,chiffres,nombre,delta,
lire,statistique,provenance,consulter,registre,defiler,texte,supplement,panneaux}){
const d=window.INVENTAIRE,arm=window.ARMEMENT,slots=Object.keys(types),$=s=>contenu.querySelector(s);
const appareil=document.getElementById('e-atelier'),bilan=document.getElementById('e-bilan'),compteur=document.getElementById('e-compteur');
const etoile=ico('etoile'),libre=ico('plume');
const libelles={casque:'Casque',armure:'Armure',bottes:'Bottes',armes:'Arme'};
const bases=chiffres.map((_,i)=>Number(d.caracteristiques[i])||0);
const etats=()=>({stock:'actif',type:'',choisi:{actif:{},reserve:{}},mot:'',page:0});
let vues={armes:etats(),tenues:etats()},zone='armes',items=[],consultation=null,serie=0,annonce='',enCours=null;
const long=n=>Math.abs(n)>=10000;
const vue=()=>vues[zone],armes=()=>zone==='armes',actif=()=>vue().stock==='actif';
const memeZone=o=>armes()?(o.type==='armes'):(o.type!=='armes');
const unite=(o,i)=>Number.isFinite(Number(o.bonus?.[i]))?Number(o.bonus[i]):0;
const cle=id=>items.find(o=>o.id===id);
const nb=o=>actif()?o.essai:o.q-o.essai;
const selection=()=>vue().choisi[vue().stock];
const courant=()=>cle(selection()[vue().type]);
const places=()=>items.reduce((s,o)=>s+o.essai*o.cout,0);
const charges=()=>slots.filter(t=>items.some(o=>o.type===t&&o.essai)).length;
const difference=()=>chiffres.map((_,i)=>items.reduce((s,o)=>s+(o.essai-o.base)*unite(o,i),0));
const modifie=()=>items.some(o=>o.essai!==o.base);
const provisoire=()=>items.some(o=>o.libre);
const armesPortee=()=>items.filter(o=>o.type==='armes'&&o.essai);
function ajouter(liste,type,porte=false,essaiLibre=false){
const nouveaux=lire(liste,type,porte).map(o=>{
const source=liste[o.rang],cout=type==='armes'?(+o.places===2?2:1):0;
return {...o,id:'p'+(++serie),nom:source.nom,art:cout?arm.art(source):o.art,places:cout,cout,libre:essaiLibre,
base:porte?o.q:0,essai:porte?o.q:0};
});
items.push(...nouveaux);
return nouveaux[0];
}
function initialiser(){
items=[];serie=0;vues={armes:etats(),tenues:etats()};
ajouter(arm.armes,'armes',true);
ajouter(d.reserveArmes,'armes');
for(const t of slots){ajouter(d[t],t,true);ajouter(d.reserveTenues?.[t],t)}
vues.armes.type='armes';
vues.tenues.type=slots.find(t=>items.some(o=>o.type===t&&o.essai))||slots.find(t=>items.some(o=>o.type===t))||'armure';

}
function titre(o,q=1){
const titre=q>1&&o.pluriel?o.pluriel:o.nom;
return arm.nom(esc(titre),o)+(q>1?' <span class="e-multi">×'+nombre(q)+'</span>':'');
}
function jauge(n,limite,liens=[],type='armes'){
const rubis=Array.from({length:Math.min(12,limite)},(_,i)=>{
const rempli=type==='armes'?i<n:items.some(o=>o.type===slots[i]&&o.essai);
return '<i class="'+(rempli?'pris':'')+(liens.includes(i)?' relie':'')+'"></i>';
}).join('');
const nom=type==='armes'?'Emplacements d’armes':'Pièces de tenue';
return '<div class="e-charge'+(n>limite?' e-trop':'')+'" data-jauge title="'+nom+'" aria-label="'+nom+' · '+n+' sur '+limite+'">'+
(limite<=12?'<span class="rep-armes" aria-hidden="true">'+rubis+'</span>':'')+'<b>'+n+' <em>/</em> '+limite+'</b></div>';
}
function synthese(){
let idx=0;const liens=[];
for(const a of armesPortee()){
if(a.cout===2)for(let k=0;k<Math.min(a.essai,6);k++)liens.push(idx+2*k+1);
idx+=a.cout*a.essai;
}
compteur.innerHTML=armes()?jauge(idx,arm.capacite,liens):jauge(charges(),slots.length,[],'tenues');
const diff=difference(),act=modifie();
bilan.classList.toggle('e-modifie',act);
bilan.innerHTML='<div class="e-releve" aria-live="polite"><div class="e-haut">'+
'<span>'+(d.niveau==null?(consultation?'Essai '+etoile+' Hors niveau':'Hors bonus de niveau'):consultation?'Essayage '+etoile+' À pied':'Caractéristiques à pied')+'</span>'+
(act||provisoire()?'<button data-reset-essai title="Effacer les essais et restaurer l’équipement initial">'+ico('retour')+'Réinitialiser</button>':'')+'</div>'+
'<div class="e-mesures">'+chiffres.map((nom,i)=>'<div'+(long(bases[i]+diff[i])||long(diff[i])?' class="e-long"':'')+'>'+signe(i)+'<div><small>'+nom+'</small><b data-total="'+i+'">'+nombre(bases[i]+diff[i])+'</b>'+
(diff[i]?'<em class="'+couleur(diff[i])+'">'+delta(diff[i])+'</em>':'')+'</div></div>').join('')+'</div></div>';
}
function couleur(n){return n>0?'e-gain':n<0?'e-perte':''}
const disponibles=t=>items.filter(o=>o.type===t&&nb(o)>0);
function determiner(t,liste){
const cible=liste.find(o=>o.id===selection()[t])||liste[0];
selection()[t]=cible?.id;return cible;
}
function modeStock(val,forcer){
const v=vue();v.stock=val;v.mot='';v.page=0;
if(forcer){v.type=forcer.type;selection()[v.type]=forcer.id}
if(!armes()&&!forcer&&!disponibles(v.type).length)v.type=slots.find(t=>disponibles(t).length)||v.type;
}
function ouvrir(qui){
if(consultation)restaurer();
if(!items.length)initialiser();
zone=qui;rendre();
}
function entrer(){
if(consultation)return;
consultation={items,vues,serie};
items=items.map(o=>({...o}));
vues=structuredClone(vues);
annonce='Essayage temporaire. La fiche de Vahresh reste inchangée.';
rendre('[data-fin-essai]');ton([294,392,494],.018);
}
function restaurer(){
({items,vues,serie}=consultation);
consultation=null;enCours=null;
}
function sortir(){
if(!consultation)return;
restaurer();annonce='Retour à l’équipement de Vahresh.';
rendre('[data-essayage]');ton([494,392,294],.018);
}
function entete(){
const total=items.filter(memeZone).reduce((s,o)=>s+o.q-o.essai,0);
return '<nav class="e-onglets" aria-label="Rangement">'+
'<button data-stock="actif" aria-pressed="'+actif()+'">'+(modifie()?'Essayées':'Équipées')+'</button>'+
'<button data-stock="reserve" aria-pressed="'+(!actif())+'">En réserve <small>'+nombre(total)+'</small></button>'+
(consultation?'<button data-fin-essai title="Revenir à la fiche de Vahresh (Échap)">'+ico('retour')+'Quitter l’essai</button>':
'<button data-essayage title="Essayer et comparer sans modifier la fiche">'+embleme('balance')+'Essayage</button>')+'</nav>'+
(consultation?'<div class="e-cabine">'+etoile+'<span>Essai temporaire</span><button data-libre title="Créer une pièce temporaire">'+libre+'Essai libre</button></div>':'');
}
function ligne(o,t,intitule,vide=''){
const ident=armes()?'data-lame="'+o.id+'"':'data-tenue="'+t+'"';
const sel=armes()?o===courant():t===vue().type;
const q=o?nb(o):0,description=o?(q>1&&o.pluriel?o.pluriel:o.nom):vide;
const picto=o?.art||types[t][1];
return '<button class="t-piece" '+ident+' aria-pressed="'+sel+'" aria-controls="t-fiche" title="'+esc(description)+'">'+
'<span class="t-insigne">'+embleme(picto)+'</span><span class="t-libelle"><small>'+esc(intitule)+'</small>'+
'<span class="t-nom'+(!o?' t-libre':'')+'">'+(o?titre(o,q):esc(vide))+'</span></span>'+
(!armes()&&disponibles(t).length>1?'<span class="t-nombre">'+disponibles(t).length+'</span>':'')+etoile+'</button>';
}
function natureArme(o){
const famille=arm.familles[o.art];
return famille&&nb(o)===1&&o.nature===famille+'s'?famille:o.nature||famille||'Arme';
}
function listeArmes(){
const v=vue(),liste=disponibles('armes'),req=propre(v.mot);
const choix=listeFiltre();
const max=3,nbPages=Math.ceil(choix.length/max);
const arme=determiner('armes',choix);
v.page=Math.max(0,Math.floor(choix.indexOf(arme)/max));
let html='';
if(liste.length>max||v.mot)html+='<label class="e-filtre">'+ico('loupe')+'<input autocomplete="off" type="search" aria-label="Rechercher une arme" placeholder="Rechercher une arme" value="'+esc(v.mot)+'" data-chercher></label>';
const listePage=choix.slice(v.page*max,(v.page+1)*max);
let rang=0;
const echelon=new Map(liste.map(o=>{
const debut=rang+1;rang+=o.essai*o.cout;
return [o.id,arm.plage({debut,fin:rang})];
}));
if(choix.length)html+='<div class="t-liste" role="group" aria-label="Armes">'+listePage.map(o=>ligne(o,'armes',
(actif()?echelon.get(o.id)+'  ·  ':'')+(natureArme(o))+(o.libre?' · Essai libre':''))).join('')+'</div>';
if(nbPages>1)html+='<div class="e-pages">'+panneaux('page-armes',(v.page+1)+' / '+nbPages)+'</div>';
if(req&&!choix.length)html+='<p class="e-aide">Aucune arme trouvée.</p>';
if(places()>arm.capacite)html+='<p class="alerte-armes">Capacité dépassée de '+(places()-arm.capacite)+'</p>';
return html;
}
function listeTenues(){
return '<div class="t-liste" role="group" aria-label="Pièces de la tenue">'+slots.map(t=>{
const liste=disponibles(t),o=determiner(t,liste);
return ligne(o,t,types[t][0],actif()?types[t][2]:'Aucune pièce');
}).join('')+'</div>';
}
function vide(){
const t=vue().type;
if(armes()&&vue().mot)return '<div class="t-absent">'+embleme('armes')+'<button class="d-exam" data-nettoyer>Tout afficher</button></div>';
const libelle=actif()?(armes()?'Aucune arme équipée':'Emplacement libre'):'Réserve vide';
const rubrique=items.some(o=>o.type===t&&(actif()?o.q-o.essai:o.essai));
const msg=actif()?(armes()?'Les emplacements sont libres.':types[t][2]+' dans cette tenue.'):(armes()?'Aucune arme de rechange.':'Aucune pièce de rechange dans cette rubrique.');
const suite=actif()&&rubrique?'<button class="d-exam" data-basculer>Voir la réserve</button>':!consultation?'':'<button class="d-exam" data-nouveau>'+libre+'Essayer '+({casque:'un casque',armure:'une armure',bottes:'des bottes',armes:'une arme'})[t]+'</button>';
return '<div class="t-absent">'+embleme(armes()?'armes':types[t][1])+'<h3>'+libelle+'</h3><p>'+msg+'</p>'+suite+(actif()?registre:'')+'</div>';
}
function detail(){
const o=courant();
document.getElementById('marque').innerHTML=embleme(o?.art||(armes()?'armes':types[vue().type][1]));
if(!o)return vide();
const quant=nb(o),itemsType=disponibles(o.type),numero=itemsType.indexOf(o);
const tour=!armes()&&itemsType.length>1?panneaux('piece',(numero+1)+' / '+itemsType.length):'';
const statut=o.libre?'Essai libre':!actif()?'En réserve':o.essai!==o.base?'En essai':(o.type==='casque'?'Porté':o.type==='bottes'?'Portées':o.type==='armes'?(quant>1?'Équipées':'Équipée'):'Portée');
const origine=items.filter(p=>p.type===o.type&&p.essai);
const diff=!actif()&&!armes()?chiffres.map((_,j)=>unite(o,j)-origine.reduce((s,p)=>s+unite(p,j)*p.essai,0)):[];
const ecart=diff.some(Boolean)?'<div class="t-ecarts"><small>Écart avec la tenue</small>'+diff.map((n,i)=>n?'<span class="'+couleur(n)+'">'+delta(n)+' '+chiffres[i]+'</span>':'').join('')+'</div>':'';
const cumul=actif()?quant:1;
const chiffresObjet=statistique({valeurs:chiffres.map((_,i)=>unite(o,i)*cumul)});
const examiner=o.porte&&!consultation?consulter(o):'';
const action=actif()?'<button class="e-retirer" data-retirer>'+ico('retour')+(quant>1?'Retirer un exemplaire':'Retirer')+'</button>':
'<button class="d-exam" data-essayer>'+etoile+(quant>1?'Essayer un exemplaire':'Essayer')+'</button>';
return '<div class="t-entree"><div class="d-genre">'+esc(armes()?natureArme(o):o.nature||libelles[o.type])+etoile+statut+'</div>'+tour+'</div>'+
'<h3>'+titre(o,quant)+'</h3>'+chiffresObjet+
(quant>1&&!actif()&&chiffresObjet?'<small class="e-unite">Bonus par exemplaire</small>':'')+ecart+
(consultation?'<div class="e-actions"><button data-comparer>'+embleme('balance')+'Comparer</button>'+action+'</div>':'')+
texte(o)+supplement(o)+(o.mot?'<blockquote>« '+esc(o.mot)+' »</blockquote>':'')+
'<div class="d-actions">'+(o.libre?'<button class="e-supprimer" data-effacer-libre>'+ico('fermer')+'Effacer cet essai</button>':provenance(o))+examiner+'</div>';
}
function rendre(focus,bas=false){
const depart=contenu.scrollTop;
const liste=armes()?listeArmes():listeTenues();
contenu.innerHTML='<div class="e-armoire'+(consultation?' en-essai':'')+'">'+entete()+liste+'<article id="t-fiche" class="t-lecture" aria-live="polite">'+detail()+'</article>'+
'<span class="d-annonce" role="status">'+esc(annonce)+'</span></div>';
annonce='';synthese();contenu.scrollTop=0;
if(focus){
const el=$(focus);
if(el){
el.focus({preventScroll:true});
if(el.matches('input'))el.setSelectionRange(el.value.length,el.value.length);
if(el.getBoundingClientRect().bottom>contenu.getBoundingClientRect().bottom)contenu.scrollTop=depart;
}
}
if(bas)defiler($('.t-lecture'));
}
function miseAJour(o){
modeStock('actif',o);
rendre(armes()?'[data-lame][aria-pressed=true]':'[data-tenue][aria-pressed=true]');
ton([294,392,494],.021);
}
function effacer(){
initialiser();annonce='Équipement initial restauré.';rendre('[data-stock="actif"]');ton([392,294],.02);
}
function retirer(o){
if(!o?.essai)return;
o.essai--;annonce=o.nom+' retiré de l’essai.';
rendre(armes()?'[data-lame][aria-pressed=true]':'[data-tenue][aria-pressed=true]');ton([392,294],.017);
}
function essayer(o,remplacer=[]){
if(!o||o.essai>=o.q)return;
if(o.type==='armes'){
const besoin=places()+o.cout-arm.capacite;
if(besoin>0||remplacer.length){substituer(o,remplacer);return}
}else for(const piece of items)if(piece.type===o.type)piece.essai=0;
o.essai++;miseAJour(o);
}
function changerPiece(pas){
const v=vue(),liste=disponibles(v.type);
if(!liste.length)return;
const i=liste.indexOf(courant()),o=liste[suivants(i+pas,liste.length)];selection()[v.type]=o.id;
rendre('[data-piece="'+pas+'"]');ton([392],.014);
}
function listeFiltre(){
const req=propre(vue().mot);
return disponibles('armes').filter(o=>!req||propre(o.nom+' '+(o.pluriel||'')+' '+(o.nature||'')).includes(req));
}
function changerArme(pas,page=false){
const liste=listeFiltre();if(!liste.length)return;
const i=liste.indexOf(courant()),v=vue();
const rang=page?suivants(v.page+pas,Math.ceil(liste.length/3))*3:suivants(i+pas,liste.length);
selection().armes=liste[rang].id;rendre(page?'[data-page-armes="'+pas+'"]':'[data-lame][aria-pressed=true]');ton([392],.014);
}
function peindre(titre,court,corps){
appareil.innerHTML='<div class="e-papier"><button data-clore aria-label="Fermer" title="Fermer (Échap)">'+ico('fermer')+'</button>'+
'<div class="e-legende">'+etoile+esc(court)+etoile+'</div><h2 id="e-titre">'+esc(titre)+'</h2><i class="e-ligne"></i>'+corps+'</div>';
if(!appareil.open)appareil.showModal();
appareil.scrollTop=0;
}
function clore(){if(appareil.open)appareil.close();enCours=null}
function choixFamille(type){
const l=armes()?arm.familles:libelles;
return Object.entries(l).filter(([id])=>armes()||id!=='armes').map(([id,nom])=>'<option value="'+id+'"'+(id===type?' selected':'')+'>'+nom+'</option>').join('');
}
function libreObjet(){
const famille=armes()?'epee':vue().type;
const valeurs=chiffres.map((n,i)=>'<label>'+signe(i)+n+'<input type="number" step="1" min="-999999" max="999999" placeholder="0" name="'+['vitalite','vitesse','degats'][i]+'"></label>').join('');
peindre('Essai libre',armes()?'Le râtelier':'La penderie',
'<form id="e-libre"><label>Nom <input name="nom" maxlength="96" placeholder="'+(armes()?'Nom de l’arme':'Nom de la pièce')+'" autocomplete="off"></label>'+
'<div class="e-options"><label>Famille<select name="famille">'+choixFamille(famille)+'</select></label>'+
(armes()?'<label>Places<select name="places"><option value="1">1</option><option value="2">2</option></select></label><label>Quantité<input type="number" min="1" max="999" step="1" required name="quantite" value="1"></label>':'')+'</div>'+
'<fieldset><legend>Bonus et malus'+(armes()?' par arme':'')+'</legend><div class="e-valeurs">'+valeurs+'</div></fieldset>'+
'<p>Cette pièce disparaîtra à la fin de l’essai ou en changeant de rubrique.</p>'+
'<button class="d-exam" data-creer type="submit">'+libre+'Ajouter à l’essai</button></form>');
appareil.querySelector('[name="nom"]').focus({preventScroll:true});
}
function creer(form){
const vals=new FormData(form),famille=vals.get('famille');
const nom=String(vals.get('nom')||'').trim();
const type=armes()?'armes':famille;
const nature=armes()?arm.familles[famille]:types[type][0];
const o=ajouter([{nom:nom||nature+' d’essai',nature,art:armes()?famille:types[type][1],
quantite:+vals.get('quantite')||1,places:+vals.get('places')||1,
bonus:['vitalite','vitesse','degats'].map(k=>Number(vals.get(k))||0)}],type,false,true);
clore();modeStock('reserve',o);
rendre(armes()?'[data-lame][aria-pressed=true]':'[data-tenue][aria-pressed=true]',true);ton([392,494],.02);
}
function projections(ecarts){
const diff=difference();
const grand=ecarts.some((n,i)=>long(n)||long(bases[i]+diff[i]+n));
return '<div class="e-projection'+(grand?' e-long':'')+'"><small>Après échange · '+(d.niveau==null?'Hors bonus de niveau':'À pied')+'</small><div>'+ecarts.map((n,i)=>
'<span title="'+chiffres[i]+'">'+signe(i)+nombre(bases[i]+diff[i]+n)+(n?'<em class="'+couleur(n)+'">'+delta(n)+'</em>':'')+'</span>').join('')+'</div></div>';
}
function comparer(o,autreId=''){
const liste=items.filter(p=>p.type===o.type&&p!==o);
if(!liste.length){
peindre('Comparaison',o.nom,'<div class="e-unique">'+embleme(o.art)+'<p>Tu n’as qu’une pièce de cette famille. Ajoute une pièce temporaire pour comparer ses bonus.</p>'+
'<button data-nouveau class="d-exam">'+libre+'Essai libre</button></div>');return;
}
const prefere=actif()?liste.find(p=>p.q>p.essai):liste.find(p=>p.essai);
const autre=liste.find(p=>p.id===autreId)||prefere||liste[0];
const a=actif()?o:autre,b=actif()?autre:o;
const etat=p=>p.libre?'Essai libre':!p.essai?'En réserve':p.essai!==p.base?'En essai':'Équipée';
const grand=chiffres.some((_,i)=>long(unite(a,i))||long(unite(b,i))||long(unite(b,i)-unite(a,i)));
const monture=p=>'<div class="e-identite"><span class="t-insigne">'+embleme(p.art)+'</span><b>'+titre(p)+'</b><small>'+
etat(p)+'</small></div>';
const cible=liste.length>1?'<label class="e-face">Comparer avec<select data-opposant>'+liste.map(p=>
'<option value="'+p.id+'"'+(p===autre?' selected':'')+'>'+esc(p.nom)+' · '+etat(p)+'</option>').join('')+'</select></label>':'';
const ligne=(nom,x,y,inverse=false)=>{
const n=y-x;
return '<div class="e-ligne-stat"><span>'+nombre(x)+'</span><span>'+nom+'</span><span>'+nombre(y)+'</span><b class="'+couleur(inverse?-n:n)+'">'+(n?delta(n):'—')+'</b></div>';
};
const comparaison=chiffres.map((n,i)=>ligne(signe(i)+n,unite(a,i),unite(b,i))).join('')+
(armes()?ligne(ico('armes')+'Places',a.cout,b.cout,true):'');
const candidat=!actif()?o:b.q>b.essai?b:null;
const action=candidat?'<button data-choisir-comparaison class="d-exam">'+etoile+'Essayer '+esc(candidat.nom)+'</button>':'<p>Ces deux armes sont équipées.</p>';
enCours={o,candidat,retirer:a.essai?[a]:[]};
peindre('Comparaison',armes()?'Par arme':libelles[o.type],
cible+'<div class="e-duo">'+monture(a)+ico('retour')+monture(b)+'</div><div class="e-table'+(grand?' e-long':'')+'">'+comparaison+'</div>'+action);
}
function substituer(o,retirees=[]){
const choix=[];
for(const a of armesPortee())for(let j=0;j<a.essai;j++)choix.push({piece:a,rang:j,retire:j===0&&retirees.includes(a)});
enCours={o,choix};
peindre('Changer d’armes','Essayage',
'<div class="e-candidat">'+embleme(o.art)+'<strong>'+titre(o)+'</strong></div>'+
'<p>Choisis les armes à retirer pour cet essai.</p><div class="e-remplace">'+choix.map(({piece:p,rang},i)=>
'<button data-liberer="'+i+'">'+embleme(p.art)+'<span>'+titre(p)+(p.essai>1?' · '+arm.romain(rang+1):'')+'</span><b></b></button>').join('')+'</div>'+
'<div class="e-apres" role="status"></div><button data-valider class="d-exam">'+etoile+'Valider l’essai</button>');
apercuEchange();
}
function apercuEchange(){
const {o,choix}=enCours;
const retirees=choix.filter(v=>v.retire).map(v=>v.piece);
const pris=places()+o.cout-retirees.reduce((s,p)=>s+p.cout,0);
const manque=pris-arm.capacite;
appareil.querySelectorAll('[data-liberer]').forEach((b,i)=>{
b.setAttribute('aria-pressed',String(choix[i].retire));b.querySelector('b').textContent=choix[i].retire?'Retirée':'Conservée';
});
appareil.querySelector('.e-apres').innerHTML='<div class="e-place-apres">'+jauge(pris,arm.capacite)+
(manque>0?'<span class="e-perte">'+manque+' place'+(manque>1?'s':'')+' à libérer</span>':'<span>Places après échange</span>')+'</div>'+
projections(chiffres.map((_,i)=>unite(o,i)-retirees.reduce((v,p)=>v+unite(p,i),0)));
appareil.querySelector('[data-valider]').disabled=manque>0;
}
function valider(){
const {o,choix}=enCours;
const sorties=choix.filter(c=>c.retire).map(c=>c.piece);
if(places()+o.cout-sorties.reduce((s,a)=>s+a.cout,0)>arm.capacite||o.q<=o.essai)return;
sorties.forEach(p=>p.essai--);o.essai++;clore();miseAJour(o);
}
appareil.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='e-libre')creer(e.target)});
appareil.addEventListener('change',e=>{if(e.target.matches('[data-opposant]')){
comparer(enCours.o,e.target.value);appareil.querySelector('[data-opposant]')?.focus({preventScroll:true});
}});
appareil.addEventListener('cancel',()=>{enCours=null});
appareil.addEventListener('click',e=>{
if(e.target===appareil){
const r=appareil.getBoundingClientRect();
if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)clore();
return;
}
const a=e.target.closest('button')?.dataset;if(!a)return;
if('clore'in a)clore();
if('nouveau'in a)libreObjet();
if('choisirComparaison'in a){
const {candidat,retirer}=enCours;clore();essayer(candidat,retirer);
}
if('liberer'in a){
const ligne=enCours.choix[+a.liberer];ligne.retire=!ligne.retire;apercuEchange();
}
if('valider'in a)valider();
});
bilan.addEventListener('click',e=>{if(e.target.closest('[data-reset-essai]'))effacer()});
contenu.addEventListener('input',e=>{
if(e.target.matches('[data-chercher]')){
vue().mot=e.target.value;rendre('[data-chercher]');
}
});
contenu.addEventListener('click',e=>{
const b=e.target.closest('.e-armoire button');if(!b)return;
const a=b.dataset,v=vue();
if('essayage'in a)entrer();
else if('finEssai'in a)sortir();
else if(a.stock||'basculer'in a){
modeStock(a.stock||'reserve');rendre('[data-stock="'+v.stock+'"]');ton([330],.016);
}else if(a.lame||a.tenue){
if(a.lame)selection().armes=a.lame;
if(a.tenue)v.type=a.tenue;
rendre(a.lame?'[data-lame][aria-pressed=true]':'[data-tenue][aria-pressed=true]',true);ton([330,440],.014);
}else if(a.piece)changerPiece(+a.piece);
else if(a.pageArmes)changerArme(+a.pageArmes,true);
else if('nettoyer'in a){v.mot='';rendre('[data-chercher]')}
else if('libre'in a||'nouveau'in a)libreObjet();
else if('effacerLibre'in a){const o=courant();if(o.libre){items=items.filter(p=>p!==o);rendre()}}
else if('retirer'in a)retirer(courant());
else if('essayer'in a)essayer(courant());
else if('comparer'in a)comparer(courant());
});
function clavier(id,e){
if(!['armes','penderie'].includes(id)||e.altKey||e.ctrlKey||e.metaKey)return false;
const k=e.key,x=e.target;
if(x.matches('[data-chercher]')){
if(k==='Escape'&&vue().mot){e.preventDefault();vue().mot='';rendre('[data-chercher]');return true}
if(k==='Enter'){e.preventDefault();$('[data-lame][aria-pressed=true]')?.focus();return true}
if(k!=='Escape')return true;
}
if(k==='Escape'&&consultation){e.preventDefault();sortir();return true}
const pas=['ArrowRight','ArrowDown','PageDown'].includes(k)?1:-1;
if(x.closest('[data-stock]')&&['ArrowLeft','ArrowRight'].includes(k)){
e.preventDefault();$('[data-stock][aria-pressed=false]').click();return true;
}
if(armes()&&['PageUp','PageDown'].includes(k)&&listeFiltre().length>3){
e.preventDefault();changerArme(pas,true);return true;
}
if(armes()&&['ArrowDown','ArrowUp'].includes(k)&&x.matches('[data-lame]')){
e.preventDefault();changerArme(pas);return true;
}
if(!armes()&&x.matches('[data-tenue],[data-piece]')){
if(['ArrowDown','ArrowUp'].includes(k)){
e.preventDefault();const i=suivants(slots.indexOf(vue().type)+pas,slots.length);
$('[data-tenue="'+slots[i]+'"]').click();return true;
}
if(['ArrowLeft','ArrowRight'].includes(k)&&disponibles(vue().type).length>1){
e.preventDefault();changerPiece(pas);return true;
}
}
return false;
}
return {ouvrir,clavier};
};
;
'use strict';
window.classementLots=(()=>{
const genres={
 familier:['Familier','Familiers','chat'],monture:['Monture','Montures','monture'],
 compagnon:['Compagnon','Compagnons','compagnon'],'familier-compagnon':['Familier-compagnon','Familiers-compagnons','compagnon'],
 accessoire:['Accessoire','Accessoires','joyau'],artefact:['Artefact','Artefacts','artefact'],
 'porte-bonheur':['Porte-bonheur','Porte-bonheurs','bracelet'],enchantement:['Enchantement','Enchantements','enchantement'],
 sceau:['Sceau','Sceaux','sceau'],'objet-special':['Objet spécial','Objets spéciaux','reliques'],
 sac:['Sac à dos','Sacs à dos','sac'],respirateur:['Respirateur','Respirateurs','respirateur'],
 terrestre:['Véhicule terrestre','Terrestres','oeuf'],marin:['Véhicule marin','Marins','oeuf'],volant:['Véhicule volant','Volants','oeuf']
};
const groupes={
 partenaires:['Partenaires',['familier','monture','compagnon','familier-compagnon']],
 bonus:['Objets et bonus',['accessoire','artefact','porte-bonheur','enchantement']],
 speciaux:['Sceaux et objets spéciaux',['sceau','objet-special']],
 expedition:['Expédition',['sac','respirateur']],
 milieux:['Véhicules',['terrestre','marin','volant']]
};
const groupeDe=new Map(Object.entries(groupes).flatMap(([g,[,cles]])=>cles.map(cle=>[cle,g])));
const equipements=['bonus','speciaux','expedition'];
const declencheurs={base:'Permanent',combat:'Début de combat',terrain:'Selon le terrain',usage:'À l’utilisation',independant:'Caractéristiques du partenaire',bord:'À bord uniquement'};
function decrire(o,cat){
 let cle='';
 if(cat==='familier')cle=groupeDe.get(o.partenaire)==='partenaires'?o.partenaire:'familier';
 if(cat==='autres'||cat==='accessoires'){
  if(o.type==='coffre'&&o.acquisition==='bracelet-dore')cle='porte-bonheur';
  else if(o.id==='aventurier')cle='sceau';
  else cle=equipements.includes(groupeDe.get(o.sousType))?o.sousType:'accessoire';
 }
 const vehicule=cat==='vehicules'||cat==='vehicule';
 if(vehicule&&groupeDe.get(o.milieu)==='milieux')cle=o.milieu;
 const [nom,pluriel,art]=genres[cle]||[];
 const groupe=groupeDe.get(cle);
 const filtres=cle?['genre-'+cle,'groupe-'+groupe]:[];
 if(o.favori)filtres.push('favoris');
 const relique=groupe==='bonus'||groupe==='speciaux';
 if(relique)filtres.push('groupe-reliques');
 const details=[];
 if(cle==='enchantement'&&o.ecole)details.push('Type · '+o.ecole);
 const activation=window.activationObjet(o);
 if((activation!=='base'||o.type==='autres')&&Object.hasOwn(declencheurs,activation))details.push(declencheurs[activation]);
 if(Number.isInteger(o.usages))details.push('Usages restants · '+o.usages+(o.maximum?' / '+o.maximum:''));
 if(vehicule&&o.placesVehicule)details.push(o.placesVehicule+' place'+(o.placesVehicule>1?'s':''));
 const insigne=relique?'Reliques':groupe==='expedition'?'Expédition':'';
 const mots=[o.favori?'Favoris':'',nom,pluriel,groupes[groupe]?.[0],insigne,...details].join(' ');
 return {nom,art,insigne,details,mots,filtres};
}
function options(lots){
 const disponibles=new Set(lots.flatMap(x=>x.classement.filtres));
 function ligne(cle,nom){return disponibles.has(cle)?'<option value="'+cle+'">'+nom+'</option>':''}
 function bloc(titre,contenu){return contenu?'<optgroup label="'+titre+'">'+contenu+'</optgroup>':''}
 const rubriques=ligne('groupe-reliques','Reliques')+equipements.map(g=>ligne('groupe-'+g,groupes[g][0])).join('');
 return ligne('favoris','Favoris')+bloc('Sac d’équipements',rubriques)+Object.values(groupes).map(([titre,cles])=>
  bloc(titre,cles.map(k=>ligne('genre-'+k,genres[k][1])).join(''))).join('');
}
return {decrire,options};
})();
window.creerRangements=function({contenu,ico,embleme,esc,ton,signe}){
const d=window.INVENTAIRE,$=s=>contenu.querySelector(s),tous=s=>contenu.querySelectorAll(s);
const petit=matchMedia('(max-width:680px)');
const etoile=ico('etoile'),fleche=ico('retour');
const cercle='<svg aria-hidden="true" viewBox="0 0 400 400" class="d-cercle"><use href="#ex-astrolabe"/></svg>';
const types={casque:['Casque','casque','Aucun casque'],armure:['Armure','penderie','Aucune armure'],bottes:['Bottes','bottes','Aucune paire de bottes']};
const rubriques={
tout:['Tout','coffre'],actifs:['Équipés','vahresh'],accessoires:['Équipements','sac'],
vehicules:['Véhicules','oeuf'],ressources:['Ressources','pierre'],consommables:['Consommables','fiole'],
quetes:['Quêtes','rouleau'],curiosites:['Curiosités','joyau']
};
const propre=x=>String(x||'').toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const suivants=(i,n)=>(i%n+n)%n;
const chiffres=['Vitalité','Vitesse','Dégâts'];
const nombre=n=>new Intl.NumberFormat('fr-FR').format(n);
const delta=n=>(n<0?'−':'+')+nombre(Math.abs(n));
const contient=o=>o&&String(o.nom||'').trim();
const verifierArt=(o,defaut)=>o.art&&/^[a-z0-9-]+$/.test(o.art)&&document.getElementById('art-'+o.art)?o.art:defaut;
function objet(o,type,rang,porte){
let cat=type==='autres'?'accessoires':type==='vehicule'?'vehicules':propre(o.categorie);
if(!Object.hasOwn(rubriques,cat)||['tout','actifs'].includes(cat))cat='curiosites';
const q=Number.isSafeInteger(+o.quantite)&&+o.quantite>0?+o.quantite:1;
const classement=window.classementLots.decrire(o,cat);
return {...o,cat,type,rang,porte,q,classement,nom:q>1&&o.pluriel?o.pluriel:o.nom,
art:verifierArt(o,types[type]?.[1]||classement.art||rubriques[cat][1]),
source:/^https?:\/\/[^\s]+$/i.test(o.source)?o.source:'',
valeurs:chiffres.map((_,i)=>Number.isFinite(+o.bonus?.[i])?+o.bonus[i]*q:0)};
}
function lire(liste,type,actif){
return (Array.isArray(liste)?liste:[]).flatMap((o,i)=>contient(o)?[objet(o,type,i,actif)]:[]);
}
function statistique(o){
const lignes=o.valeurs.map((n,i)=>n?'<span class="'+(n<0?'defaveur':'')+'">'+signe(i)+'<b>'+delta(n)+'</b> '+chiffres[i]+'</span>':'').join('');
return lignes?'<div class="d-stats">'+lignes+'</div>':'';
}
function provenance(o){
const marque=o.acquisition?'<button data-aller="registre" data-carnet-cle="'+esc(o.acquisition)+'" aria-label="Voir la fiche du carnet" title="Voir la fiche du carnet">'+embleme('registre')+'</button>':o.porte?'<button data-aller="registre" aria-label="Consulter les provenances" title="Consulter les provenances">'+embleme('registre')+'</button>':embleme('registre');
const lien=o.source?'<a target="_blank" rel="noopener noreferrer" href="'+esc(o.source)+'" aria-label="Obtention de '+esc(o.nom)+' sur Dùralas">'+esc(o.recit||o.origine||'Obtention')+ico('lien')+'</a>':(o.origine||o.recit?'<em>'+esc(o.origine||o.recit)+'</em>':'<em class="trace-absente">Non consignée</em>');
return '<div class="d-provenance">'+marque+'<span><small>Provenance</small>'+lien+'</span></div>';
}
const consulter=o=>o.porte?'<button class="d-exam" data-aller="vahresh" data-fiche-type="'+o.type+'" data-rang-piece="'+o.rang+'" title="Examiner dans l’équipement">'+ico('loupe')+'Examiner</button>':'';
const registre='<button class="d-registre" data-aller="registre">'+embleme('registre')+'Consulter les provenances <span aria-hidden="true">›</span></button>';
function defiler(zone){
if(!petit.matches||!zone)return;
const r=zone.getBoundingClientRect();
if(r.bottom>innerHeight+8&&r.top>innerHeight*.45)zone.scrollIntoView({block:'end',behavior:'instant'});
}
function texte(o){
let s=o.description||o.note||'';
return s?'<p>'+esc(s)+'</p>':'';
}
function supplement(o){
const capacites=(o.capacites||[]).map(c=>'<div class="d-effet"><strong>'+esc(c.nom)+'</strong>'+(c.statut?' · '+esc(c.statut):'')+'<p>'+esc(c.texte)+'</p></div>').join('');
return (o.precision?'<p>'+esc(o.precision)+'</p>':'')+capacites;
}
const panneaux=(tag,contenuTexte)=>'<div class="d-pages"><button data-'+tag+'="-1" aria-label="'+(tag==='page'?'Page précédente':'Pièce précédente')+'">'+fleche+'</button><span>'+contenuTexte+'</span><button data-'+tag+'="1" aria-label="'+(tag==='page'?'Page suivante':'Pièce suivante')+'">'+fleche+'</button></div>';
let collection=[],resultats=[],groupe='tout',rubrique='',saisie='',selection=0;
const lot=12;
function coffre(){
collection=[...lire(d.autres,'autres',true),...lire(d.vehicule,'vehicule',true),...lire(d.coffre,'coffre',false)];
collection.sort((a,b)=>Number(!!b.favori)-Number(!!a.favori));
collection.forEach((o,i)=>{
o.id=i;
o.cle=propre([o.nom,o.nature,o.recit,o.origine,o.description,o.precision,rubriques[o.cat][0],o.classement.mots,
...(o.capacites||[]).flatMap(c=>[c.nom,c.statut,c.texte])].join(' '));
});
const disponibles=new Set(collection.map(o=>o.cat));
const mixtes=collection.some(o=>o.porte)&&collection.some(o=>!o.porte);
const filtres=Object.keys(rubriques).filter(c=>c==='tout'||(c==='actifs'?mixtes:disponibles.has(c)));
if(!filtres.includes(groupe))groupe='tout';
const onglets=filtres.map(c=>{
const titre=c==='accessoires'?'Sac d’équipements':rubriques[c][0];
return '<button data-filtre="'+c+'" title="'+titre+'" aria-label="'+titre+'">'+embleme(rubriques[c][1])+'<span>'+rubriques[c][0]+'</span></button>';
}).join('');
contenu.innerHTML='<section class="damier" aria-label="Contenu du coffre">'+
'<div class="d-compteur"></div><div class="d-recherche">'+ico('loupe')+'<input autocomplete="off" type="text" spellcheck="false" id="d-recherche" aria-label="Rechercher dans le coffre" placeholder="Rechercher"><button data-effacer aria-label="Effacer la recherche" hidden>'+ico('fermer')+'</button></div>'+
'<nav aria-label="Catégories du coffre" class="d-filtres" data-taille="'+filtres.length+'">'+onglets+'</nav>'+
'<label class="d-affiner" hidden><select id="d-rubrique" aria-label="Sous-rubrique du coffre"></select>'+fleche+'</label>'+
'<div class="d-grille" role="group" aria-label="Objets"></div><div class="d-bas"></div>'+
'<article class="d-lecture" tabindex="0" aria-label="Objet sélectionné"></article><div role="status" class="d-annonce"></div></section>';
const champ=$('#d-recherche');champ.value=saisie;
champ.oninput=()=>{saisie=champ.value;actualiser()};
$('#d-rubrique').onchange=e=>{rubrique=e.target.value;actualiser();ton([330],.014)};
affiner();
actualiser();
}
const dansGroupe=o=>groupe==='tout'||(groupe==='actifs'?o.porte:o.cat===groupe);
function affiner(){
const liste=$('#d-rubrique'),options=window.classementLots.options(collection.filter(dansGroupe));
const generale={accessoires:'Sac d’équipements',vehicules:'Tous les milieux',actifs:'Tous les objets portés'}[groupe]||'Toutes les rubriques';
liste.innerHTML='<option value="">'+generale+'</option>'+options;
liste.value=rubrique;
if(liste.selectedIndex===-1)liste.value=rubrique='';
liste.parentNode.hidden=!options;
$('.damier').classList.toggle('d-avec-rubriques',!!options);
}
function actualiser(){
const mots=saisie.split(/\s+/).map(propre).filter(Boolean);
resultats=collection.filter(o=>dansGroupe(o)&&(!rubrique||o.classement.filtres.includes(rubrique))&&mots.every(m=>o.cle.includes(m)));
const n=resultats.length;
if(n&&!resultats.some(o=>o.id===selection))selection=resultats[0].id;
$('.d-compteur').innerHTML=embleme('coffre')+'<span>'+(n===collection.length?n:n+' / '+collection.length)+' objet'+(collection.length>1?'s':'')+'</span>';
$('[data-effacer]').hidden=!saisie;
tous('[data-filtre]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filtre===groupe)));
remplir();
}
const position=()=>resultats.findIndex(o=>o.id===selection);
function remplir(){
const page=Math.max(0,Math.floor(position()/lot)),pages=Math.ceil(resultats.length/lot);
const visibles=resultats.slice(page*lot,(page+1)*lot);
const peu=resultats.length<=6;
$('.damier').classList.toggle('d-reduit',peu);
const grille=$('.d-grille');
grille.innerHTML=visibles.map(o=>{
const nom=String(o.nom);
return '<button class="d-case" data-objet="'+o.id+'" aria-label="'+esc(nom+' × '+o.q+(o.porte?' · Équipé':'')+(o.favori?' · Favori':''))+'" title="'+esc(nom)+'" aria-pressed="'+(selection===o.id)+'">'+
'<span class="d-medaille">'+embleme(o.art)+'</span><span class="d-nom'+(nom.length>24?' d-long':'')+'">'+esc(nom)+'</span>'+
(o.favori?'<span class="d-favori" title="Favori" aria-hidden="true">★</span>':'')+'<span class="d-q">×'+nombre(o.q)+'</span>'+(o.porte?'<span class="d-equipe" title="Équipé">'+etoile+'</span>':'')+'</button>';
}).join('')+Array.from({length:Math.max(0,(peu?6:lot)-visibles.length)},()=>'<span aria-hidden="true" class="d-libre">'+etoile+'</span>').join('');
const bas=$('.d-bas');
bas.innerHTML=pages>1?panneaux('page',(page+1)+' / '+pages):registre;
voirObjet();
}
function voirObjet(){
const o=resultats[position()],lecture=$('.d-lecture');
tous('[data-objet]').forEach(b=>b.setAttribute('aria-pressed',String(o?.id===+b.dataset.objet)));
const vide=!o,archive=collection.length;
const entree=$('.d-bas .d-registre');
if(entree){
if(o?.acquisition&&!o.porte){
entree.dataset.carnetCle=o.acquisition;
entree.innerHTML=embleme('registre')+'Voir la provenance <span aria-hidden="true">›</span>';
}else{
delete entree.dataset.carnetCle;
entree.innerHTML=embleme('registre')+'Consulter les provenances <span aria-hidden="true">›</span>';
}
}
$('.damier').classList.toggle('d-vide',vide);
$('.d-annonce').textContent=resultats.length+' résultat'+(resultats.length>1?'s':'')+(o?' · '+o.nom+' · '+o.q+(o.favori?' · Favori':''):'');
if(vide){
lecture.innerHTML='<div class="d-absent">'+embleme('coffre')+'<h3>'+(archive?'Aucun objet trouvé':'Le coffre est vide')+'</h3>'+(archive?'<button class="d-exam" data-reset>Tout afficher</button>':'')+'</div>';
}else{
const famille=o.classement.nom||o.nature||(o.cat==='vehicules'?'Véhicule':rubriques[o.cat][0]);
const details=o.classement.details.slice();
if(o.nature&&![famille,'Accessoire','Véhicule'].some(n=>propre(n)===propre(o.nature)))details.unshift(o.nature);
const mentions=details.length?'<div class="d-mentions">'+details.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>':'';
const statut=(o.porte?'Équipé':'En réserve')+(o.favori?' · Favori':'');
const qte=o.q>1?' ×'+nombre(o.q):'';
lecture.innerHTML='<div class="d-portrait">'+cercle+embleme(o.art)+'</div><div class="d-sujet">'+
'<div class="d-genre">'+esc(famille)+etoile+statut+'</div><h3 class="'+(o.nom.length>24?'d-long':'')+'">'+esc(o.nom)+qte+'</h3>'+
'<i class="d-trait"></i>'+mentions+statistique(o)+texte(o)+supplement(o)+
(o.mot?'<blockquote>« '+esc(o.mot)+' »</blockquote>':'')+
'<div class="d-actions">'+provenance(o)+consulter(o)+'</div></div>';
}
lecture.scrollTop=0;
}
function choisir(id,focus=false){
const avant=position();selection=id;
if(Math.floor(avant/lot)!==Math.floor(position()/lot))remplir();else voirObjet();
if(focus)$('[data-objet][aria-pressed=true]')?.focus({preventScroll:true});
ton([392,494],.013);
}
function tourner(pas,via=''){
const pages=Math.ceil(resultats.length/lot);
if(pages<2)return;
selection=resultats[suivants(Math.floor(position()/lot)+pas,pages)*lot].id;
remplir();ton([293,392],.017);
if(via)$('[data-page="'+via+'"]')?.focus({preventScroll:true});
else $('[data-objet][aria-pressed=true]')?.focus({preventScroll:true});
}
function vider(tout=false){
saisie='';$('#d-recherche').value='';
if(tout){groupe='tout';rubrique='';affiner()}
actualiser();$('#d-recherche').focus({preventScroll:true});
}
const cabine=window.creerEssayage({contenu,ico,embleme,esc,ton,signe,types,propre,suivants,chiffres,nombre,delta,
lire,statistique,provenance,consulter,registre,defiler,texte,supplement,panneaux});
contenu.addEventListener('click',e=>{
if(!e.target.closest('#fiche[data-carte=coffre]'))return;
const bouton=e.target.closest('button');
if(!bouton)return;
const a=bouton.dataset;
if(a.filtre){groupe=a.filtre;rubrique='';affiner();actualiser();ton([330],.014)}
if(a.effacer!==undefined||a.reset!==undefined)vider(a.reset!==undefined);
if(a.objet!==undefined){choisir(+a.objet);defiler($('.d-lecture'))}
if(a.page)tourner(+a.page,a.page);
});
function clavier(id,e){
if(e.ctrlKey||e.altKey||e.metaKey)return false;
const k=e.key;
if(id==='coffre'){
const champ=$('#d-recherche');
if(e.target===$('#d-rubrique'))return k!=='Escape';
if(e.target===champ){
if(k==='Escape'&&saisie){e.preventDefault();vider();return true}
if(k==='Enter'){e.preventDefault();champ.blur();$('[data-objet][aria-pressed=true]')?.focus({preventScroll:true});return true}
return k!=='Escape';
}
if(k==='/'){e.preventDefault();champ.focus();return true}
if(k==='PageUp'||k==='PageDown'){
if(e.target.closest('.d-lecture'))return false;
e.preventDefault();tourner(k==='PageUp'?-1:1);return true;
}
if(e.target.closest('[data-objet]')&&resultats.length){
const n=(petit.matches||$('.damier').classList.contains('d-reduit'))?3:4;
const pas={ArrowRight:1,ArrowLeft:-1,ArrowUp:-n,ArrowDown:n}[k];
if(pas){e.preventDefault();choisir(resultats[suivants(position()+pas,resultats.length)].id,true);return true}
}
if(e.target.matches('[data-filtre]')&&['ArrowLeft','ArrowRight'].includes(k)){
const onglets=[...tous('[data-filtre]')];
const cible=onglets[suivants(onglets.indexOf(e.target)+(k==='ArrowRight'?1:-1),onglets.length)];
e.preventDefault();cible.focus();cible.click();return true;
}
}
return cabine.clavier(id,e);
}
return {coffre,tenues:()=>cabine.ouvrir('tenues'),armes:()=>cabine.ouvrir('armes'),clavier};
};
;
'use strict';
window.creerGrandLivre=function({nom,ico,embleme,ton,esc,or,jour,titre,pluriel,canon,prix}){
const $=id=>document.getElementById(id),vue=$('g-livre'),note=$('g-note');
const mois=['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const normal=s=>canon(s).replace(/œ/g,'oe').replace(/[’‘]/g,"'").replace(/(\d)[\u00a0\u202f ](?=\d{3}(?:\D|$))/g,'$1');
const dateLongue=date=>!date?'Sans date':Number(date.slice(8))+' '+mois[Number(date.slice(5,7))-1].toLowerCase()+' '+date.slice(0,4);
const recent=()=>$('chambre').classList.contains('fixe')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const entier=new Intl.NumberFormat('fr-FR');
const fleche=ico('retour'),entrelacs='<span class="g-signe" aria-hidden="true">'+ico('etoile')+'</span>';
const fermer=(id,texte)=>'<button type="button" class="g-croix" id="'+id+'" title="'+texte+'" aria-label="'+texte+'">'+ico('fermer')+'</button>';
const gain=o=>o.sens==='gain',mt=o=>(gain(o)?'+':'−')+prix(o.montant);
const rp=(o,texte='')=>o.source?'<a class="g-rp" href="'+esc(o.source)+'" aria-label="Ouvrir le RP · '+esc(titre(o))+'" title="Ouvrir le RP" target="_blank" rel="noopener noreferrer">'+texte+ico('lien')+'</a>':'';
let donnees,index=[],choix=[],filtre='tout',periode='',terme='',numero=0,taille=6,double=true,dernier=0,compte=0;
let actif=false,entre=0,sort=0,etiquette='',animation=null,calque=null,glisse=null;
function preparer(etat){
donnees=etat;
vue.classList.toggle('g-vierge',!etat.lignes.length);
index=etat.lignes.map(o=>({o,texte:normal([titre(o),o.date,jour(o.date),o.sens,or(o.montant),dateLongue(o.date),o.date.split('-').reverse().join('/'),o.montant,o.source].join(' • '))}));
const periodes=new Map();
for(const {o} of index){
if(!o.date)continue;
const an=o.date.slice(0,4);
if(!periodes.has(an))periodes.set(an,new Set());
periodes.get(an).add(o.date.slice(0,7));
}
$('g-periode').disabled=!periodes.size;
$('g-periode').innerHTML='<option value="">Toute période</option>'+[...periodes].map(([an,liste])=>
'<optgroup label="'+an+'"><option value="'+an+'">Année '+an+'</option>'+
[...liste].map(m=>'<option value="'+m+'">'+mois[+m.slice(5)-1]+' '+an+'</option>').join('')+'</optgroup>').join('');
}
function dimens(){
double=innerWidth>=780;
taille=innerHeight<495?4:innerHeight<630?5:6;
if(!double&&innerHeight<675)taille=4;
compte=taille*(double?2:1);
vue.classList.toggle('g-simple',!double);
vue.style.setProperty('--rang',taille);
}
function filtrer(){
const q=normal(terme).split(/\s+/).filter(Boolean);
choix=[];
for(const {o,texte} of index){
if((filtre==='tout'||o.sens===filtre)&&o.date.startsWith(periode)&&q.every(x=>texte.includes(x)))choix.push(o);
}
entre=sort=0;
for(const o of choix){if(gain(o))entre+=o.montant;else sort+=o.montant}
actif=!!(periode||q.length||filtre!=='tout');
for(const b of vue.querySelectorAll('[data-g-filtre]'))b.setAttribute('aria-pressed',String(b.dataset.gFiltre===filtre));
etiquette=pluriel(choix.length);
$('g-compte').textContent=etiquette;
$('g-compte').title=actif?'Effacer les filtres':'Nombre d’écritures';
$('g-compte').disabled=!actif;
$('g-compte').setAttribute('aria-label',etiquette+(actif?' · Effacer les filtres':''));
}
function ligne(o){
const jourCourt=jour(o.date).split(/\s+/);
return '<li class="g-ligne g-'+o.sens+'"><button class="g-detail" type="button" data-detail="'+o.i+'" aria-haspopup="dialog" title="'+esc(titre(o))+'">'+
(o.date?'<time datetime="'+o.date+'" aria-label="'+dateLongue(o.date)+'"><b>'+jourCourt[0]+' '+jourCourt[1]+'</b><small>'+jourCourt[2]+'</small></time>':'<span class="g-jour"><b>Sans</b><small>date</small></span>')+
'<span class="g-lib">'+esc(titre(o))+'</span>'+
'<span class="g-chiffre'+(o.montant>999999||Math.abs(o.solde)>9999999?' g-large':'')+'"><b>'+mt(o)+'</b><small>Solde &nbsp;'+or(o.solde)+'</small></span></button>'+rp(o)+'</li>';
}
function bilan(){
const ecart=entre-sort;
return '<section class="g-bilan"><h3>'+(actif?'Bilan de la sélection':'Bilan du livre')+'</h3>'+
'<div><span>Gains</span><strong>'+(entre?'+':'')+or(entre)+'</strong></div><div><span>Pertes</span><strong>'+(sort?'−':'')+or(sort)+'</strong></div>'+
'<div><span>Variation</span><strong>'+(ecart>0?'+':'')+or(ecart)+'</strong></div></section>';
}
function colophon(){
return '<div class="g-exlibris" aria-hidden="true"><svg class="g-blason" viewBox="0 0 80 80"><use href="#g-cire"/></svg><span>'+esc(nom)+'</span></div>';
}
function feuille(droite,offset){
const liste=choix.slice(offset,offset+taille),n=Math.floor(offset/taille)+1;
let corps='<ol class="g-traits" aria-label="Page '+n+'">'+liste.map(ligne).join('')+'</ol>';
if(!liste.length){
if(!droite){
const marque=!double&&!index.length?'<svg class="g-blason" viewBox="0 0 80 80" aria-hidden="true"><use href="#g-cire"/></svg>':embleme('plume');
corps='<div class="g-sans">'+marque+(index.length?'<p>Aucune écriture trouvée.</p><button type="button" data-effacer>Tout afficher</button>':'<p>Le livre est encore vierge.</p>')+'</div>';
}else corps=choix.length?bilan():colophon();
}
const valeur=actif?((entre>sort?'+':'')+prix(entre-sort)):prix(donnees.solde);
const libelle=actif?(double?'Variation de la sélection':'Variation'):'Solde actuel';
const attributs='type="button" aria-haspopup="dialog" title="Consulter le bilan" data-bilan';
const titrePage=droite?'<button '+attributs+' class="g-fonds">'+embleme('balance')+'<span class="g-mesure"><span>'+libelle+'</span><strong>'+valeur+'</strong></span></button>':
'<div class="g-intitule"><span>'+(document.body.hasAttribute('data-exemple')?'Exemple':'Stellaraë')+' &nbsp;✦&nbsp; '+esc(nom)+'</span><h2><i>G</i>rand Livre</h2></div>';
return '<section class="g-feuille '+(droite?'g-droite':'g-gauche')+'">'+
'<div class="g-papier"></div><div class="g-encre" aria-hidden="true"><svg class="g-pendentif" viewBox="0 0 80 80"><use href="#g-collier"/></svg></div>'+
'<header>'+titrePage+(!double?'<button '+attributs+' class="g-mobile-solde"><span>'+libelle+'</span><b>'+valeur+'</b></button>':'')+'</header>'+
'<div class="g-texte">'+corps+'</div>'+
'<footer>'+entrelacs+'<span>'+n+'</span>'+entrelacs+'</footer></section>';
}
function montrerBilan(){
note.innerHTML='<div class="f-feuillet g-ticket g-synthese">'+fermer('g-fin','Refermer le bilan')+
'<div class="f-rubrique">'+etiquette+'</div>'+bilan().replace('<h3>','<h3 id="g-motif">')+
entrelacs+'<p>Solde actuel &nbsp; '+or(donnees.solde)+'</p></div>';
$('g-fin').onclick=()=>note.close();
note.showModal();note.scrollTop=0;ton([329.63],.014);
}
function montrerNote(o){
if(!o||!vue.open)return;
const avant=o.solde-(gain(o)?o.montant:-o.montant);
note.innerHTML='<div class="f-feuillet g-ticket g-'+o.sens+'">'+fermer('g-fin','Refermer l’écriture')+
'<div class="f-rubrique">'+(gain(o)?'Gain':'Perte')+' &nbsp;✦&nbsp; '+dateLongue(o.date)+'</div><h2 id="g-motif">'+esc(titre(o))+'</h2>'+
'<div class="g-somme">'+mt(o)+'</div>'+entrelacs+
'<div class="g-rapport"><span>Solde avant<b>'+or(avant)+'</b></span>'+fleche+'<span>Solde après<b>'+or(o.solde)+'</b></span></div>'+
rp(o,'Ouvrir le RP')+'</div>';
$('g-fin').onclick=()=>note.close();
note.showModal();note.scrollTop=0;ton([329.63],.014);
}
function arreter(){
if(animation){animation.cancel();animation=null}
if(calque){calque.remove();calque=null}
}
function tourner(avant,sens){
if(!avant||!sens||recent()||!vue.open)return;
const support=$('g-pages');
if(!double){
support.firstElementChild.animate([{transform:'translateX('+(sens*6)+'%)',opacity:.28},{transform:'none',opacity:1}],{duration:245,easing:'ease-out'});return;
}
const feuilleVolante=document.createElement('div');
feuilleVolante.className='g-volante';
const base=avant.children[sens>0?0:1],recto=avant.children[sens>0?1:0];
const verso=support.children[sens>0?0:1].cloneNode(true);
for(const el of [base,recto,verso]){
el.inert=true;el.setAttribute('aria-hidden','true');
for(const li of el.querySelectorAll('.g-ligne')){li.classList.remove('g-ligne');li.classList.add('g-fantome')}
}
const cache=document.createElement('div');cache.className='g-cache';
cache.append(base);feuilleVolante.append(recto,verso);cache.append(feuilleVolante);
support.append(cache);calque=cache;
feuilleVolante.classList.toggle('g-envers',sens<0);
const a=feuilleVolante.animate([
{transform:'rotateY(0deg) skewY(0deg)'},{transform:'rotateY('+(-sens*75)+'deg) skewY('+(-sens*3)+'deg)',offset:.45},
{transform:'rotateY('+(-sens*180)+'deg) skewY(0deg)'}
],{duration:535,easing:'cubic-bezier(.39,.12,.19,.99)',fill:'forwards'});
animation=a;
a.onfinish=()=>{if(animation===a)arreter()};
}
function afficher(sens=0){
arreter();
dernier=Math.max(0,Math.ceil(choix.length/compte)-1);
numero=Math.max(0,Math.min(numero,dernier));
vue.classList.toggle('g-unique',!dernier);
const pages=$('g-pages');
const avant=sens&&double&&!recent()?pages.cloneNode(true):null;
const debut=numero*compte;
pages.innerHTML=feuille(false,debut)+(double?feuille(true,debut+taille):'');
$('g-prec').disabled=numero===0;$('g-suiv').disabled=numero===dernier;
$('g-numero').value=numero+1;
$('g-numero').disabled=!dernier;
$('g-numero').style.width=Math.max(2.2,String(dernier+1).length+.85)+'ch';
$('g-total').textContent=entier.format(dernier+1);
$('g-unite').textContent=double?'Double page':'Page';
$('g-numero').setAttribute('aria-label',double?'Aller à la double page':'Aller à la page');
$('g-annonce').textContent=etiquette+(choix.length?', de '+(debut+1)+' à '+Math.min(debut+compte,choix.length):'');
vue.scrollTop=0;
tourner(avant,sens);
}
function aller(n){
const v=Math.max(0,Math.min(n,dernier));
if(v!==numero){const sens=Math.sign(v-numero);numero=v;afficher(sens);ton([246.94,329.63],.013)}
else $('g-numero').value=v+1;
}
function sauter(){
const v=$('g-numero').value.trim();
if(/^\d+$/.test(v)&&Number(v)>0)aller(+v-1);
else $('g-numero').value=numero+1;
}
function changer(){numero=0;filtrer();afficher()}
function effacer(){
filtre='tout';terme=periode='';$('g-recherche').value='';$('g-periode').value='';changer();
}
function monter(){
const onglets=['Tout','Gains','Pertes'].map((m,i)=>'<button type="button" data-g-filtre="'+['tout','gain','perte'][i]+'">'+m+'</button>').join('');
vue.innerHTML='<h2 id="g-titre" tabindex="-1" class="f-sr">Grand Livre de '+esc(nom)+'</h2>'+
'<header class="g-outils"><div class="g-filtres" role="group" aria-label="Type d’écriture">'+onglets+'</div>'+
'<label class="g-mois">'+ico('registre')+'<select id="g-periode" aria-label="Filtrer par mois ou année"></select></label>'+
'<label class="g-chercher">'+ico('loupe')+'<input id="g-recherche" type="search" autocomplete="off" placeholder="Motif, date, montant…" aria-label="Rechercher une écriture"></label>'+
fermer('g-fermer','Refermer le Grand Livre')+'</header>'+
'<div class="g-reliure"><div class="g-tranche"></div><div id="g-pages"></div><span class="g-signature" aria-hidden="true">'+ico('etoile')+'</span></div>'+
'<nav class="g-nav" aria-label="Feuilleter le livre"><button type="button" id="g-prec" aria-label="Feuillet précédent">'+fleche+'<span>Précédent</span></button>'+
'<div class="g-position"><button id="g-compte" type="button"></button><label><span id="g-unite"></span>'+
'<input id="g-numero" inputmode="numeric" autocomplete="off" maxlength="8"><span>sur</span><span id="g-total"></span></label></div>'+
'<button type="button" id="g-suiv" aria-label="Feuillet suivant"><span>Suivant</span>'+fleche+'</button></nav><span id="g-annonce" class="f-sr" role="status"></span>';
$('g-prec').onclick=()=>aller(numero-1);$('g-suiv').onclick=()=>aller(numero+1);
$('g-numero').onfocus=e=>e.target.select();$('g-numero').onclick=e=>e.target.select();
$('g-numero').onchange=sauter;
$('g-numero').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();sauter();e.target.blur()}};
$('g-fermer').onclick=()=>vue.close();
$('g-periode').onchange=e=>{periode=e.target.value;changer()};
$('g-recherche').oninput=e=>{terme=e.target.value;changer()};
$('g-compte').onclick=effacer;
vue.onclick=e=>{
const b=e.target.closest('button');
if(b?.dataset.gFiltre){filtre=b.dataset.gFiltre;changer();ton([330,494],.014)}
if(b?.hasAttribute('data-effacer'))effacer();
if(b?.hasAttribute('data-bilan'))montrerBilan();
if(b?.dataset.detail)montrerNote(choix.slice(numero*compte,numero*compte+compte).find(o=>o.i===+b.dataset.detail));
if(e.target===vue&&hors(e,vue))vue.close();
};
note.onclick=e=>{if(e.target===note&&hors(e,note))note.close()};
vue.addEventListener('keydown',e=>{
if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
if(e.target=== $('g-recherche')&&e.key==='Escape'&&terme){e.preventDefault();terme=e.target.value='';changer();return}
if(e.target.matches('input,select'))return;
const dest={ArrowLeft:numero-1,PageUp:numero-1,ArrowRight:numero+1,PageDown:numero+1,Home:0,End:dernier};
if(Object.hasOwn(dest,e.key)){e.preventDefault();aller(dest[e.key]);if(e.target.hasAttribute('data-detail'))$('g-fermer').focus({preventScroll:true})}
if(e.key==='/'&&index.length){e.preventDefault();$('g-recherche').focus()}
});
const pages=$('g-pages');
pages.addEventListener('touchstart',e=>{glisse=e.touches.length===1?e.touches[0]:null},{passive:true});
pages.addEventListener('touchend',e=>{
if(!glisse)return;
const doigt=e.changedTouches[0],x=doigt.clientX-glisse.clientX,y=doigt.clientY-glisse.clientY;
glisse=null;
if(Math.abs(x)>60&&Math.abs(x)>Math.abs(y)*1.8){if(e.cancelable)e.preventDefault();aller(numero+(x>0?-1:1))}
},{passive:false});
vue.addEventListener('close',()=>{arreter();glisse=null;ton([293.66,220],.015)});
window.addEventListener('resize',()=>{
if(!vue.open)return;
const avant=numero*compte;dimens();numero=Math.floor(avant/compte);afficher();
});
}
function hors(e,el){
const r=el.getBoundingClientRect();
return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;
}
return function ouvrir(etat,cle,sens){
if(!vue.children.length)monter();
if(donnees!==etat){
preparer(etat);numero=0;filtre='tout';terme=periode='';$('g-recherche').value='';
}
const depart=numero*compte;
dimens();
if(sens){
filtre=sens;terme=periode='';$('g-recherche').value='';$('g-periode').value='';filtrer();numero=0;
}else if(cle!=null){
filtre='tout';terme=periode='';$('g-recherche').value='';$('g-periode').value='';filtrer();
numero=Math.max(0,Math.floor(choix.findIndex(o=>o.i===cle)/compte));
}else{numero=Math.floor(depart/compte);filtrer()}
afficher();vue.showModal();vue.scrollTop=0;$('g-titre').focus({preventScroll:true});
if(cle!=null)montrerNote(choix.find(o=>o.i===cle));
ton([196,293.66,392],.019);
};
};
;
'use strict';
window.creerLivre=function({contenu,ico,embleme,ton,escape:esc}){
const $=id=>document.getElementById(id),dialog=$('f-dialog'),d=window.INVENTAIRE;
const nom=String(d.nom||'Vahresh'),cle='duralas.fortune.v1.'+nom;
const monnaie=new Intl.NumberFormat('fr-FR'),or=x=>monnaie.format(x).replace('-','−')+' PO';
const calendrier=new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const jour=s=>s?calendrier.format(new Date(s+'T00:00:00Z')):'Sans date';
const prix=n=>monnaie.format(n).replace('-','−')+' <span class="f-unite">PO</span>';
const format='duralas-fortune-v1';
const nombre=n=>Number.isSafeInteger(n)&&n>=0;
const titre=x=>x.motif||(x.sens==='gain'?'Gain':'Perte');
const pluriel=n=>n===1?'1 écriture':monnaie.format(n)+' écritures';
const canon=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const valideDate=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&s>='0001-01-01'&&
Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
function maintenant(){
const v=new Date();
return [v.getFullYear(),String(v.getMonth()+1).padStart(2,'0'),String(v.getDate()).padStart(2,'0')].join('-');
}
function lien(s){
if(s==='')return true;
if(typeof s!=='string'||s.length>2048||!/^https?:\/\/[^\s]+$/i.test(s))return false;
try{const u=new URL(s);return !!u.hostname&&!u.username&&!u.password}catch{return false}
}
function verifier(q){
if(!q||q.format!==format||q.personnage!==nom||!nombre(q.initial)||!Array.isArray(q.ecritures))
throw Error('Choisis une sauvegarde du livre de '+nom+'.');
let borne=q.initial;
const ecritures=q.ecritures.map(o=>{
if(!o||!nombre(o.montant)||!o.montant||!['gain','perte'].includes(o.sens)||(o.date!==''&&!valideDate(o.date))||
typeof o.motif!=='string'||o.motif.length>180||!lien(o.source))throw Error('Une écriture est invalide. Vérifie le fichier.');
borne+=o.montant;
if(!nombre(borne))throw Error('Ces montants dépassent la capacité du registre.');
const {sens,date,motif,montant,source}=o;
return {sens,date,motif,montant,source};
});
return {format,personnage:nom,initial:q.initial,ecritures};
}
function calcul(q){
let solde=q.initial,gains=0,pertes=0;
const lignes=q.ecritures.map((o,i)=>({...o,i})).sort((a,b)=>a.date.localeCompare(b.date)||a.i-b.i);
for(const o of lignes){
if(o.sens==='gain'){gains+=o.montant;solde+=o.montant}
else{pertes+=o.montant;solde-=o.montant}
o.solde=solde;
}
return {solde,gains,pertes,lignes:lignes.reverse()};
}
const vierge={format,personnage:nom,initial:nombre(d.or)?d.or:0,ecritures:[]};
const extrait=$('f-public').textContent.trim(),publie=extrait!=='null';
const lecture=true;
const grandLivre=window.creerGrandLivre({nom,ico,embleme,ton,esc,or,jour,titre,pluriel,canon,prix});
const autonome=!!$('licences');
let modele='';
if(!lecture){
const copie=document.documentElement.cloneNode(true);
copie.querySelectorAll('script[src]').forEach(s=>{if(!/^[a-z0-9-]+[.]js$/i.test(s.getAttribute('src')))s.remove()});
modele='<!doctype html>\n'+copie.outerHTML;
}
let brut=null,livre=vierge,temporaire=false,defaut=false,conflit=false;
function charger(){
if(publie){
try{livre=verifier(JSON.parse(extrait))}catch{defaut=true}
return;
}
if(lecture&&location.protocol!=='file:')return;
try{brut=localStorage.getItem(cle)}catch{temporaire=true;return}
try{livre=brut==null?vierge:verifier(JSON.parse(brut));defaut=false}
catch{defaut=true}
}
charger();
let etat=calcul(livre),filtre='tout',terme='',page=0;
const lot=30;
function noter(q,restauration){
let proposition;
try{proposition=verifier(q)}catch(e){alerte(e.message);return false}
if(lecture)return false;
if(defaut&&!restauration){
alerte('Le registre enregistré est illisible. Restaure une sauvegarde avant de le modifier.');
return false;
}
const texte=JSON.stringify(proposition);
try{
if(localStorage.getItem(cle)!==brut||conflit){
alerte('Ce livre a changé dans un autre onglet. Ferme cette fenêtre pour le relire avant de recommencer.');
conflit=true;return false;
}
localStorage.setItem(cle,texte);brut=texte;temporaire=false;
}catch{temporaire=true}
livre=proposition;defaut=false;etat=calcul(livre);
return true;
}
function alerte(texte){
const a=$('f-alerte');
a.textContent=texte;a.hidden=false;
a.scrollIntoView({block:'nearest'});
}
function actualiser(){
if(contenu.querySelector('#f-livre'))afficher();
}
if(!lecture)window.addEventListener('storage',e=>{
if(e.key!==cle&&e.key!==null)return;
if(dialog.open||$('g-livre').open||temporaire){conflit=true;return}
charger();etat=calcul(livre);actualiser();
});
function terminer(q,texte,cleLigne,restauration=false){
if(!noter(q,restauration))return;
dialog.close();
filtre='tout';terme='';page=0;
afficher();
if(cleLigne!=null){
const place=etat.lignes.findIndex(l=>l.i===cleLigne);
page=Math.max(0,Math.floor(place/lot));lister();
const ligne=contenu.querySelector('[data-ecrire="'+cleLigne+'"]');
if(ligne){
ligne.closest('.f-ligne').classList.add('f-fraiche');
ligne.focus({preventScroll:true});
ligne.scrollIntoView({block:'nearest'});
}
}else $('f-ajouter')?.focus({preventScroll:true});
if($('f-message'))$('f-message').textContent=texte;
ton([392,493.88,587],.023);
}
function telecharger(texte,type,nomFichier){
const url=URL.createObjectURL(new Blob([texte],{type:type+';charset=utf-8'}));
const a=document.createElement('a');a.href=url;a.download=nomFichier;
document.body.append(a);a.click();a.remove();
setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function copieForum(){
const json=JSON.stringify(livre).replace(/</g,'\\u003c');
const balise=/<script type="application\/json" id="f-public">null<\/script>/;
if(!balise.test(modele)){alerte('La copie HTML est indisponible ici. Exporte la sauvegarde JSON.');return}
const html=modele.replace(balise,partie=>partie.replace('null',()=>json));
telecharger(html,'text/html',nom+'-Forum.html');
}
function fenetre(titre,texte,focus){
dialog.innerHTML='<div class="f-feuillet"><button id="f-fermer" type="button" aria-label="Fermer">'+ico('fermer')+'</button>'+
'<div class="f-rubrique">Livre de comptes</div><h2 id="f-titre">'+titre+'</h2>'+
'<div class="filet">'+ico('etoile')+'</div>'+texte+'<p id="f-alerte" role="alert" hidden></p></div>';
$('f-fermer').onclick=()=>dialog.close();
if($('f-annuler'))$('f-annuler').onclick=()=>dialog.close();
if(!dialog.open){dialog.showModal();ton([262,392],.019)}
dialog.scrollTop=0;$(focus)?.focus({preventScroll:true});
}
for(const volet of [dialog,$('g-livre')])volet.addEventListener('close',()=>{
if(conflit&&!temporaire){conflit=false;charger();etat=calcul(livre);actualiser()}
});
const annuler='<button type="button" id="f-annuler">Annuler</button>';
function confirmer(titre,description,action,suite){
fenetre(titre,'<div class="f-texte">'+description+'</div><div class="f-commandes">'+annuler+
'<button type="button" class="f-marquer" id="f-confirmer">'+action+'</button></div>','f-annuler');
$('f-confirmer').onclick=suite;
}
function archives(){
fenetre('Sauvegardes',
'<p class="f-texte">'+(defaut?'Le contenu enregistré est illisible. Tu peux conserver le fichier brut avant une restauration.':temporaire?'Le stockage local est indisponible. Exporte tes écritures avant de fermer cette page.':
'Le livre est enregistré dans ce navigateur. Garde une copie pour changer de fichier ou d’appareil.')+'</p>'+
'<div class="f-archives"><button id="f-export">'+embleme('rouleau')+'<span>Exporter le registre<small>Sauvegarde JSON à conserver</small></span></button>'+
'<input type="file" id="f-import" accept=".json,application/json" hidden><button type="button" id="f-charger">'+embleme('registre')+'<span>Restaurer un registre<small>Importer un fichier JSON</small></span></button>'+
'<button type="button" id="f-forum">'+embleme('sceau')+'<span>Créer une copie pour le forum<small>Inventaire complet avec le livre en lecture seule</small></span></button></div>'+
'<p class="f-texte">La copie inclut les montants, motifs, dates et liens. Elle n’est pas publiée automatiquement.'+
(autonome?'':' Place-la à côté de index.html, avec ses ressources.')+'</p>'+
'<div class="f-commandes"><button type="button" id="f-annuler">Retour</button></div>','f-export');
if(defaut){
$('f-forum').hidden=true;
$('f-export').querySelector('span').innerHTML='Exporter le fichier illisible<small>Texte brut à conserver</small>';
}
$('f-export').onclick=()=>telecharger(defaut?brut:JSON.stringify(livre,null,2),'application/json',nom+'-Fortune-'+maintenant()+'.json');
$('f-forum').onclick=copieForum;
$('f-charger').onclick=()=>$('f-import').click();
$('f-import').onchange=async e=>{
const input=e.target,f=input.files[0];if(!f)return;
input.value='';
try{
const texte=await f.text();
if(!dialog.open||!input.isConnected)return;
const q=verifier(JSON.parse(texte)),s=calcul(q);
confirmer('Restaurer le registre','<p>'+esc(pluriel(s.lignes.length))+' · '+or(s.solde)+'</p><p>Ce fichier remplacera le registre actuel dans ce navigateur.</p>',
'Remplacer',()=>terminer(q,'Registre restauré.',null,true));
}catch(e){if(dialog.open&&input.isConnected)alerte(e instanceof SyntaxError?'Fichier JSON illisible. Le livre reste intact.':e.message)}
};
}
function ecrire(i){
if(lecture)return;
const depart=i===-1,o=livre.ecritures[i],avant=o?(o.sens==='gain'?1:-1)*o.montant:0;
const saisie='<label class="f-champ" for="f-montant"><span>Montant en PO</span><input id="f-montant" type="text" inputmode="numeric" autocomplete="off" placeholder="0" maxlength="24" required></label>';
const type=o?.sens||'gain';
fenetre(depart?'Solde initial':o?'Modifier l’écriture':'Nouvelle écriture',
'<form id="f-form" novalidate autocomplete="off">'+
(depart?'<p class="f-texte">Indique l’or que tu possédais avant la première écriture. Cette somme ne compte pas dans les gains.</p>'+saisie:
'<fieldset class="f-sens"><legend class="f-sr">Sens de l’écriture</legend>'+
['gain','perte'].map(k=>'<input class="f-sr" type="radio" name="sens" value="'+k+'" id="f-'+k+'" '+(type===k?'checked':'')+'><label for="f-'+k+'">'+(k==='gain'?'＋ Gain':'− Perte')+'</label>').join('')+
'</fieldset><div class="f-duo">'+saisie+'<label class="f-champ" for="f-date"><span>Date</span><input id="f-date" type="date" min="0001-01-01" max="9999-12-31" required></label></div>'+
'<label class="f-champ" for="f-motif"><span>Motif</span><input id="f-motif" maxlength="180" placeholder="Ex. Récompense de quête"></label>'+
'<label class="f-champ" for="f-source"><span>Lien du RP <em>facultatif</em></span><input id="f-source" type="url" maxlength="2048" placeholder="https://…" spellcheck="false"></label>')+
'<div class="f-apres">Nouveau solde <output id="f-proj"></output></div>'+
'<div class="f-commandes">'+(o?'<button type="button" id="f-supprimer">Supprimer</button>':'')+annuler+
'<button id="f-valider" class="f-marquer" type="submit">'+(o||depart?'Enregistrer':'Inscrire')+'</button></div></form>','f-montant');
const montant=$('f-montant');
montant.value=depart?livre.initial:(o?.montant??'');
if(!depart){
$('f-date').value=o?.date||maintenant();
$('f-motif').value=o?.motif||'';
$('f-source').value=o?.source||'';
}
const somme=()=>{
const v=montant.value.trim().replace(/[ \u00a0\u202f]/g,'');
return /^\d+$/.test(v)&&nombre(+v)&&(depart||+v>0)?+v:null;
};
function prevoir(){
const v=somme(),net=etat.solde-(depart?livre.initial:avant)+(depart||$('f-gain').checked?1:-1)*(v||0);
$('f-proj').textContent=v===null||!Number.isSafeInteger(net)?'—':or(net);
$('f-proj').classList.toggle('f-rouge',net<0);
$('f-alerte').hidden=true;
}
prevoir();montant.select();
$('f-form').oninput=prevoir;
if(o)$('f-supprimer').onclick=()=>confirmer('Supprimer l’écriture','<p>'+esc(titre(o))+'</p><p>'+jour(o.date)+' · '+(o.sens==='gain'?'+':'−')+or(o.montant)+'</p>'+
'<p>Solde après suppression &nbsp; <strong>'+or(etat.solde-avant)+'</strong></p>','Supprimer',()=>{
const q={...livre,ecritures:livre.ecritures.filter((a,j)=>j!==i)};
terminer(q,'Écriture supprimée.');
});
$('f-form').onsubmit=e=>{
e.preventDefault();
const n=somme();
if(n===null){montant.focus();alerte(depart?'Inscris un nombre entier de PO, zéro compris.':'Inscris un nombre entier de PO supérieur à zéro.');return}
if(depart){terminer({...livre,initial:n},'Solde initial enregistré.');return}
const date=$('f-date').value,motif=$('f-motif').value.trim(),source=$('f-source').value.trim();
if(!valideDate(date)){$('f-date').focus();alerte('Choisis une date valide.');return}
if(!lien(source)){$('f-source').focus();alerte('Indique un lien complet en https:// ou http://.');return}
const q={...livre,ecritures:livre.ecritures.slice()};
const id=o?i:q.ecritures.length;
q.ecritures[id]={date,motif,source,montant:n,sens:$('f-gain').checked?'gain':'perte'};
terminer(q,o?'Écriture corrigée.':'Écriture inscrite.',id);
};
}
function ligne(o){
const gain=o.sens==='gain',lib=esc(titre(o));
const tag='button', lienRP=o.source?'<a class="f-lien" href="'+esc(o.source)+'" aria-label="Ouvrir le RP · '+lib+'" title="Ouvrir le RP" target="_blank" rel="noopener noreferrer">'+ico('lien')+'</a>':'';
return '<li class="f-ligne f-'+o.sens+'"><'+tag+' class="f-lire" '+(lecture?'type="button" aria-haspopup="dialog" data-consulter="'+o.i+'" title="'+lib+'"':'type="button" data-ecrire="'+o.i+'" title="Modifier cette écriture"')+'>'+
'<span class="f-sceau" aria-hidden="true">'+(gain?'+':'−')+'</span>'+
'<span class="f-lib"><span>'+lib+'</span>'+(o.date?'<time datetime="'+o.date+'">'+jour(o.date)+'</time>':'<small class="f-jour">Sans date</small>')+'</span>'+
'<span class="f-chiffre"><b>'+(gain?'+':'−')+prix(o.montant)+'</b><small>Solde &nbsp;'+or(o.solde)+'</small></span>'+
(lecture?'':'<span class="f-sr">Modifier</span>')+'</'+tag+'>'+lienRP+'</li>';
}
function lister(){
const q=canon(terme);
const a=etat.lignes.filter(l=>(filtre==='tout'||l.sens===filtre)&&(!q||canon(titre(l)+' '+l.date+' '+jour(l.date)+' '+l.montant+' '+l.source).includes(q)));
const pages=Math.max(1,Math.ceil(a.length/lot));page=Math.min(pages-1,page);
for(const b of contenu.querySelectorAll('[data-filtre]'))b.setAttribute('aria-pressed',String(b.dataset.filtre===filtre));
const liste=$('f-lignes');
let html=a.slice(page*lot,(page+1)*lot).map(ligne).join('');
if(!a.length){
const vide=!etat.lignes.length;
html='<li class="f-vide"><span class="f-dessin">'+embleme(vide?'plume':'registre')+'</span>'+
'<span>'+(vide?'Le livre est vierge':q?'Aucun résultat':filtre==='gain'?'Aucun gain inscrit':'Aucune perte inscrite')+'</span>'+
(vide?(lecture?'':'<small>Inscris ton premier gain ou ta première perte.</small>'):'<button type="button" id="f-tous">Tout afficher</button>')+'</li>';
}
liste.innerHTML=html;liste.scrollTop=0;
$('f-message').textContent=pluriel(a.length);
$('f-pages').hidden=pages===1;
$('f-rang').textContent=(page+1)+' / '+pages;
$('f-prec').disabled=page===0;$('f-suiv').disabled=page>=pages-1;
}
function afficher(){
const {solde,gains,pertes}=etat;
const val=(id,valeur,signe)=>'<strong id="'+id+'" class="'+(String(valeur).length>=10?'f-long':'')+'">'+
(valeur&&signe?signe:'')+prix(valeur)+'</strong>';
const titreInitial='Solde initial &nbsp; '+or(livre.initial);
const avertissement=defaut?(lecture?'Lecture de la copie impossible.':'Registre illisible. Restaure une copie depuis Sauvegardes.'):temporaire?'Stockage indisponible. Exporte le registre avant de quitter.':'';
const ouvrir='<button type="button" id="g-ouvrir" aria-haspopup="dialog">'+embleme('registre')+'<span>Ouvrir le Grand Livre</span>'+ico('retour')+'</button>';
const nombre=etat.lignes.length;
const collier='<svg class="f-collier" aria-hidden="true" viewBox="0 0 80 80"><use href="#g-collier"/></svg>';
const recents=(nombre?'<div class="g-dernieres"><span class="f-rubrique">Dernières écritures</span><span>'+pluriel(nombre)+'</span></div>':'')+
'<ul id="f-lignes" aria-label="Dernières écritures">'+(nombre?etat.lignes.slice(0,3).map(ligne).join(''):
'<li class="f-vide">'+collier+'<span>Le livre est encore vierge.</span></li>')+'</ul>'+
'<div class="g-action">'+ouvrir+'</div>';
function cumul(sens,libelle,somme){
const contenu='<span class="f-rubrique">'+libelle+'</span>'+val('f-'+libelle.toLowerCase(),somme,sens==='gain'?'+':'−');
return lecture&&somme?'<button type="button" aria-haspopup="dialog" data-g-voir="'+sens+'" title="Voir les '+libelle.toLowerCase()+' dans le Grand Livre">'+contenu+'</button>':'<div>'+contenu+'</div>';
}
contenu.innerHTML='<section id="f-livre" aria-label="Livre de comptes de '+esc(nom)+'">'+
'<div class="f-bourse"><div class="f-medaille">'+embleme('bourse')+'</div><div class="f-center">'+
'<div class="f-rubrique">Solde actuel</div><div class="f-net '+(solde<0?'f-rouge':'')+'">'+val('f-solde',solde,'')+'</div>'+
(lecture?(livre.initial?'<span class="f-depart">'+titreInitial+'</span>':''):'<button class="f-depart" type="button" id="f-initial" title="Modifier le solde initial">'+titreInitial+ico('plume')+'</button>')+
'</div></div>'+
'<div class="f-cumuls">'+cumul('gain','Gains',gains)+ico('etoile')+cumul('perte','Pertes',pertes)+'</div>'+
(avertissement&&(!lecture||defaut)?'<p role="status" class="f-attention">'+(lecture?'Le livre est illisible.':avertissement)+'</p>':'')+
(lecture?recents:
'<div class="f-tri" role="group" aria-label="Afficher les écritures">'+['Tout','Gains','Pertes'].map((m,i)=>'<button data-filtre="'+['tout','gain','perte'][i]+'" type="button">'+m+'</button>').join('')+
'<button type="button" id="f-chercher" aria-expanded="'+!!terme+'" aria-label="Rechercher" title="Rechercher">'+ico('loupe')+'</button></div>'+
'<div id="f-recherche" '+(terme?'':'hidden')+'><input type="search" id="f-texte" autocomplete="off" placeholder="Motif, date ou montant…" aria-label="Rechercher dans les écritures"></div>'+
'<ul id="f-lignes" aria-label="Historique du plus récent au plus ancien"></ul>'+
'<div id="f-pages" hidden><button type="button" id="f-prec">‹ Précédent</button><span id="f-rang"></span><button type="button" id="f-suiv">Suivant ›</button></div>'+
'<span id="f-message" class="f-sr" role="status"></span>'+
'<div class="g-action g-prive">'+ouvrir+'</div>'+
'<div class="f-pied"><button type="button" id="f-ajouter" class="f-marquer">'+ico('plume')+'Nouvelle écriture</button>'+
'<button type="button" id="f-copies">'+ico('registre')+'Sauvegardes</button></div>')+
'</section>';
$('g-ouvrir').onclick=()=>grandLivre(etat);
if(lecture){
$('f-livre').classList.add('g-lecture');
for(const b of $('f-livre').querySelectorAll('[data-g-voir]'))b.onclick=()=>grandLivre(etat,null,b.dataset.gVoir);
$('f-lignes').onclick=e=>{
const bouton=e.target.closest('button[data-consulter]');
if(bouton)grandLivre(etat,Number(bouton.dataset.consulter));
};
return;
}
if(!lecture){
if(defaut){$('f-initial').disabled=true;$('f-ajouter').disabled=true}
$('f-ajouter').onclick=()=>ecrire();
$('f-initial').onclick=()=>ecrire(-1);
$('f-copies').onclick=archives;
}
const saisie=$('f-texte');
saisie.value=terme;
function reset(){
saisie.value=terme='';page=0;$('f-recherche').hidden=true;
$('f-chercher').setAttribute('aria-expanded','false');lister();
}
$('f-chercher').onclick=()=>{
if(!$('f-recherche').hidden){reset();return}
$('f-recherche').hidden=false;$('f-chercher').setAttribute('aria-expanded','true');saisie.focus();
};
saisie.oninput=()=>{terme=saisie.value;page=0;lister()};
saisie.onkeydown=e=>{
if(e.key==='Escape'){e.preventDefault();reset();$('f-chercher').focus()}
};
$('f-livre').onclick=e=>{
const b=e.target.closest('button');
if(!b)return;
if(b.dataset.filtre){filtre=b.dataset.filtre;page=0;lister();ton([330],.013)}
if(b.id==='f-tous'){filtre='tout';reset()}
if(b.id==='f-prec'||b.id==='f-suiv'){
page+=b.id==='f-prec'?-1:1;lister();
if(window.innerWidth<=680)$('f-lignes').scrollIntoView({block:'start'});
}
if(!lecture&&b.hasAttribute('data-ecrire'))ecrire(+b.dataset.ecrire);
};
lister();
}
return afficher;
};
;
'use strict';
window.creerCarnet=function({contenu,ico,embleme,ton,esc,examiner}){
const $=id=>document.getElementById(id),vue=$('r-carnet'),d=window.INVENTAIRE,arm=window.ARMEMENT;
const petit=matchMedia('(max-width:779px)'),exemple=document.body.hasAttribute('data-carnet-exemple');
const postes={casque:'Casque',armure:'Armure',bottes:'Bottes',armes:'Arme',familier:'Familier',autres:'Accessoire',vehicule:'Véhicule'};
const familles={tenues:'Tenues',armes:'Armes',familier:'Partenaires',autres:'Sac d’équipements',vehicule:'Véhicules',ressources:'Ressources',consommables:'Consommables',quetes:'Objets de quête',curiosites:'Curiosités',coffre:'Coffre'};
const arts={casque:'casque',armure:'penderie',bottes:'bottes',familier:'chat',autres:'reliques',vehicule:'oeuf',ressources:'pierre',consommables:'fiole',quetes:'rouleau',curiosites:'joyau',coffre:'coffre'};
const etats={tout:'Tout',actif:'Équipés',reserve:'En réserve',vendu:'Vendus',perdu:'Perdus',archive:'Archivés',source:'Avec lien',reste:'Sans lien'};
const marques={actif:'Équipé',reserve:'En réserve',vendu:'Vendu',perdu:'Perdu',archive:'Archivé'};
const normal=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,' ').trim();
const url=s=>{try{if(/^https?:\/\/[^\s]+$/i.test(s))return new URL(s).href}catch{}return ''};
const date=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s?s:'';
const dateFR=new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const quand=s=>s?'<time datetime="'+s+'">'+dateFR.format(new Date(s))+'</time>':'';
const renvoi=(href,texte,classe='')=>'<a class="'+classe+'" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer" title="Consulter le message sur Dùralas dans un nouvel onglet">'+texte+ico('lien')+'</a>';
const bijou=(id,classe)=>'<svg aria-hidden="true" class="'+classe+'" viewBox="0 0 80 80"><use href="#g-'+id+'"/></svg>';
const lots=new Map();
function relever(groupe,type,etat){
(groupe||[]).forEach((o,rang)=>{
if(!o||!String(o.nom||'').trim())return;
const cle=o.acquisition||o,avant=lots.get(cle),obj={...avant?.o,...o};
const t=type||(Object.hasOwn(postes,obj.type)?obj.type:'coffre');
const sousType=normal(obj.categorie).replace(/ /g,'');
const cleCat=({vehicules:'vehicule',accessoires:'autres'})[sousType]||sousType;
const cat=['casque','armure','bottes'].includes(t)?'tenues':t==='coffre'?(Object.hasOwn(familles,cleCat)?cleCat:'curiosites'):t;
const classement=window.classementLots.decrire(obj,cat);
const defaut=classement.art||arts[cat]||arts[t];
const art=t==='armes'?arm.art(obj):(/^[a-z0-9-]+$/.test(obj.art||'')&&$('art-'+obj.art)?obj.art:defaut);
const q=Number.isSafeInteger(+obj.quantite)&&+obj.quantite>0?+obj.quantite:1;
const nom=q>1&&obj.pluriel?obj.pluriel:obj.nom;
const sortie=!etat&&['vendu','perdu'].includes(obj.sortie?.etat)?obj.sortie:null;
const statut=etat||sortie?.etat||'archive',jour=date(obj.date);
const texte=normal([nom,obj.nom,obj.nature,postes[t],familles[cat],classement.mots,jour,obj.recit,obj.origine,obj.mot,obj.description,obj.precision,
...(obj.capacites||[]).flatMap(c=>[c.nom,c.statut,c.texte]),...(obj.historique||[]).flatMap(h=>[h.date,h.action,h.detail]),sortie?.detail,sortie?.recit,sortie?.date,marques[statut]].join(' '));
lots.set(cle,{id:avant?.id||lots.size+1,o:obj,t,rang,nom,q,cat,classement,art,etat:statut,sortie,jour,texte,lien:url(obj.source)});
});
}
relever(d.acquisitions);
relever(d.coffre,'coffre','reserve');
for(const t of ['casque','armure','bottes'])relever(d.reserveTenues?.[t],t,'reserve');
relever(d.reserveArmes,'armes','reserve');
relever(d.reserveFamiliers,'familier','reserve');
for(const t in postes)relever(d[t],t,'actif');
const tous=[...lots.values()],portes=tous.filter(x=>x.etat==='actif'),parPage=7;
const titre=x=>arm.nom(esc(x.nom),{type:x.t,places:+x.o.places})+(x.q>1?' <span class="r-q">×'+x.q+'</span>':'');
const choix=(v,k,l)=>'<option value="'+esc(k)+'"'+(v===k?' selected':'')+'>'+esc(l)+'</option>';
let etat='tout',categorie='',tri='recent',recherche='',page=0,selection=0,visibles=[],detail=false,filtre='tout';
function panneau(){
const n=portes.filter(x=>x.lien).length;
contenu.innerHTML='<section id="r-panneau"><div class="choix">'+[['tout','Portés',portes.length],['source','Avec lien',n],['reste','Sans lien',portes.length-n]].map(([k,l,q])=>'<button data-choix="'+k+'">'+l+' · '+q+'</button>').join('')+'</div><div id="journal" class="compact"></div><div class="r-bas"><button id="r-ouvrir">'+embleme('registre')+'Ouvrir le carnet'+ico('retour')+'</button></div></section>';
function lister(){
const liste=portes.filter(x=>filtre==='tout'||!!x.lien===(filtre==='source'));
contenu.querySelectorAll('[data-choix]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choix===filtre)));
$('journal').innerHTML=liste.map(x=>'<div class="ligne"><button class="r-acces" data-r-lot="'+x.id+'" title="Voir la fiche du carnet">'+embleme(x.art)+'<span class="libelle"><span class="genre">'+esc(x.classement.nom||postes[x.t])+'</span><strong>'+titre(x)+'</strong></span></button>'+(x.lien?renvoi(x.lien,'<span>Obtention</span>','obtenu'):'<span class="r-sans-lien" role="img" title="Aucun lien d’obtention" aria-label="Aucun lien d’obtention">'+ico('etoile')+'</span>')+'</div>').join('')||'<p class="reste">Aucun objet dans cette sélection.</p>';
$('journal').scrollTop=0;
}
$('r-panneau').onclick=e=>{
const b=e.target.closest('button');
if(!b)return;
if(b.dataset.choix){filtre=b.dataset.choix;lister();ton([392],.019)}
else if(b.id==='r-ouvrir')ouvrir();
else if(b.dataset.rLot)ouvrir(+b.dataset.rLot);
};
lister();
}
const avant=ico('retour'),apres='<span class="r-apres">'+avant+'</span>';
function trame(){
const tabs=tous.length===portes.length?['tout','source','reste']:Object.keys(etats).filter(k=>k==='tout'||tous.some(x=>x.etat===k));
const groupes=Object.entries(familles).filter(([k])=>tous.some(x=>x.cat===k));
vue.innerHTML=`
<div class="r-barre">
<button id="r-index">${avant}Index</button>
<div class="r-etats" aria-label="État des lots">${tabs.map(k=>'<button data-r-etat="'+k+'">'+etats[k]+'</button>').join('')}</div>
<label class="r-rech">${ico('loupe')}<input type="search" autocapitalize="off" autocomplete="off" id="r-recherche" aria-label="Rechercher dans le carnet" placeholder="Rechercher…" value="${esc(recherche)}"></label>
<button id="r-fermer" autofocus aria-label="Fermer le carnet" title="Fermer le carnet (Échap)">${ico('fermer')}</button>
</div>
<div class="r-livre">
<section class="r-table" aria-label="Index des acquisitions">
<header>${bijou('collier','r-collier')}<div><div class="r-haut">${exemple?'Démonstration':'Carnet de '+esc(d.nom)}</div><h2 id="r-titre"><i>A</i>cquisitions</h2></div></header>
<div class="r-select"><select id="r-cat" aria-label="Catégorie">${choix(categorie,'','Toutes catégories')+groupes.map(([k,l])=>choix(categorie,k,l)).join('')+window.classementLots.options(tous)}</select><select id="r-tri" aria-label="Ordre de lecture">${[['recent','Plus récentes'],['ancien','Plus anciennes'],['alpha','Nom de A à Z'],['famille','Par catégorie']].map(([k,l])=>choix(tri,k,l)).join('')}</select></div>
<div id="r-list"></div>
<div class="r-nav"><button id="r-prec" aria-label="Page précédente">${avant}</button><span id="r-compte" aria-live="polite"></span><button id="r-suiv" aria-label="Page suivante">${apres}</button></div>
</section>
<div class="r-spirale" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
<div class="r-page"><div id="r-note"></div><footer><button id="r-avant" aria-label="Fiche précédente">${avant}</button><div id="r-exam"></div><button id="r-apres" aria-label="Fiche suivante">${apres}</button></footer></div>
</div>`;
$('r-cat').value=categorie;
}
function filtrer(){
const mots=normal(recherche).split(' ');
visibles=tous.filter(x=>(etat==='tout'||x.etat===etat||etat==='source'&&x.lien||etat==='reste'&&!x.lien)&&(!categorie||x.cat===categorie||x.classement.filtres.includes(categorie))&&mots.every(m=>x.texte.includes(m)));
visibles.sort((a,b)=>{
if(tri==='famille'||tri==='alpha')return (tri==='famille'?familles[a.cat].localeCompare(familles[b.cat],'fr')||(a.classement.nom||'').localeCompare(b.classement.nom||'','fr'):0)||a.nom.localeCompare(b.nom,'fr');
if(!a.jour||!b.jour)return Number(!!b.jour)-Number(!!a.jour);
return a.jour.localeCompare(b.jour)*(tri==='ancien'?1:-1);
});
}
function reinitialiser(){
etat='tout';categorie='';tri='recent';recherche='';selection=0;
}
function rafraichir(){
filtrer();detail=false;selection=visibles[0]?.id||0;page=0;dessiner();
}
function mode(){
vue.classList.toggle('r-detail',detail&&!!selection);
vue.setAttribute('aria-labelledby',petit.matches&&detail&&selection?'r-intitule-lot':'r-titre');
}
function dessiner(){
mode();
vue.querySelectorAll('[data-r-etat]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rEtat===etat)));
const lignes=visibles.slice(page*parPage,page*parPage+parPage),max=Math.max(1,Math.ceil(visibles.length/parPage));
$('r-list').innerHTML=lignes.map(x=>`<button class="r-acquisition" data-r-id="${x.id}" aria-current="${selection===x.id}"><span class="r-icone-lot">${embleme(x.art)}</span><span class="r-intitule-lot"><strong>${titre(x)}</strong><small>${esc(x.classement.nom||x.o.nature||familles[x.cat])}${x.jour?' · '+quand(x.jour):''}</small></span><span class="r-marquage" data-s="${x.etat}">${marques[x.etat]}</span></button>`).join('')||'<div class="r-rien">'+embleme('plume')+'<p>Aucune acquisition trouvée.</p><button id="r-reset">Réinitialiser les filtres</button></div>';
$('r-list').scrollTop=0;
$('r-compte').textContent=visibles.length+(visibles.length>1?' lots':' lot')+(max>1?'   ·   Page '+(page+1)+' / '+max:'');
$('r-prec').disabled=page===0;$('r-suiv').disabled=page>=max-1;
ecrire();
}
function chronique(o){
const etapes=(o.historique||[]).map(h=>({...h,date:date(h.date)}));
if(!etapes.length)return '';
etapes.sort((a,b)=>a.date&&b.date?a.date.localeCompare(b.date):Number(!a.date)-Number(!b.date));
return '<details class="r-histoire"'+(etapes.length<=3||recherche?' open':'')+'><summary>Historique <span>'+etapes.length+' étape'+(etapes.length>1?'s':'')+'</span></summary><ol>'+
etapes.map(h=>{
const lien=url(h.source);
return '<li><div><strong>'+esc(h.action)+'</strong>'+(h.date?quand(h.date):'<small>Sans date</small>')+'</div>'+
(h.detail?'<p>'+esc(h.detail)+'</p>':'')+(lien?renvoi(lien,'Consulter le message'):'')+'</li>';
}).join('')+'</ol></details>';
}
function ecrire(){
const n=visibles.findIndex(x=>x.id===selection),x=visibles[n];
$('r-avant').disabled=n<=0;$('r-apres').disabled=n<0||n>=visibles.length-1;
$('r-exam').innerHTML='';
if(!x){$('r-note').innerHTML=bijou('collier','r-absence');return}
const {o,t,art,etat:statut,sortie}=x;
const dessin=art==='penderie'?'armure':art;
const croquis=$('cr-'+dessin)?'<svg class="r-croquis" aria-hidden="true" viewBox="0 0 240 200"><use href="#cr-'+dessin+'"/></svg>':'<div class="r-gravure">'+embleme(art)+'</div>';
const motif=x.classement.insigne||familles[x.cat],nature=x.classement.nom||o.nature||postes[t]||'';
const details=x.classement.details.slice();
if(o.favori)details.push('★ Favori');
if(o.nature&&![nature,postes[x.cat]].some(n=>normal(n)===normal(o.nature)))details.unshift(o.nature);
const effets=(o.capacites||[]).map(c=>'<p class="r-desc"><strong>'+esc(c.nom)+(c.statut?' · '+esc(c.statut):'')+'</strong><br>'+esc(c.texte)+'</p>').join('');
const origine=x.lien?renvoi(x.lien,esc(o.recit||o.origine||'Voir le message')):esc(o.origine||o.recit||'');
const dep=sortie&&url(sortie.source),fin=sortie?esc(sortie.detail||sortie.recit||''):'';
const etape=(nom,jour,corps)=>{
if(!jour&&!corps)return '<div class="r-absente">'+ico('plume')+'Origine non consignée</div>';
return '<div class="r-etape'+(jour?'':' r-sans-date')+'"><span>'+nom+'</span><div>'+corps+'</div>'+quand(jour)+'</div>';
};
$('r-note').innerHTML=`<article class="r-feuillet">
<header><span>${esc(motif)}${nature&&normal(nature).replace(/s$/,'')!==normal(motif).replace(/s$/,'')?' &nbsp;✦&nbsp; '+esc(nature):''}</span><b>N° ${String(x.id).padStart(3,'0')}</b></header>
<div class="r-etude"><svg class="r-boussole" aria-hidden="true" viewBox="0 0 400 400"><use href="#ex-astrolabe"/></svg>${croquis}<span class="r-tampon" data-s="${statut}">${marques[statut]}</span></div>
<h3 id="r-intitule-lot" tabindex="-1">${titre(x)}</h3>
${details.length?'<div class="r-mentions">'+details.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>':''}
${o.description?'<p class="r-desc">'+esc(o.description)+'</p>':''}
${effets}
<div class="r-origines">${etape('Obtention',x.jour,origine)}${chronique(o)}${sortie?etape(statut==='vendu'?'Vente':'Perte',date(sortie.date),dep?renvoi(dep,fin||'Voir le message'):fin||'Circonstances inconnues'):''}</div>
<div class="r-paraphe"><p>${esc(o.mot||'')}</p>${bijou('cire','r-cire')}</div>
</article>`;
$('r-note').scrollTop=0;
$('r-exam').innerHTML=statut==='actif'?'<button id="r-inspecter">'+ico('loupe')+'Examiner</button>':'<span>Feuillet '+(n+1)+' sur '+visibles.length+'</span>';
}
function choisir(n,ouvrirFiche=true){
if(!visibles[n])return;
selection=visibles[n].id;detail=ouvrirFiche;
if(page!==Math.floor(n/parPage)){page=Math.floor(n/parPage);dessiner()}
else{
mode();
vue.querySelectorAll('[data-r-id]').forEach(b=>b.setAttribute('aria-current',String(+b.dataset.rId===selection)));
ecrire();
}
if(petit.matches&&detail)$('r-index').focus({preventScroll:true});
if(!petit.matches||!detail)vue.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
ton([330,493.88],.015);
}
function index(){
detail=false;mode();
const el=vue.querySelector('[aria-current=true]');
el?.focus({preventScroll:true});el?.scrollIntoView({block:'nearest'});
}
function ouvrir(id){
if(id){reinitialiser();selection=id;detail=true}
filtrer();
let n=visibles.findIndex(x=>x.id===selection);
if(n<0){n=0;selection=visibles[0]?.id||0}
page=Math.floor(n/parPage);
trame();dessiner();
if(!vue.open)vue.showModal();
vue.scrollTop=0;
if(!petit.matches||!detail)vue.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
$('r-fermer').focus({preventScroll:true});
ton([196,293.66,493.88],.025);
}
vue.addEventListener('input',e=>{if(e.target.id==='r-recherche'){recherche=e.target.value;rafraichir()}});
vue.addEventListener('change',e=>{
if(e.target.id==='r-cat'){categorie=e.target.value;rafraichir()}
if(e.target.id==='r-tri'){tri=e.target.value;rafraichir()}
});
vue.addEventListener('click',e=>{
const b=e.target.closest('button');if(!b)return;
const i=visibles.findIndex(x=>x.id===selection);
if(b.dataset.rEtat){etat=b.dataset.rEtat;rafraichir();ton([392],.016);return}
if(b.dataset.rId){choisir(visibles.findIndex(x=>x.id===+b.dataset.rId));return}
switch(b.id){
case 'r-fermer':vue.close();break;
case 'r-index':index();break;
case 'r-reset':reinitialiser();trame();rafraichir();$('r-recherche').focus();break;
case 'r-suiv':case 'r-prec':choisir((page+(b.id==='r-suiv'?1:-1))*parPage,false);break;
case 'r-avant':case 'r-apres':choisir(i+(b.id==='r-apres'?1:-1));break;
case 'r-inspecter':{
const x=visibles[i];if(!x||x.etat!=='actif')return;
vue.close();examiner(x.t,x.rang);break;
}
}
});
vue.addEventListener('keydown',e=>{
if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select'))return;
if(e.key==='/'&&(!petit.matches||!detail)){e.preventDefault();$('r-recherche').focus();return}
if(e.key==='Escape'&&petit.matches&&detail){e.preventDefault();index();return}
const i=visibles.findIndex(x=>x.id===selection),pas={ArrowLeft:i-1,ArrowRight:i+1,ArrowDown:i+1,ArrowUp:i-1,Home:0,End:visibles.length-1};
if(Object.hasOwn(pas,e.key)){e.preventDefault();choisir(pas[e.key],!petit.matches||detail)}
});
let geste=null;
vue.addEventListener('touchstart',e=>{
geste=null;
if(e.touches.length!==1||e.target.closest('a,select,input'))return;
const zone=e.target.closest('#r-list,#r-note');
if(zone)geste={zone:zone.id,x:e.touches[0].clientX,y:e.touches[0].clientY};
},{passive:true});
vue.addEventListener('touchcancel',()=>{geste=null},{passive:true});
vue.addEventListener('touchend',e=>{
const g=geste;geste=null;
if(!g||e.touches.length||!e.changedTouches.length)return;
const dx=e.changedTouches[0].clientX-g.x,dy=e.changedTouches[0].clientY-g.y;
if(Math.abs(dx)<55||Math.abs(dx)<Math.abs(dy)*1.6)return;
if(e.cancelable)e.preventDefault();
const pas=dx<0?1:-1;
if(g.zone==='r-note')choisir(visibles.findIndex(x=>x.id===selection)+pas);
else choisir((page+pas)*parPage,false);
},{passive:false});
petit.addEventListener('change',()=>{if(vue.open)mode()});
return {panneau,ouvrir,consulter(cle){
const lot=lots.get(cle);
if(lot)ouvrir(lot.id);
return !!lot;
}};
};
;
'use strict';
window.creerAnimalerie=function({contenu,ico,embleme,ton,esc,carnet,signe,actualiser,ciel,animation,gestes,examiner}){
const $=id=>document.getElementById(id),vue=$('an-salon'),d=window.INVENTAIRE;
const demo=document.body.hasAttribute('data-an-exemple');
const familles=[
{cle:'familier',nom:'Familiers',type:'Familier',vide:'Aucun familier',art:'griffe'},
{cle:'monture',nom:'Montures',type:'Monture',vide:'Aucune monture',art:'monture'},
{cle:'compagnon',nom:'Compagnons',type:'Compagnon',vide:'Aucun compagnon',art:'compagnon',autonome:true},
{cle:'familier-compagnon',nom:'Familiers-compagnons',type:'Familier-compagnon',vide:'Aucun familier-compagnon',art:'faucon',autonome:true}
].map(f=>({...f,indices:[],choix:null}));
const liste=[];
function prendre(lots,actif){
(lots||[]).forEach((o,rang)=>{
if(!o||!String(o.nom||'').trim())return;
const groupe=familles.find(f=>f.cle===o.partenaire)||familles[0];
const chat=o.portrait==='coussin',art=/^[a-z0-9-]+$/.test(o.art||'')&&$('art-'+o.art)?o.art:chat?'chat':groupe.art;
const quantite=Number.isSafeInteger(+o.quantite)&&+o.quantite>0?+o.quantite:1;
const points=[0,1,2].map(i=>Number.isFinite(+o.bonus?.[i])?+o.bonus[i]*(groupe.autonome?1:quantite):0);
groupe.indices.push(liste.length);
liste.push({o,actif,rang,chat,art,groupe,points,quantite});
});
}
prendre(d.familier,true);
prendre(d.reserveFamiliers,false);
const actifPartage=liste.find(x=>x.actif);
let groupe=liste[0]?.groupe||familles[0];
const courant=()=>liste[groupe.choix??groupe.indices[0]];
const effectif=f=>f.indices.reduce((s,i)=>s+liste[i].quantite,0);
const illustration=o=>{
const u=String(o.illustration||'');
return /^(?:data:image\/(?:png|webp|jpeg);base64,[A-Za-z0-9+/=]+|(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9._-]+\.(?:png|webp|jpg|jpeg))$/i.test(u)?u:'';
};
const titres=['Vitalité','Vitesse','Dégâts'];
const nombre=(a,x)=>(a>0&&!x.groupe.autonome?'+':'')+a.toLocaleString('fr-FR');
const statut=x=>x.actif?(x.groupe.cle==='monture'?'Active':'Actif'):'En réserve';
const cie=x=>x.groupe.type+' · '+statut(x);
const info=x=>x.groupe.autonome?'Caractéristiques propres, hors du total de Vahresh':x.actif?'Bonus inclus dans les statistiques de Vahresh':'Bonus inactifs en réserve';
const quantite=x=>x.quantite>1?' ×'+x.quantite.toLocaleString('fr-FR'):'';
const sym=(id,c,box='0 0 80 80')=>'<svg class="'+c+'" viewBox="'+box+'" aria-hidden="true"><use href="#'+id+'"/></svg>';
const fleche=ico('retour');
let baie=null,construit=false,peindre=null,trame=0,temps=0,precedent=0;
function provenance(o){
try{
if(/^https?:\/\/[^\s]+$/i.test(o.source)){
const adresse=new URL(o.source).href;
return '<a rel="noopener noreferrer" target="_blank" title="Consulter le message d’obtention sur Dùralas" href="'+esc(adresse)+'">'+esc(o.recit||o.origine||'Obtention')+ico('lien')+'</a>';
}
}catch{}
return o.origine||o.recit?'<em>'+esc(o.origine||o.recit)+'</em>':'<em class="trace-absente">'+ico('plume')+'Non consignée</em>';
}
function rubriques(onglets){
return familles.map(f=>{
const actif=actifPartage?.groupe===f;
const total=effectif(f);
const etiquette=f.nom+' · '+total+(actif?' · Partenaire actif, '+actifPartage.o.nom:'');
const role=onglets?'role="tab" id="an-rubrique-'+f.cle+'" aria-controls="an-feuillet"':'';
return '<button type="button" '+role+' data-an-groupe="'+f.cle+'" aria-label="'+esc(etiquette)+'" title="'+esc(etiquette)+'">'+
embleme(f.art)+'<span>'+f.nom+'</span><small>'+(total>999?'999+':total)+'</small>'+(actif?ico('etoile'):'')+'</button>';
}).join('');
}
function panneau(){
if($('fiche').dataset.carte==='animalerie')$('surtitre').textContent='Les partenaires';
const x=courant();
const ouvrirSalon='<button id="an-ouvrir" aria-haspopup="dialog">'+embleme('registre')+'Ouvrir l’animalerie'+fleche+'</button>';
if(!x){
contenu.innerHTML='<article class="compagnon an-resume an-vide"><div class="portrait-familier">'+embleme(groupe.art)+'</div><h3>'+groupe.vide+'</h3>'+
'<div class="an-portes">'+rubriques(false)+'</div>'+ouvrirSalon+'</article>';
contenu.querySelectorAll('[data-an-groupe]').forEach((b,i)=>b.onclick=()=>{groupe=familles[i];panneau();ouvrir()});
$('an-ouvrir').onclick=ouvrir;
return;
}
const o=x.o;
const pict=x.chat||illustration(x.o)?'<span class="camee"><img alt="" draggable="false"></span>':embleme(x.art);
const pts=x.points.map((b,i)=>b?'<span><b>'+nombre(b,x)+'</b> '+titres[i]+'</span>':'').join('');
const nav=liste.length>1?'<div class="pension"><button data-pension="-1" aria-label="Partenaire précédent">‹</button><span>'+(liste.indexOf(x)+1)+' / '+liste.length+'</span><button data-pension="1" aria-label="Partenaire suivant">›</button></div>':'';
contenu.innerHTML='<article class="compagnon an-resume" aria-live="polite">'+nav+
'<div class="portrait-familier">'+pict+'</div><div class="genre">'+cie(x)+'</div><h3>'+esc(o.nom)+quantite(x)+'</h3>'+
(pts?'<div class="atouts" title="'+info(x)+'">'+pts+'</div>':'')+
(x.groupe.autonome?'<div class="an-autonome">'+info(x)+'</div>':'')+
(o.mot?'<blockquote>« '+esc(o.mot)+' »</blockquote>':'')+
'<div class="origine"><span class="genre">Provenance</span>'+provenance(o)+'</div>'+ouvrirSalon+
(x.actif?'<button class="ouvrir-insigne" data-aller="vahresh" data-compagnon="'+x.rang+'">'+ico('loupe')+' Voir dans l’équipement</button>':'')+'</article>';
const cameo=contenu.querySelector('.camee img');
if(cameo){
if(!x.chat)cameo.classList.add('an-miniature');
cameo.onerror=()=>{cameo.parentElement.outerHTML=embleme(x.art)};
cameo.src=x.chat?$('chat').src:illustration(x.o);
}
$('an-ouvrir').onclick=ouvrir;
contenu.querySelectorAll('[data-pension]').forEach(b=>b.onclick=()=>{
const pas=+b.dataset.pension;
const i=(liste.indexOf(x)+pas+liste.length)%liste.length;
groupe=liste[i].groupe;groupe.choix=i;panneau();contenu.querySelector('[data-pension="'+pas+'"]').focus({preventScroll:true});ton([392],.019);
});
}
function navigation(){
const n=groupe.indices.length;
vue.classList.toggle('an-plus',n>1);
vue.dataset.partenaire=groupe.cle;
vue.querySelectorAll('[data-an-groupe]').forEach(b=>{
const choisi=b.dataset.anGroupe===groupe.cle;
b.setAttribute('aria-selected',String(choisi));
b.tabIndex=choisi?0:-1;
});
$('an-feuillet').setAttribute('aria-labelledby','an-rubrique-'+groupe.cle);
const nav=vue.querySelector('.an-navigation');
nav.hidden=n<2;
if(nav.dataset.rubrique===groupe.cle)return;
nav.dataset.rubrique=groupe.cle;
nav.innerHTML=n>1?'<button id="an-prev" aria-label="Partenaire précédent">'+fleche+'</button><div id="an-liste">'+groupe.indices.map(i=>{
const x=liste[i];
return '<button data-an-id="'+i+'" title="'+esc(x.o.nom)+' · '+cie(x)+'"><i>'+embleme(x.art)+'</i><span>'+esc(x.o.nom)+quantite(x)+'<small>'+statut(x)+'</small></span></button>';
}).join('')+'</div><button id="an-next" aria-label="Partenaire suivant">'+fleche+'</button>':'';
}
function construire(){
let poussieres='';
for(let i=1;i<=29;i++)poussieres+='<i style="left:'+(i*61%99)+'%;top:'+(i*37%93+4)+'%;animation-duration:'+(5+i%8)+'s;animation-delay:-'+(3+i*1.52)+'s"></i>';
vue.innerHTML=`
<header class="an-haut">
<div class="an-entete">${sym('g-collier','an-signe')}<div><small>${demo?'Démonstration':'Stellaraë'}</small><strong>Animalerie</strong></div></div>
<div class="an-rubriques" role="tablist" aria-label="Catégories de partenaires">${rubriques(true)}</div>
<div class="an-controles"><button id="an-pause" aria-label="Suspendre les animations"></button><button id="an-close" aria-label="Fermer l’animalerie" title="Fermer (Échap)" autofocus>${ico('fermer')}</button></div>
</header>
<div class="an-corps" id="an-feuillet" role="tabpanel">
<div class="an-scene">
<div class="an-peinture" aria-hidden="true"><canvas class="an-baie" width="842" height="676"></canvas><div class="an-poussiere">${poussieres}</div></div>
<div class="an-planche">
<div class="an-modele">
<div class="an-matelas"><img id="an-chat" alt="Chat crème aux yeux turquoise allongé sur le coussin de Vahresh" draggable="false"><i class="an-reflet" aria-hidden="true"></i></div>
<img id="an-peint" draggable="false" alt=""><div id="an-blason"></div>
</div>
<div class="an-annotation"><span id="an-mot"></span></div>
</div>
<section class="an-fiche" aria-labelledby="an-nom"><div id="an-papier"></div></section>
</div>
<nav class="an-navigation" aria-label="Choisir un partenaire" hidden></nav>
</div>`;
$('an-chat').src=$('chat').src;
if(window.portraitAnimalerie)peindre=window.portraitAnimalerie();

baie=vue.querySelector('.an-baie').getContext('2d');
construit=true;
}
function rappel(){
if(!actifPartage)return '<span class="an-place">Aucun partenaire actif</span>';
if(courant()===actifPartage)return '';
return '<button id="an-actif" type="button" title="Revenir au partenaire actif">'+ico('etoile')+'<span>Partenaire actif</span><strong>'+esc(actifPartage.o.nom)+'</strong>'+fleche+'</button>';
}
function changer(){
navigation();
const x=courant();
if(!x){
vue.dataset.portrait='vide';vue.dataset.actif='0';
vue.querySelector('.an-annotation').hidden=true;
$('an-mot').textContent='';
$('an-papier').innerHTML='<div class="an-haut-fiche"><span>'+groupe.nom+'</span></div>'+
'<h2 id="an-nom" class="an-petit" aria-live="polite">'+groupe.vide+'</h2><div class="an-or" aria-hidden="true">'+ico('etoile')+'</div>'+rappel();
vue.querySelector('.an-fiche').scrollTop=0;defiler();
return;
}
const {o,actif,chat,art,points}=x;
const nom=String(o.nom).trim(),l=[...nom];
const initiale=/^[A-Z]$/.test(l[0])?'<i>'+esc(l.shift())+'</i>':'';
const stats=points.map((a,i)=>'<div class="an-stat"><b>'+signe(i)+(a?nombre(a,x):'—')+'</b><small>'+titres[i]+'</small></div>').join('');
const pouvoirs=(Array.isArray(o.capacites)?o.capacites:[]).filter(a=>a&&a.nom).map(a=>'<details class="an-don"><summary>'+esc(a.nom)+(a.statut?' · '+esc(a.statut):'')+'</summary><p>'+esc(a.texte)+'</p></details>').join('');
const titre=initiale+esc(l.join(''))+quantite(x);
const long=nom.length>17?'petit':nom.length>8?'moyen':'grand';
const portrait=illustration(o),ill=$('an-peint');
vue.dataset.portrait=chat?'chat':portrait?'peinture':'insigne';
if(!chat&&portrait){
ill.alt=nom;
ill.onload=()=>{
if(courant()!==x||!ill.naturalHeight)return;
const largeur=100*Math.min(1,ill.naturalWidth*977/(ill.naturalHeight*1610));
ill.parentElement.style.setProperty('--an-emprise',largeur+'%');
};
ill.onerror=()=>{if(courant()===x)vue.dataset.portrait='insigne'};
ill.src=portrait;
}
vue.dataset.actif=actif?'1':'0';
$('an-mot').textContent=o.mot||'';
vue.querySelector('.an-annotation').hidden=!o.mot;
$('an-blason').innerHTML=chat?'':embleme(art);
$('an-blason').setAttribute('aria-label',nom);
$('an-blason').setAttribute('role','img');
$('an-papier').innerHTML=`
<div class="an-haut-fiche"><span>${cie(x)}</span></div>
<h2 id="an-nom" class="an-${long}" aria-live="polite">${titre}</h2>
<div class="an-or" aria-hidden="true">${ico('etoile')}</div>
${o.description?'<p class="an-phrase">'+esc(o.description)+'</p>':''}
<div class="an-valeurs"><div id="an-bonus" aria-label="${info(x)}">${stats}</div>${actif&&!groupe.autonome?'':'<p class="an-hors">'+info(x)+'</p>'}</div>
${pouvoirs}${o.precision?'<p class="an-precision">'+esc(o.precision)+'</p>':''}
<div class="an-source"><span>Provenance${/^\d{4}-\d{2}-\d{2}$/.test(o.date||'')?'<time datetime="'+o.date+'">'+o.date.split('-').reverse().join('/')+'</time>':''}</span>${provenance(o)}</div>
<div class="an-actions"><button id="an-carnet">${embleme('registre')}Carnet</button>
${actif?'<button id="an-examen">'+ico('loupe')+'Examiner</button>':''}</div>${rappel()}`;
vue.querySelector('.an-fiche').scrollTop=0;
vue.querySelectorAll('[data-an-id]').forEach(b=>b.setAttribute('aria-current',String(liste[+b.dataset.anId]===x)));
defiler();
}
function defiler(){
const boite=$('an-liste'),b=vue.querySelector('[aria-current=true]');
if(boite&&b)boite.scrollLeft=b.offsetLeft-(boite.clientWidth-b.offsetWidth)/2;
if(vue.open)vue.scrollTop=0;
}
function choisir(f,i,focus=false){
if(groupe===f&&(i===undefined||courant()===liste[i]))return;
groupe=f;
if(i!==undefined)groupe.choix=i;
vue.classList.toggle('an-choix',animation());
changer();panneau();animer(animation()&&!document.hidden);ton([329.63,493.88],.02);
if(focus)$('an-rubrique-'+groupe.cle).focus({preventScroll:true});
}
function changerGroupe(pas,focus){
choisir(familles[(familles.indexOf(groupe)+pas+familles.length)%familles.length],undefined,focus);
}
function avancer(pas){
const ids=groupe.indices;
if(ids.length<2){changerGroupe(pas,false);return}
choisir(groupe,ids[(ids.indexOf(groupe.choix??ids[0])+pas+ids.length)%ids.length]);
}
function ouvrir(){
if(!construit)construire();
vue.classList.remove('an-choix');
vue.classList.toggle('an-entree',animation());
changer();
if(!vue.open)vue.showModal();
vue.scrollTop=0;defiler();actualiser();ton([196,293.66,493.88],.023);
}
function mouvement(now){
if(!trame)return;
const delai=now-precedent;
if(delai>=1000/24){
const reste=delai%(1000/24),dt=Math.min(.09,(delai-reste)*.001);
precedent=now-reste;
const flux=baie?ciel(baie,dt):.6;
if(gestes()&&courant()?.chat&&peindre){
temps+=dt;
peindre(temps,.36+.42*flux);
}
}
trame=requestAnimationFrame(mouvement);
}
function animer(marche){
if(!construit)return;
const visible=vue.open&&!$('r-carnet').open;
if(!marche)vue.classList.remove('an-entree','an-choix');
const vivant=visible&&marche;
if(visible&&!marche&&baie&&window.atmosphereStellarae?.force)ciel(baie,0);
vue.classList.toggle('an-arret',!vivant);
const b=$('an-pause'),joue=animation();
b.setAttribute('aria-pressed',String(!joue));
b.title=joue?'Suspendre les animations':'Animer la scène';
b.setAttribute('aria-label',b.title);b.innerHTML=ico(joue?'pause':'play');
if(vivant&&(baie||(gestes()&&courant()?.chat&&peindre))){
if(!trame){if(baie)ciel(baie,0);precedent=performance.now();trame=requestAnimationFrame(mouvement)}
}else if(trame){cancelAnimationFrame(trame);trame=0}
}
vue.addEventListener('click',e=>{
const b=e.target.closest('button');
if(!b)return;
if(b.dataset.anGroupe){choisir(familles.find(f=>f.cle===b.dataset.anGroupe));return}
if(b.dataset.anId!==undefined){choisir(groupe,+b.dataset.anId);return}
switch(b.id){
case 'an-close':vue.close();break;
case 'an-actif':choisir(actifPartage.groupe,liste.indexOf(actifPartage),true);break;
case 'an-prev':avancer(-1);break;
case 'an-next':avancer(1);break;
case 'an-pause':$('pause').click();break;
case 'an-examen':vue.close();examiner(courant().rang);break;
case 'an-carnet':{
const o=courant().o;
if(!carnet.consulter(o.acquisition||o))carnet.ouvrir();
animer(false);break;
}
}
});
vue.addEventListener('keydown',e=>{
if(e.ctrlKey||e.altKey||e.metaKey||!vue.open)return;
const onglet=e.target.closest('[role=tab]');
if(onglet&&(e.key==='Home'||e.key==='End')){
e.preventDefault();choisir(e.key==='Home'?familles[0]:familles.at(-1),undefined,true);return;
}
if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
e.preventDefault();const p=e.key==='ArrowRight'?1:-1;
if(onglet)changerGroupe(p,true);else avancer(p);
}
});
let depart;
vue.addEventListener('touchstart',e=>{
depart=e.touches.length===1&&e.target.closest('.an-planche')?e.touches[0]:null;
},{passive:true});
vue.addEventListener('touchcancel',()=>depart=null,{passive:true});
vue.addEventListener('touchend',e=>{
const d=depart;depart=null;
if(!d||!e.changedTouches.length)return;
const dx=e.changedTouches[0].clientX-d.clientX,dy=e.changedTouches[0].clientY-d.clientY;
if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6)avancer(dx<0?1:-1);
},{passive:true});
vue.addEventListener('close',()=>{actualiser();if(!vue.open&&!$('r-carnet').open&&$('an-ouvrir')&&!$('chambre').classList.contains('mode'))$('an-ouvrir').focus({preventScroll:true})});
$('r-carnet').addEventListener('close',()=>{if(vue.open)actualiser()});
return {ouvrir,panneau,animer};
};
;
;(()=>{
'use strict';
const param=window.INVENTAIRE?.decor||{};
const temps=['clair','nuages','sable','variable'].includes(param.meteo)?param.meteo:'clair';
const force=temps!=='clair',evenements=param.evenements!==false;
const {sin,cos,min,max,PI}=Math;
const hasard=(a,b)=>a+(b-a)*Math.random();
const doux=u=>{u=min(1,max(0,u));return u*u*(3-2*u)};
const chambre=document.getElementById('chambre');
if(force)chambre.dataset.temps=temps;
function cycle(retard,intervalle,duree,variantes=1){
 if(!evenements)return ()=>null;
 let debut=hasard(...retard),type=Math.floor(hasard(0,variantes));
 return t=>{
  if(t<debut)return null;
  if(t>=debut+duree){
   debut=t+hasard(...intervalle);
   type=Math.floor(hasard(0,variantes));
   return null;
  }
  return {age:t-debut,type};
 };
}
const etoile=cycle([6.7,16],[39,78],1.38,4);
const couple=cycle([18,37],[98,173],10.9,2);
const ombre=cycle([42,69],[113,159],6.1);
const ronde=cycle([1.3,7.8],[29,68],11.15);
const releve=cycle([10,24],[38,54],19);
const fanal=cycle([1.2,5.9],[21,45],20.2);
let poussiere=temps==='sable'?1:0,couvert=temps==='nuages'?1:0;
const cap=temps==='variable'?hasard(0,244):0;
let souffle;
function saison(t){
 if(temps!=='variable')return;
 const q=(cap+t)%244;
 couvert=doux((q-24)/35)*doux((146-q)/38);
 poussiere=doux((q-108)/36)*doux((242-q)/53);
 const etat=poussiere>.4?'sable':couvert>.44?'nuages':'clair';
 if(chambre.dataset.temps!==etat)chambre.dataset.temps=etat;
 souffle?.();
}
const corps=new Path2D('M8 0 Q7 -3 3 -2 L-5 -2 L-11 -4 L-10 -1 L-12 2 L-5 1 Q2 4 5 0 Z');
function rapace(ctx,t){
 const passage=ombre(t);
 if(!passage||poussiere>.63)return;
 const u=passage.age,f=u/6.1,x=183+553*f,y=240-78*sin(f*PI)+13*sin(PI*2*f)-u*1.1;
 const battement=doux((f-.49)*16)*doux((.78-f)*16);
 const inclinaison=.33*sin(u*1.05)+.12*cos(u*3.2);
 const angle=.29*cos(f*PI)-.08;
 const rayon=.53+.31*sin(f*PI);
 ctx.save();
 ctx.translate(x,y+sin(u*14)*battement);
 ctx.rotate(-angle);ctx.scale(rayon,rayon);
 ctx.globalAlpha=.78*doux(f*8)*doux((1-f)*8);
 ctx.fillStyle='#252038';
 ctx.fill(corps);
 for(const face of [-1,1]){
  const torsion=face*inclinaison;
  const coude=-4+7*battement*sin(14*u-.48);
  const bout=coude+1.6+7.5*battement*sin(14*u-1.11);
  const longueur=20+torsion*7-1.4*absCoude(coude);
  ctx.save();
  ctx.transform(face*(1-.23*battement)+.45,face*.43+torsion*.21,0,1,1,-1);
  ctx.beginPath();
  ctx.moveTo(-2,1);ctx.quadraticCurveTo(4,coude-2,9,coude-1);
  ctx.lineTo(longueur-3,bout-.94);ctx.lineTo(longueur,bout-1.41);
  ctx.lineTo(longueur-1,bout-.5);ctx.lineTo(longueur+1,bout);
  ctx.lineTo(longueur-2,bout+.45);ctx.lineTo(longueur,bout+.96);
  ctx.quadraticCurveTo(11,coude+2.6,7,coude+2.6);
  ctx.lineTo(3,.8);ctx.closePath();ctx.fill();ctx.restore();
 }
 ctx.restore();
}
function absCoude(v){return Math.abs(v+3.8)*.21}
function nappes(banc){
 if(!force)return ()=>1;
 const filets=[];
 function nappe(sable,x,y,w,r,pente,vitesse,opacite){
  if(temps!=='variable'&&temps!==(sable?'sable':'nuages'))return;
  const n=banc(x,y,w,r,pente,opacite,vitesse,1550);
  if(sable){
   const teinte=(image,fond)=>{
    const c=image.getContext('2d');
    c.save();c.globalCompositeOperation='source-atop';c.fillStyle=fond;
    c.fillRect(0,0,image.width,image.height);c.restore();
   };
   const c=n.img.getContext('2d'),g=c.createLinearGradient(0,n.h*.26,0,n.h*.78);
   g.addColorStop(0,'#ffb170ca');g.addColorStop(.59,'#cb7451e2');g.addColorStop(1,'#563346d9');
   teinte(n.img,g);teinte(n.argent,'#ffd49d');
  }
  filets.push({...n,sable});
 }
 for(const i of [0,1,2]){
  nappe(false,291+i*502,139+(i%2)*68,651,47,-.16+i*.18,12.9,.87);
  nappe(false,484+i*501,305-(i%2)*104,527,34,.18-i*.142,19.5,.75);
  nappe(true,360+i*515,331-23*(i%2),755,87,-.104,27.7,.93);
  nappe(true,553+i*505,235+28*(i%2),599,28,-.091,40.5,.54);
 }
 const grains=temps==='nuages'?[]:Array.from({length:84},()=>[hasard(0,970),hasard(171,431),hasard(80,134),hasard(.5,1.15)]);
 return (ctx,t,mx,my)=>{
  saison(t);
  const rafale=.86+.14*cos(t*.57)+.08*sin(t*1.43);
  const s=min(1,poussiere*rafale);
  ctx.save();
  if(couvert>.001){
   ctx.globalAlpha=.21*couvert;ctx.fillStyle='#171d3d';ctx.fillRect(-75,-115,1110,730);
  }
  if(s>.001){
   const haze=ctx.createLinearGradient(0,30,0,410);
   haze.addColorStop(0,'#d5844508');haze.addColorStop(.32,'#e18a5f55');
   haze.addColorStop(.68,'#e4986fbf');haze.addColorStop(1,'#8e4f37fb');
   ctx.globalAlpha=poussiere;ctx.fillStyle=haze;ctx.fillRect(-75,-115,1110,730);
  }
  let voile=0;
  for(const n of filets){
   const op=n.sable?s:couvert;
   if(op<.005)continue;
   const x=(n.cx+385+t*n.vent+sin(t*.48)*n.vent*.11)%n.periode-385;
   if(x+n.w*.5<-60||x-n.w*.5>971)continue;
   const y=n.cy+sin(t*.37+n.phase)*5+3*cos(t*.18+x*.016);
   const effet=doux((x+n.w*.52-mx)/181)*doux((mx-x+n.w*.52)/181)*doux(1-Math.abs(y-my)/(n.h*.42+101));
   voile+=op*effet;
   ctx.globalAlpha=op;ctx.drawImage(n.img,x-n.w*.5,y-n.h*.5);
   ctx.globalAlpha=op*(n.sable?.53:.28+.56*effet);ctx.drawImage(n.argent,x-n.w*.5,y-n.h*.5);
  }
  if(s>.001){
   ctx.fillStyle='#ffdbab';
   for(const [a,b,v,r] of grains){
    const x=(a+v*t+23*sin(t*.4))%970-49,y=b-27*sin(x*.016+b)+4*cos(2*t+b);
    ctx.globalAlpha=.34*r*s*doux((y-140)/140);
    ctx.fillRect(x,y,2.4*r,.73*r);
   }
  }
  ctx.restore();
  return Math.exp(-.72*voile-.28*poussiere-.21*couvert);
 };
}
const arcs=[
 'M716 362H726V383L718 382V383H715Z',
 'M729.6 360H738.6V384L729.6 383Z',
 'M750 357H761.8V386H758V382H755V385L750 384Z',
 'M776.2 354H790.3V388H787V385Q784 381 782 385V387H776Z'
].map(d=>new Path2D(d));
const volets=cycle([7,20],[20,38],10.4,4);
function galerie(c,t){
 const eveil=volets(t);
 if(!eveil)return;
 const {age:u,type:i}=eveil;
 const x=[715,729,750,776][i],w=[11,10,12,15][i];
 const large=w*(doux(u/.92)*doux((10.4-u)/1.31));
 c.save();c.clip(arcs[i]);
 c.globalAlpha=.76;c.fillStyle='#3d2440';c.fillRect(x,351,large,40);
 c.globalAlpha=.62;c.fillStyle='#e07f4f';c.fillRect(x+large-.76,352,.68,39);
 c.restore();
}
window.atmosphereStellarae={force,etoile,couple,ronde,releve,fanal,galerie,nappes,rapace};
function tisser(ctx){
 const hz=12000;
 function piste(duree,pan,rms,son){
  const b=ctx.createBuffer(1,Math.round(hz*duree),hz);
  const a=b.getChannelData(0);
  let energie=0;
  for(let i=0;i<a.length;i++){
   const t=i/hz;
   a[i]=son(t,2*Math.random()-1)*doux(t*7)*doux((duree-t)*7);
   energie+=a[i]*a[i];
  }
  const niveau=rms/Math.sqrt(energie/a.length);
  for(let i=0;i<a.length;i++)a[i]=min(.021,max(-.021,a[i]*niveau));
  return {b,pan};
 }
 let grave=0,air=0,sourd=0;
 const vent=piste(17.23,-.27,.0036,(t,n)=>{
  grave+=.026*(n-grave);
  air+=(.125+.038*sin(.97*t))*(n-air);
  sourd+=.14*(air-grave-sourd);
  return sourd*(.66+.23*sin(t*.71)+.13*sin(t*1.95)+.09*cos(t*3.93));
 });
 let braise=0,prochaine=.71,flamme=0,etincelle=0;
 const bougie=piste(9.07,-.57,.00078,(t,n)=>{
  if(t>prochaine){braise=hasard(.09,.39);prochaine=t+hasard(.13,2.4)}
  flamme+=.18*(n-flamme);
  etincelle+=.74*(n-etincelle);
  braise*=.994;
  return flamme*(.043+.013*cos(t*7.9))+(etincelle-flamme)*braise;
 });
 let echos=0,resonance=0,fond=0,ruelle=0;
 const ville=piste(21.33,-.14,.00198,(t,n)=>{
  const voix=.071+.013*sin(1.34*t)+.019*sin(2.94*t);
  echos+=voix*resonance;
  resonance+=voix*(n-echos-.35*resonance);
  fond+=.1*(n-fond);
  ruelle+=.17*(fond-ruelle);
  return ruelle*.52+echos*(.35+.19*sin(t*.81)+.13*sin(t*4.74)+.12*sin(7.23*t));
 });
 let froissement=0,pli=0,depart=3.73,longueur=.47;
 const etoffe=piste(23.18,.19,.00085,(t,n)=>{
  const u=(t-depart)/longueur;
  if(u>1){depart=t+hasard(2.7,6.1);longueur=hasard(.31,.88)}
  if(u<0||u>1)return 0;
  froissement+=.42*(n-froissement);pli+=.17*(froissement-pli);
  return (froissement-pli)*doux(u*3)*doux((1-u)*2.1)*(.78+.18*sin(9*u)+.19*cos(18*u));
 });
 return [vent,bougie,ville,etoffe];
}
window.creerAcoustique=()=>{
 if(param.ambiance===false)return null;
 let morceaux,lecture=[],debut=0,position=0;
 function arreter(ctx){
  const t=ctx.currentTime;
  position+=t-debut;
  souffle=null;
  for(const {source,g} of lecture){
   if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);
   else{const avant=g.value;g.cancelScheduledValues(t);g.setValueAtTime(avant,t)}
   g.setTargetAtTime(0,t,.006);
   source.stop(t+.046);
  }
  lecture=[];
 }
 function suivre(ctx,bus,actif){
  if(!ctx||!bus||actif===Boolean(lecture.length))return;
  if(!actif)return arreter(ctx);
  try{
   morceaux??=tisser(ctx);
   debut=ctx.currentTime;
   for(const {b,pan} of morceaux){
    const source=ctx.createBufferSource(),volume=ctx.createGain(),g=volume.gain;
    const stereo=ctx.createStereoPanner?.();
    source.buffer=b;source.loop=true;
    source.connect(volume);
    if(stereo){stereo.pan.value=pan;volume.connect(stereo);stereo.connect(bus)}
    else volume.connect(bus);
    source.onended=()=>{source.disconnect();volume.disconnect();stereo?.disconnect()};
    g.setValueAtTime(0,debut);
    if(!lecture.length){
     let valeur=0;
     souffle=()=>{
      const cible=1+.64*poussiere+.23*couvert;
      if(Math.abs(cible-valeur)<.02)return;
      valeur=cible;
      g.setTargetAtTime(cible,ctx.currentTime,.91);
     };
     souffle();
    }else g.setTargetAtTime(1,debut,.6);
    source.start(debut,position%b.duration);
    lecture.push({source,g});
   }
  }catch{arreter(ctx)}
 }
 return {suivre};
};
})();
;
;(()=>{
 'use strict';
 const catalogue={
  titre:['Titre','Titres','sceau'],
  exploit:['Exploit','Exploits','griffe'],
  evenement:['Récompense événementielle','Événements','joyau'],
  arene:['Victoire en arène','Arène','armes'],
  faction:['Faction ou grade','Factions et grades','bouclier'],
  metier:['Distinction de métier','Métiers','plume']
 };
 const esc=t=>String(t??'').replace(/[<>"'&]/g,k=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[k]));
 const canon=t=>String(t??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/œ/g,'oe').trim();
 const ico=k=>'<svg aria-hidden="true" class="icone"><use href="#i-'+k+'"/></svg>';
 const embl=type=>'<svg viewBox="0 0 100 100" aria-hidden="true" class="dh-estampe"><use href="#art-'+catalogue[type][2]+'"/></svg>';
 const etoile=ico('etoile');
 const dateFR=new Intl.DateTimeFormat('fr-FR',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});
 const date=x=>x.date?dateFR.format(new Date(x.date+'T00:00:00Z')):'';
 const dateOrnee=x=>x.date?'<time datetime="'+esc(x.date)+'">'+date(x)+'</time>':'';
 const boutonFermer='<button type="button" class="dh-fermer" aria-label="Fermer les distinctions" autofocus>'+ico('fermer')+'</button>';
 const laurier='<svg class="dh-laurier" aria-hidden="true" viewBox="0 0 188 130"><g fill="currentColor">'+
  ['','translate(188 0) scale(-1 1)'].map(t=>'<g transform="'+t+'"><path d="M92 121C48 114 4 99 24 30C7 103 58 110 92 121Z"/>'+
   [[25,40,9],[22,52,-2],[21,64,-10],[24,77,-23],[28,87,-35],[36,96,-45],[46,103,-54],[57,109,-62],[69,113,-71]].map(([x,y,a],i)=>'<path transform="translate('+x+' '+y+') rotate('+a+')" d="M0 0Q-7 -4 -8 -9L-10 -18Q-1 -13 -1 -7L0 -3L-6 -12L-1 -3Z'+(i?'M1 -1Q2 -9 11 -16L9 -8Q7 -4 1 -1Z':'')+'"/>').join('')+
   '<path d="M25 29Q23 19 34 9L32 18Q32 24 25 29M41 109L42 106L44 107L44 109Z M16 79L13 80L12 78L15 77Z M24 90L19 88L18 90L22 91Z"/></g>').join('')+
   '<path d="M95 115L97 120L103 122L97 123L94 130L92 124L85 122L91 120Z"/></g></svg>';
 const medaille=k=>'<span class="dh-ecrin" data-dh-type="'+k+'" aria-hidden="true"><span class="dh-ruban"></span>'+laurier+'<span class="dh-jeton">'+embl(k)+'</span></span>';
 function provenance(x){
  const nom=esc(x.recit||'Obtention');
  if(x.source&&/^https?:\/\//i.test(x.source)){
   try{
    const u=new URL(x.source);
    if(u.hostname&&!u.username&&!u.password)return '<a href="'+esc(u.href)+'" target="_blank" rel="noopener noreferrer">'+ico('registre')+'<span>'+nom+'</span>'+ico('lien')+'</a>';
   }catch{}
  }
  return x.recit?'<span class="dh-recit">'+ico('registre')+nom+'</span>':'';
 }
 const signal=()=>document.dispatchEvent(new Event('distinctionschange'));
 window.ouvrirDistinctions=id=>{
  const d=window.INVENTAIRE;
  const e=document.getElementById('d-honneurs');
  if(e?.open)return;
  if(e)e.remove();
  const vue=document.createElement('dialog');
  vue.id='d-honneurs';
  vue.setAttribute('aria-labelledby','dh-titre');
  const honneurs=[...(d.distinctions||[])].reverse().sort((a,b)=>Number(b.expose)-Number(a.expose)||b.date.localeCompare(a.date));
  const types=Object.keys(catalogue);
  vue.innerHTML='<header class="dh-bandeau"><p>Stellaraë '+etoile+' '+esc(d.nom)+'</p><h2 id="dh-titre"><i>D</i>istinctions</h2>'+boutonFermer+'</header>';
  const q=s=>vue.querySelector(s);
  function fermer(){vue.close()}
  q('.dh-fermer').onclick=fermer;
  vue.onclose=()=>{vue.remove();signal()};
  vue.onclick=e=>{
   if(e.target!==vue)return;
   const r=vue.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)fermer();
  };
  vue.onkeydown=e=>{
   e.stopPropagation();
   if(e.key==='Escape'){e.preventDefault();fermer()}
  };
  if(!honneurs.length){
   vue.classList.add('dh-initiale');
   vue.insertAdjacentHTML('beforeend','<section class="dh-vide"><ul>'+types.map(k=>'<li>'+medaille(k)+'<span>'+catalogue[k][1]+'</span></li>').join('')+'</ul><p>Aucune distinction à ce jour</p></section>');
  }else{
   const exposes=honneurs.filter(x=>x.expose).length;
   const disponibles=types.map(k=>{
    const n=honneurs.filter(x=>x.type===k).length;
    return n?'<option value="'+k+'">'+catalogue[k][1]+' · '+n+'</option>':'';
   }).join('');
   vue.insertAdjacentHTML('beforeend','<section class="dh-vitrine">'+
    '<aside class="dh-cases"><div class="dh-outils"><select aria-label="Catégorie de distinction"><option value="">Toutes · '+honneurs.length+'</option>'+
    (exposes?'<option value="expose">Exposées · '+exposes+'</option>':'')+disponibles+'</select>'+
    '<label>'+ico('loupe')+'<input type="search" aria-label="Rechercher une distinction" placeholder="Chercher"></label></div>'+
    '<div class="dh-liste" role="group" aria-label="Distinctions obtenues"></div></aside>'+
    '<div class="dh-lecture"><article tabindex="0" aria-label="Distinction sélectionnée"></article>'+
    '<nav aria-label="Parcourir les distinctions"><button data-dh-pas="-1" aria-label="Distinction précédente">‹</button><span aria-live="polite"></span><button data-dh-pas="1" aria-label="Distinction suivante">›</button></nav></div></section>');
   const liste=q('.dh-liste'),article=q('article'),nav=q('nav'),select=q('select'),input=q('input');
   const index=honneurs.map(x=>canon([x.nom,...catalogue[x.type].slice(0,2),x.recit,x.date,date(x),x.anecdote].join(' ')));
   let choix=typeof id==='string'?id:'',items=[],position=0;
   function montrer(cible,defiler=false){
    position=cible;
    const x=items[cible];
    choix=x?.id||'';
    const boutons=liste.querySelectorAll('button[data-dh-i]');
    boutons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===cible)));
    if(defiler&&boutons[cible]){
     const b=boutons[cible].getBoundingClientRect(),r=liste.getBoundingClientRect();
     if(b.left<r.left||b.right>r.right)liste.scrollLeft+=b.left-r.left-(r.width-b.width)*.5;
     if(b.top<r.top||b.bottom>r.bottom)liste.scrollTop+=b.top-r.top-(r.height-b.height)*.5;
    }
    nav.hidden=items.length<2;
    q('nav span').textContent=items.length?(position+1)+' / '+items.length:'';
    if(!x){
     article.innerHTML='<div class="dh-fantome" aria-hidden="true">'+embl('titre')+'</div><p role="status">Aucune distinction trouvée</p><button class="dh-effacer">Effacer les filtres</button>';
     q('.dh-effacer').onclick=()=>{input.value=select.value='';rechercher();select.focus({preventScroll:true})};
     return;
    }
    const origine=provenance(x);
    article.innerHTML='<div class="dh-detail">'+medaille(x.type)+'<div class="dh-genre">'+catalogue[x.type][0]+'</div>'+
     '<h3 aria-live="polite">'+esc(x.nom)+'</h3>'+
     (x.date||x.expose?'<div class="dh-date">'+dateOrnee(x)+(x.expose?'<span>'+etoile+' Exposée dans la chambre</span>':'')+'</div>':'')+
     (x.anecdote?'<blockquote>'+esc(x.anecdote)+'</blockquote>':'')+
     (origine?'<footer>'+origine+'</footer>':'')+'</div>';
    article.scrollTop=0;
   }
   function rechercher(){
    const code=select.value,termes=canon(input.value).split(/\s+/);
    items=honneurs.filter((x,i)=>(!code||code===x.type||code==='expose'&&x.expose)&&termes.every(m=>index[i].includes(m)));
    liste.innerHTML=items.map((x,i)=>'<button type="button" data-dh-i="'+i+'" title="'+esc(x.nom)+'"><span class="dh-puce">'+embl(x.type)+'</span><span class="dh-identite"><strong>'+esc(x.nom)+'</strong><small>'+catalogue[x.type][0]+'</small></span>'+(x.expose?etoile:'')+'</button>').join('');
    liste.scrollTop=liste.scrollLeft=0;
    vue.classList.toggle('dh-introuvable',items.length===0);
    montrer(Math.max(0,items.findIndex(x=>x.id===choix)),true);
   }
   function deplacer(pas){
    if(items.length>1)montrer((position+pas+items.length)%items.length,true);
   }
   liste.onclick=e=>{
    const b=e.target.closest('button[data-dh-i]');
    if(b)montrer(Number(b.dataset.dhI),true);
   };
   nav.onclick=e=>{
    const b=e.target.closest('button[data-dh-pas]');
    if(b)deplacer(Number(b.dataset.dhPas));
   };
   input.oninput=rechercher;select.onchange=rechercher;
   vue.addEventListener('keydown',e=>{
    if(e.target.matches('input,select')||e.metaKey||e.altKey||e.ctrlKey||!items.length)return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'||(liste.contains(e.target)&&['ArrowUp','ArrowDown'].includes(e.key))){
     e.preventDefault();deplacer(['ArrowRight','ArrowDown'].includes(e.key)?1:-1);
     if(liste.contains(e.target))liste.querySelector('button[aria-pressed=true]')?.focus({preventScroll:true});
    }else if(e.key==='/'){e.preventDefault();input.focus()}
   });
   rechercher();
   requestAnimationFrame(()=>{if(vue.open)liste.querySelector('button[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})});
  }
  document.getElementById('chambre').append(vue);
  vue.showModal();
  signal();
 };
})();
;
;(()=>{
'use strict';
const W=1672,H=941;
const nuit='#100d20',aubergine='#1c1022',encre='#0b0813',brun='#220e12',bois='#130913',pierre='#201b35';
let lune=.84,feu=.52;
const changeantes=[];
const adapter=(c,v)=>{
 const a=Math.round(100*v)/100;
 if(c.intensite!==a){c.intensite=a;c.style.opacity=a}
};
window.eclairerOmbres=(flux,flammes)=>{
 lune=Math.max(0,Math.min(1,(flux-.18)/.77));
 feu=Math.max(0,Math.min(1,flammes));
 for(const [c,source] of changeantes)adapter(c,source(lune,feu));
};
function couche(parent,avant,nom,limites,peinture,source){
 const [x,y,w,h]=limites;
 const c=document.createElement('canvas');
 c.className='clair-obscur ombre-'+nom;
 c.setAttribute('aria-hidden','true');
 c.width=w;c.height=h;
 Object.assign(c.style,{left:100*x/W+'%',top:100*y/H+'%',width:100*w/W+'%',height:100*h/H+'%'});
 const p=c.getContext('2d');
 if(!p)return;
 p.translate(-x,-y);
 const tache=(d,couleur,a,flou=0)=>{
  const forme=new Path2D(d);
  p.save();
  p.globalAlpha=a;
  if(flou){
   p.shadowColor=couleur;p.shadowBlur=flou;p.shadowOffsetX=2048;
   p.translate(-2048,0);
   p.fillStyle='#000';
  }else p.fillStyle=couleur;
  p.fill(forme);
  p.restore();
 };
 const lavis=(u,v,rx,ry,couleur,a,angle=0,coeur=.14)=>{
  p.save();p.translate(u,v);p.rotate(angle);p.scale(rx,ry);
  const g=p.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,couleur);g.addColorStop(coeur,couleur);
  g.addColorStop(.58,couleur+'85');g.addColorStop(.83,couleur+'22');g.addColorStop(1,couleur+'00');
  p.globalAlpha=a;p.fillStyle=g;p.fillRect(-1,-1,2,2);
  p.restore();
 };
 const couper=(d,f)=>{p.save();p.clip(new Path2D(d));f();p.restore()};
 peinture(tache,lavis,couper,p);
 if(source){changeantes.push([c,source]);adapter(c,source(lune,feu))}
 parent.insertBefore(c,avant);
}
const rebord='M351 547L679 547L694 564L680 585L357 583Z';
const sol='M451 653H1218L1251 795L1556 846L1550 877L1537 912L1531 941L1528 960H630L651 798L666 736L656 728L512 694Z';
const clairiere='M350 586L712 585L794 621L901 670L678 674L460 677L366 661Z';
function baie(decor,avant,avec){
 couche(decor,avant,'baie',[335,418,463,221],(trait,l,clip)=>{
  clip(rebord,()=>{
   trait('M523 550L657 546L670 551L686 560L671 567L580 567L527 556Z',nuit,.76,4);
   l(598,555,96,7.6,nuit,.87,.008,.47);
   trait('M526 551Q550 555 585 553L666 551L680 555L652 559L580 559L543 557L525 555Z',encre,.92,1.9);
   l(602,555.6,90,3.8,encre,.69,-.007,.46);
   trait('M470 552L480 548L508 548L518 551L529 555L513 558L488 557L474 556Z',nuit,.79,3.2);
   trait('M470 553L488 549L517 551L515 554L491 554L477 556L471 555Z',encre,.81,1.15);
   l(504,554,36,3.85,pierre,.4,.018);
   if(avec('coupe')){
    l(387,553,36,5.6,nuit,.67,.037);
    trait('M360 550L390 548L403 551L405 553L397 555L365 554Z',encre,.89,1.3);
   }
   if(avec('reliquaire')){
    l(445,558,40,6.6,nuit,.65,-.035);
    trait('M417 555L464 552L476 557L470 561L427 561L416 559Z',encre,.75,2);
    for(const x of [422,465])l(x+1.6,559.3,7.6,2.1,encre,.99);
   }
  });
  clip('M660 547L791 389L811 404L695 550Z',()=>{
   trait('M711 474L752 449L762 460L736 482L723 485L713 482Z',aubergine,.56,4.4);
   trait('M716 476L731 469L752 448L752 453Q732 477 727 478L716 480Z',nuit,.86,1.45);
   l(733,469,31,5.6,nuit,.45,-.76);
  });
 });
 couche(decor,avant,'contrejour',[351,540,601,252],(trait,l,clip)=>{
  clip(rebord,()=>{
   trait('M520 549L663 547L693 575L563 581Z',pierre,.64,5);
   trait('M476 552L522 545L546 571L502 573Z',nuit,.48,3.6);
   if(avec('coupe'))trait('M361 550L398 549L412 564L380 564Z',nuit,.53,2.2);
   if(avec('reliquaire'))trait('M417 554L465 553L495 570L447 578Z',nuit,.56,2.5);
  });
  clip(clairiere,()=>{
   trait('M526 581L653 575L762 659L862 714L815 733L705 696L641 649Z',pierre,.47,9);
   trait('M465 583L507 583L552 617L520 628Z',nuit,.34,4);
   if(avec('coupe'))trait('M374 588L398 587L431 619L407 615Z',nuit,.38,5);
   if(avec('reliquaire'))trait('M431 586L472 584L519 632L482 636Z',nuit,.37,4);
  });
 },u=>.35+.65*u);
}
const contourVigie=[[282,35,292,35,297,42,323,48,329,56,333,67,349,79,350,92,355,99,355,104,351,105,352,111,366,132,364,144,354,156,355,164,361,173,361,178,355,189,330,212,337,216,347,216,365,208,378,207,387,210,393,218,392,221,386,213,373,210,363,212,353,219,375,230,384,240,383,243,381,238,365,228,353,225,335,226,313,214,310,224,315,232,316,239,313,249,308,252,308,254,324,263,331,263,354,273,356,277,380,278,389,287,400,304,404,321,406,345,390,372,380,383,382,430,390,440,389,446,391,448,400,447,407,452,453,464,477,464,483,462,515,466,535,441,550,434,552,431,562,429,584,430,583,436,580,437,581,442,567,451,542,479,529,487,512,490,510,494,483,498,477,496,410,496,380,490,357,482,356,484,366,491,385,513,397,536,422,533,485,513,497,513,518,517,536,526,546,536,556,558,560,563,565,565,578,565,597,561,632,546,634,547,606,574,594,580,577,582,557,576,532,559,505,546,465,535,441,534,417,549,404,554,409,577,420,603,418,620,421,626,421,633,416,639,375,641,359,645,329,645,210,644,196,642,157,642,136,638,130,633,128,621,141,599,142,591,159,572,164,542,174,529,181,524,195,495,204,485,206,479,216,474,218,469,217,453,219,450,216,448,218,441,217,432,211,417,195,395,188,434,189,452,152,532,134,583,135,588,124,613,119,614,112,632,101,639,55,638,38,642,20,640,17,638,17,634,40,616,54,614,62,609,88,611,92,609,94,604,93,596,99,580,100,571,102,571,101,560,108,545,121,493,127,454,139,440,149,416,151,404,150,366,152,356,143,347,123,306,123,298,135,252,158,234,171,234,188,241,221,242,219,229,222,227,222,220,216,203,210,200,208,211,211,225,215,229,213,231,206,225,202,217,200,209,201,196,182,193,178,188,182,177,182,162,184,160,180,145,188,141,192,134,194,134,190,125,190,122,195,124,196,115,192,97,200,82,212,73,222,57,228,53,252,54,262,51,262,45,270,38],[283,215,283,221,289,223,294,228,294,242,296,247,302,251,306,251,309,243,308,237,302,229],[338,424,336,425,335,433,339,438,337,444,340,445,340,451,343,456]];
function ombreVigie(decor,avant){
 const x=456,y=650,w=466,h=244;
 const c=document.createElement('canvas');
 c.className='clair-obscur ombre-servante';
 c.setAttribute('aria-hidden','true');
 c.width=w;c.height=h;
 Object.assign(c.style,{left:100*x/W+'%',top:100*y/H+'%',width:100*w/W+'%',height:100*h/H+'%'});
 const p=c.getContext('2d');
 if(!p)return;
 const point=(x,y)=>contourVigie[0].findIndex((u,i,a)=>i%2===0&&u===x&&a[i+1]===y);
 const debut=point(385,513),fin=point(404,554);
 let ruban;
 couche(decor,avant,'ruban',[654,457,140,104],(trait,l,clip,ctx)=>{
  const montant=new Path2D('M660 547L791 389L811 404L695 550Z');
  ruban=dessin=>{
   ctx.clearRect(654,457,140,104);
   ctx.save();ctx.clip(montant);
   ctx.translate(468-2048,244);
   ctx.shadowOffsetX=2048;ctx.shadowColor=pierre;ctx.shadowBlur=5;
   ctx.globalAlpha=.5;ctx.fill(dessin);
   ctx.restore();
  };
 },u=>.43+.56*u);
 const eclairage=u=>.46+.54*u;
 changeantes.push([c,eclairage]);adapter(c,eclairage(lune));
 decor.insertBefore(c,avant);
 const base=document.getElementById('ville');
 const filtre=document.createElement('canvas');
 filtre.width=w;filtre.height=h;
 const f=filtre.getContext('2d',{willReadFrequently:true});
 const bord=new Path2D('M446 664H945V914H446Z');
 let solEtendu=false;
 let texture=false,maillage,liaisons,empreinte,dx=0,dy=0;
 function peindre(){
  p.clearRect(0,0,w,h);
  p.save();
  p.translate(-x,-y);p.clip(bord);
  window.fenetrePeinte.horsBureau(p,dx,dy);
  p.translate(-2048,0);
  p.shadowOffsetX=2048;
  p.shadowColor='#252039';
  p.globalAlpha=.54;p.shadowBlur=10;p.fill(empreinte,'evenodd');
  p.shadowColor='#15142c';
  p.globalAlpha=.84;p.shadowBlur=2.6;p.fill(empreinte,'evenodd');
  p.restore();
  if(texture){
   p.globalCompositeOperation='destination-in';
   p.drawImage(filtre,0,0);
   p.globalCompositeOperation='source-over';
  }
 }
 function lier(m){
  const colonne=(table,v)=>{
   let a=0;
   while(a<table.length-2&&table[a+1]<v)a++;
   return [a,(v-table[a])/(table[a+1]-table[a])];
  };
  return contourVigie.map(ligne=>{
   const liens=[];
   for(let i=0;i<ligne.length;i+=2){
    const [j,u]=colonne(m.X,ligne[i]*1254/676),[k,v]=colonne(m.Y,ligne[i+1]*1254/676);
    const a=4*(k*m.X.length+j),b=a+4*m.X.length;
    liens.push([a,b,(1-u)*(1-v),u*(1-v),(1-u)*v,u*v]);
   }
   return liens;
  });
 }
 let precedent=null;
 function tracer(m){
  if(m&&m!==maillage){maillage=m;liaisons=lier(m)}
  const s=m?.sommets;
  const forme=new Path2D(),pan=new Path2D();
  const mesures=[];
  let ecart=0;
  for(let n=0;n<contourVigie.length;n++){
   const ligne=contourVigie[n];
   for(let i=0;i<ligne.length;i+=2){
    let u=ligne[i]/2,v=ligne[i+1]/2;
    if(s){
     const [a,b,r,t,g,l]=liaisons[n][i/2];
     u=(r*s[a]+t*s[a+4]+g*s[b]+l*s[b+4])*338/1254;
     v=(r*s[a+1]+t*s[a+5]+g*s[b+1]+l*s[b+5])*338/1254;
    }
    if(n===0&&i>=debut&&i<=fin){
     if(i===debut)pan.moveTo(u,v);else pan.lineTo(u,v);
     if(i===fin)pan.closePath();
    }
    const a=627.5+.70*u-.305*v,b=823+.018*u-.469*v;
    const k=mesures.length;
    if(precedent)ecart=Math.max(ecart,Math.abs(precedent[k]-a),Math.abs(precedent[k+1]-b));
    mesures.push(a,b);
    if(i===0)forme.moveTo(a,b);else forme.lineTo(a,b);
   }
   forme.closePath();
  }
  if(precedent&&ecart<.18)return;
  precedent=mesures;empreinte=forme;peindre();ruban?.(pan);
 }
 function lumiere(){
  if(!base.naturalWidth||!f)return;
  try{
   f.drawImage(base,x,y,w,h,0,0,w,h);
   const fond=window.fenetrePeinte.fondBureau;
   if(fond){
    f.drawImage(fond.toile,fond.x-x,fond.y-y);
    solEtendu=true;
   }
   const img=f.getImageData(0,0,w,h),a=img.data;
   for(let i=0;i<a.length;i+=4){
    const valeur=.22*a[i]+.65*a[i+1]+.13*a[i+2];
    a[i+3]=255*Math.max(.06,1-21/Math.max(1,valeur-8));
   }
   f.putImageData(img,0,0);
   texture=true;
  }catch{texture=false}
  peindre();
 }
 window.projeterVeilleuse=tracer;
 window.recalerVeilleuse=(a,b)=>{
  if(Math.abs(dx-a)+Math.abs(dy-b)<.035)return;
  dx=a;dy=b;
  if(!solEtendu&&window.fenetrePeinte.fondBureau)lumiere();else peindre();
 };
 tracer(null);
 if(base.complete)lumiere();else base.addEventListener('load',lumiere,{once:true});
}
function fondreRideau(p){
  p.save();
  const fin=p.createLinearGradient(1510,893,1541,904);
  fin.addColorStop(0,'#000');fin.addColorStop(.33,'#000d');fin.addColorStop(.8,'#0003');fin.addColorStop(1,'#0000');
  p.globalCompositeOperation='destination-in';p.fillStyle=fin;p.fillRect(0,0,W,H);
  p.restore();
}
function fauteuil(){
 const parent=document.getElementById('ombre');
 couche(parent,null,'dossier',[1136,316,328,400],(trait,l)=>{
  trait('M1198 376Q1266 335 1338 383L1389 405L1361 514Q1418 575 1341 620L1300 666L1170 594Z',brun,.38,34);
  trait('M1288 383Q1369 374 1368 427L1344 528L1366 563L1321 610L1261 542Z',encre,.37,15);
  l(1336,579,35,58,encre,.48,.19);
 },(u,f)=>.68+.12*u+.17*f);
 couche(parent,null,'portee',[699,636,859,305],(trait,l,clip,p)=>{
  clip(sol,()=>{
   trait('M813 787L1043 724L1271 766L1340 806L1568 928L1557 961H1131L982 916L858 858Z',nuit,.42,26);
   trait('M1031 768L1213 761L1280 811L1354 843L1447 896L1497 942H1211L1095 896L940 829Z',encre,.31,12);
   trait('M772 899L832 873L937 900L1039 935L1069 965L828 958L767 919Z',pierre,.57,13);
   trait('M792 863L842 870L943 918L964 946H871L802 914Z',nuit,.44,5);
   trait('M1036 879L1092 867L1242 921L1276 958H1179L1040 904Z',nuit,.56,9);
   trait('M1176 916L1198 904L1286 930L1327 942H1243Z',nuit,.77,5);
   trait('M1278 862L1292 853L1386 879L1388 894Z',nuit,.61,4);
   l(1005,854,261,53,nuit,.42,.12);
   l(1249,861,177,47,encre,.37,.15);
  });
  fondreRideau(p);
 },u=>.51+.48*u);
 couche(parent,null,'siege',[697,696,702,245],(trait,l,clip)=>{
  clip(sol,()=>{
   l(1084,838,305,88,nuit,.44,.033,.28);
   l(1122,810,221,42,bois,.35,.038);
   l(1001,894,259,42,nuit,.27,.017);
   l(1083,888,96,23,nuit,.51,.08);
   l(810,907,99,26,pierre,.54,-.06);
   trait('M766 899Q729 925 802 923L886 917L900 906L837 884Z',nuit,.49,9);
   trait('M751 910L772 903L802 899L835 895L858 902L859 909L839 916L801 920L763 917L751 919Z',encre,.78,3);
   l(807,913,67,9.7,encre,.77,-.064,.35);
   for(const [x,y,r] of [[768,914,17],[795,916,19],[825,912,21],[845,906,12],[754,917,7],[779,923,6],[813,921,6]])l(x,y,r,3.4,encre,.98,-.055);
   trait('M1035 881L1092 878L1132 887L1154 901L1132 907L1061 908L1028 903L1018 895Z',encre,.66,7);
   trait('M1029 892L1054 889L1108 889L1120 897L1115 902L1085 904L1046 904L1027 899Z',encre,.85,3);
   for(const [x,y] of [[1044,900],[1071,901],[1099,901]])l(x,y,21,5,encre,.95,0,.24);
   l(1195,917,63,12.7,nuit,.78,.047);
   l(1188,915,35,6.1,encre,.94,.036);
   trait('M1175 911L1195 911L1217 918L1181 918L1172 915Z',encre,.9,1.85);
   l(1186,915.9,14,2.6,encre,1);
   l(1288,864,44,10,encre,.86,.05);
   l(1284,863.1,17,3.4,encre,.92,-.024);
   l(813,867,51,13,nuit,.74,.03);
   l(803,861,17,3.3,encre,.89,-.055);
   trait('M916 883L952 857L997 866L952 879L934 891L922 890Z',aubergine,.56,6.4);
   l(926,882,25,5.4,nuit,.62,-.13);
  });
 });
}
function velours(){
 const a=document.getElementById('animal'),b=document.getElementById('coussin');
 couche(a,b,'coussin',[1263,540,375,183],(trait,l,clip)=>{
  clip('M1268 630Q1272 599 1324 592L1568 594L1623 609L1584 678L1268 672Z',()=>{
   trait('M1336 600L1511 591L1607 614L1618 641L1561 657L1437 649L1383 638L1342 634Z',bois,.66,12);
   trait('M1342 613Q1411 596 1561 605L1588 620L1592 632L1563 642Q1458 635 1381 631L1342 625Z',brun,.83,5.3);
   trait('M1345 617Q1449 613 1577 621L1589 631L1580 636L1360 627Z',encre,.78,2.4);
   l(1460,629,132,9.4,bois,.77,.037,.58);
   l(1348,630,12,4,encre,.89,.075);
   l(1578,638,15,4,bois,.85,.02);
   l(1405,632,29,6,bois,.78,.024);
  });
 });
}
function bureau(couches){
 const avant=couches.firstChild;
 couche(couches,avant,'bureau',[0,615,660,286],(trait,l)=>{
  l(248,674,89,12,brun,.29,-.076);
  trait('M190 673L222 677L231 680L194 678Z',bois,.57,1.9);
  l(38,703,69,11,bois,.46,.017);
  l(101,744,69,11,bois,.56,.018);
  trait('M55 740L66 746L105 751L144 743L153 748L116 755L81 754L51 748Z',brun,.67,3);
  trait('M129 735L177 778L218 815L279 810L432 783L450 806L446 823L428 799L419 790L284 816L227 823L209 816L139 751Z',brun,.48,6.6);
  trait('M159 755L221 811L298 799L401 782L403 786L276 808L221 815L174 778Z',bois,.66,1.65);
  trait('M457 779L529 762L587 749L604 756L543 773L466 791Z',brun,.57,4.4);
  trait('M459 775L518 762L587 747L592 751L517 768L460 781Z',bois,.79,2.4);
  for(const [x,y,a] of [[74,791,-.18],[128,801,-.1],[177,813,-.04]]){
   l(x+3,y+1,36,6.3,brun,.66,a);
   l(x,y,25,3,bois,.83,a,.42);
  }
 });
}
function richesse(couches){
 const avant=couches.firstChild;
 couche(couches,avant,'monnaie',[3,733,251,178],(trait,l,clip)=>{
  clip('M0 738H136L218 811L298 853L0 935Z',()=>{
   l(111,838,96,26,brun,.49,-.13);
   trait('M43 831L85 813L145 811L182 827L169 839L150 842L143 851L111 862L76 861L61 849L44 843Z',brun,.48,6);
   for(const [x,y,r,s,a] of [[65,838,34,8,-.08],[109,828,33,8,-.09],[151,828,34,7,-.13],[128,857,31,6,-.12],[86,856,26,6,-.22]]){
    l(x+3,y,r*1.35,s*1.8,brun,.78,a);
    l(x,y,r,s,bois,.87,a,.32);
    l(x,y,r*.79,s*.44,bois,.91,a,.56);
   }
  });
 });
 couche(couches,avant,'monnaie rythme-feu',[3,756,246,165],(trait,l)=>{
  trait('M39 829L85 819L128 814L176 817L206 840L188 849L159 849L143 863L99 876L60 874L41 858Z',brun,.55,10);
  trait('M49 836L89 828L110 846L97 862L60 864L45 855Z',bois,.66,4);
  trait('M92 817L139 818L150 843L138 866L113 868L99 861Z',brun,.6,6);
  trait('M137 826L166 823L192 840L179 848L151 843Z',brun,.67,3);
  l(138,866,40,9,brun,.58,-.06);
 },(u,f)=>.55+f*.42);
}
function coffret(couches){
 const avant=couches.firstChild;
 couche(couches,avant,'ecrin',[526,641,367,146],(trait,l,clip)=>{
  clip(sol,()=>{
   trait('M597 705L732 670L862 719L868 752L784 763L680 734L619 722Z',pierre,.6,9);
   trait('M597 703L722 684L807 719L769 738L684 727L629 715Z',nuit,.62,5.3);
   trait('M706 703L726 690L811 722L778 733L705 718Z',pierre,.43,5.5);
  });
 },u=>.47+.53*u);
 couche(couches,avant,'coffret',[524,631,284,136],(trait,l,clip)=>{
  clip(sol,()=>{
   l(688,706,121,26,nuit,.49,.063,.24);
   trait('M591 697L627 669L726 670L746 698L713 718L585 710Z',nuit,.86,6);
   trait('M590 706L604 698L733 685L739 697L713 716L622 712L593 709Z',bois,.8,2.4);
   for(const [x,y,r] of [[598,708,13],[708,715,14],[734,697,12],[687,713,12],[660,709,12]]){
    l(x+4,y,r*1.9,5.5,nuit,.74,.04);
    l(x,y,r,2.8,encre,.99,.02,.36);
   }
  });
 });
}
function outils(couches){
 const avant=couches.firstChild;
 couche(couches,avant,'sac',[1205,669,401,272],(trait,l,clip,p)=>{
  clip('M1262 660L1585 685L1556 846L1550 877L1537 912L1531 941L1528 960L1263 948Z',()=>{
   trait('M1296 813L1311 742L1477 735L1511 746L1537 797L1555 844L1544 885L1323 864Z',brun,.56,19);
   l(1444,885,204,62,bois,.52,.058,.33);
   trait('M1304 856L1501 850L1568 893L1574 942L1488 949L1308 923L1290 893Z',nuit,.7,14);
   trait('M1304 885L1504 864L1547 911L1526 932L1311 926L1287 905Z',encre,.7,7);
   l(1405,921,145,11.4,encre,.94,.002,.67);
   trait('M1305 914L1496 909L1518 919L1499 923L1486 922L1471 926L1406 925L1390 923L1369 925L1333 922L1311 924Z',bois,.96,2);
  });
  fondreRideau(p);
 });
}
function tenture(couches){
 couche(couches,couches.firstChild,'tenture',[984,5,275,341],(trait,l)=>{
  trait('M1051 52L1199 46L1215 56L1190 69L1198 287L1178 280L1144 248L1101 293L1088 278L1084 70L1059 65Z',encre,.57,13);
  trait('M1071 53L1182 53L1191 278L1136 225L1096 285Z',bois,.74,6);
  trait('M1051 55L1063 49L1073 53L1189 47L1204 54L1200 58L1060 64Z',encre,.79,4);
  for(const x of [1082,1176])l(x+4,67,13,16,encre,.98,-.21);
 });
}
window.installerPenombres=couches=>{
 const decor=document.getElementById('decor');
 const avec=k=>!!couches.querySelector('.parure-'+k);
 ombreVigie(decor,document.getElementById('ombre'));
 baie(decor,couches,avec);
 bureau(couches);
 if(avec('pieces'))richesse(couches);
 if(avec('coffret'))coffret(couches);
 if(avec('outils'))outils(couches);
 if(avec('banniere'))tenture(couches);
 fauteuil();velours();

};
})();
;
window.installerChambre=()=>{
 const d=window.INVENTAIRE,c=d.decor||{},h=document.getElementById('honneurs');
 const marques=(d.distinctions||[]).filter(o=>o.expose).reverse().sort((a,b)=>b.date.localeCompare(a.date));
 const signe=k=>marques.some(o=>o.type===k);
 const active=(k,accord)=>c[k]==='oui'||(c[k]==='auto'&&accord);
 const present=v=>!!v?.trim()&&!/^(?:aucun[e]?|néant|non|sans|sans faction|indépendant[e]?|0|[-—/])$/i.test(v.trim());
 const livre=JSON.parse(document.getElementById('f-public').textContent);
 const solde=livre.ecritures.reduce((n,o)=>n+(o.sens==='gain'?o.montant:-o.montant),livre.initial);
 const or=c.richesse==='auto'?(solde>=(c.seuilCoffret??2000)?'coffret':solde>=(c.seuilPieces??500)?'pieces':'sobre'):c.richesse;
 const couches=document.createElement('div');
 couches.id='parures';
 couches.setAttribute('aria-hidden','true');
 const ajouter=k=>{const el=document.createElement('i');el.className='parure-'+k;couches.append(el)};
 if(or==='pieces'||or==='coffret')ajouter('pieces');
 if(or==='coffret')ajouter('coffret');
 if(active('banniere',present(d.profil?.faction)||signe('faction')))ajouter('banniere');
 if(active('outils',present(d.profil?.rang)||signe('metier')))ajouter('outils');
 if(active('reliquaire',d.autres.some(o=>o.sousType==='artefact')))ajouter('reliquaire');
 if(marques.length){
  ajouter('coupe');
  const troph=document.createElement('button');
  troph.id='voir-coupe';
  troph.type='button';
  troph.title='Distinctions · '+marques[0].nom;
  troph.setAttribute('aria-label',troph.title);
  troph.setAttribute('aria-haspopup','dialog');
  troph.onclick=()=>window.ouvrirDistinctions(marques[0].id);
  document.getElementById('zones').append(troph);
  h.dataset.expose='oui';
  h.title='Distinctions · '+marques.slice(0,3).map(o=>o.nom).join(' · ')+(marques.length>3?'…':'');
 }else h.title='Distinctions';
 document.getElementById('veilleuse').before(couches);
 window.installerPenombres(couches);
};
;
(() => {
'use strict';
const $=id=>document.getElementById(id);
const app=$('chambre'), camera=$('camera'), fiche=$('fiche'),
contenu=$('contenu'), nav=$('rubriques'), d=window.INVENTAIRE;
const mobile=matchMedia('(max-width:680px)'), doux=matchMedia('(prefers-reduced-motion: reduce)');
const arm=window.ARMEMENT;
const categories=[
 ['casque','Casque','casque'],['armure','Armure','penderie'],['bottes','Bottes','bottes'],
 ['armes','Armes','armes'],['familier','Partenaire','griffe'],
 ['autres','Reliques','reliques'],['autres','Expédition','expedition'],['vehicule','Véhicule','oeuf']
];
const capacite=arm.utilises+' / '+arm.capacite;
const escape=s=>String(s??'').replace(/[<>"'&]/g,k=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[k]));
function ico(n){return '<svg class="icone" aria-hidden="true"><use href="#i-'+escape(n)+'"/></svg>'}
const artParType={vehicules:'tapis',vahresh:'vahresh',penderie:'penderie',armes:'dague',coffre:'coffre',registre:'registre',balance:'balance',animalerie:'chat',casque:'casque',armure:'penderie',bottes:'bottes',familier:'chat',autres:'sceau',vehicule:'oeuf',bourse:'balance'};
function embleme(id){
return '<svg class="estampe" aria-hidden="true" viewBox="0 0 100 100"><use href="#art-'+escape(id)+'"/></svg>';
}
function lettrine(texte){
$('titre').innerHTML='<i>'+escape(texte[0])+'</i>'+escape(texte.slice(1));
}
function montrer(){
return categories.map(([type,intitule,art])=>{
const liste=(type==='armes'?arm.armes:d[type]||[]).map((o,rang)=>({o,rang})).filter(({o})=>type!=='autres'||window.classementLots.decrire(o,type).insigne===intitule);
const titre=intitule+(type==='armes'?' &nbsp; '+capacite:'');
const genre='<span class="genre">'+titre+'</span>';
if(!liste.length)return '<div class="ligne">'+embleme(art)+'<div class="libelle">'+genre+'<strong class="libre">Emplacement libre</strong></div></div>';
const {o,rang}=liste[0],nom=o.quantite>1&&o.pluriel?o.pluriel:o.nom;
const icone=liste.length>1?art:o.art||window.classementLots.decrire(o,type).art||art;
const plus=liste.length>1?'<span class="nombre">+ '+(liste.length-1)+'</span>':'';
const detail=arm.nom(escape(nom),o)+(o.quantite>1?'<span class="nombre">× '+o.quantite+'</span>':'')+plus;
const lien=liste.length===1&&/^https?:\/\//i.test(o.source)?'<a class="obtenu" target="_blank" rel="noopener noreferrer" href="'+escape(o.source)+'" aria-label="Obtention de '+escape(nom)+' sur Dùralas, nouvel onglet" title="Consulter le message d’obtention"><span>Obtention</span>'+ico('lien')+'</a>':'';
return '<div class="ligne">'+embleme(icone)+'<button type="button" class="libelle consulter-lot" data-compact="'+type+'" data-rang="'+rang+'" aria-label="Examiner · '+intitule+' · '+escape(nom)+'">'+genre+'<strong>'+detail+'</strong></button>'+lien+'</div>';
}).join('');
}
function allerAuRegistre(){
return '<button type="button" class="aide" data-aller="registre">'+ico('registre')+'Consulter les provenances &nbsp;›</button>';
}
const carnet=window.creerCarnet({contenu,ico,embleme,ton,esc:escape,
examiner(type,rang){
const precedent=active||cartes[4],parSalon=$('an-salon').open;
if(parSalon)$('an-salon').close();
const retour=()=>{
ouvrir(precedent,precedent.bouton,true);
if(parSalon)salon.ouvrir();
carnet.ouvrir();
};
ouvrir(cartes[0],cartes[0].bouton,true,{type,rang,label:'Registre',retour});
}
});
function registre(){carnet.panneau()}
const bourse=window.creerLivre({contenu,ico,embleme,ton,escape});
const salon=window.creerAnimalerie({
contenu,ico,embleme,ton,esc:escape,carnet,signe:i=>insignes.signe(i),
actualiser:lumiere,ciel:(ctx,dt)=>ambiance.salon(ctx,dt),animation:()=>mouvement,gestes:()=>gestes,
examiner(rang){
const retour=()=>{
ouvrir(cartes[6],cartes[6].bouton,true);
salon.ouvrir();
};
ouvrir(cartes[0],cartes[0].bouton,true,{type:'familier',rang,label:'Animalerie',retour});
}
});
function animalerie(){salon.panneau()}
const rangements=window.creerRangements({contenu,ico,embleme,esc:escape,ton,signe:i=>insignes.signe(i)});
// Une seule source pour le coffre, l’équipement et la remise.
// Les anciens lots sortis de l’inventaire demeurent consultables au registre.
function vehicules(){
 const lignes=[
  ...d.vehicule.map((o,rang)=>({o,rang,equipe:true})),
  ...d.coffre.filter(o=>o?.type==='vehicule').map(o=>({o,equipe:false}))
 ];
 const milieux=[['tous','Tous'],['terrestre','Terrestres'],['marin','Marins'],['volant','Volants'],['inconnu','Non précisé']];
 const libelle={terrestre:'Terrestre',marin:'Marin',volant:'Volant',inconnu:'Milieu non précisé'};
 const quantite=o=>o.quantite||1;
 const milieu=o=>o.milieu||'inconnu';
 const numerique=n=>n.toLocaleString('fr-FR');
 const selection=k=>lignes.filter(({o})=>k==='tous'||milieu(o)===k);
 const total=k=>selection(k).reduce((n,{o})=>n+quantite(o),0);
 const dessin=o=>{
  if(/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(o.illustration||'')){
   return '<img alt="" src="'+escape(o.illustration)+'" draggable="false">';
  }
  return embleme(({volant:'tapis',marin:'voilier',terrestre:'roue-caravane'})[milieu(o)]||'rose-vents');
 };
 if(!lignes.length){
  contenu.innerHTML='<div class="rm-vide">'+embleme('tapis')+'<h3>La remise est vide</h3><p>Aucun véhicule équipé ou en réserve.</p>'+allerAuRegistre()+'</div>';
  return;
 }
 const lien=o=>/^https?:\/\/[^\s]+$/i.test(o.source||'')?'<a target="_blank" rel="noopener noreferrer" href="'+escape(o.source)+'">'+escape(o.recit||o.origine||'Voir l’obtention')+ico('lien')+'</a>':'';
 function article({o,rang,equipe},index){
  const n=o.placesVehicule||1;
  const bonus=(o.bonus||[]).some(Boolean);
  const titre=escape(o.nom)+(quantite(o)>1?' × '+numerique(quantite(o)):'');
  const valeurs=['Vitalité','Vitesse','Dégâts'].map((t,i)=>{
   const v=o.bonus?.[i]||0;
   return '<span>'+insignes.signe(i)+'<b>'+(v>0?'+':'')+numerique(v)+'</b><small>'+t+'</small></span>';
  }).join('');
  const adresse=lien(o);
  const stats=bonus?'<div class="rm-stats" aria-label="Bonus à bord">'+valeurs+'</div><p class="rm-indication">'+
    (equipe?'Bonus appliqués uniquement à bord':'Bonus à bord si ce véhicule est équipé')+'</p>':'';
  const chapitre=o.recit||o.origine;
  const description=[o.description,o.precision].filter(Boolean).map(s=>'<p class="rm-texte">'+escape(s)+'</p>').join('');
  const effets=(o.capacites||[]).map(c=>'<p class="rm-texte"><b>'+escape(c.nom)+'</b> '+escape(c.texte)+'</p>').join('');
  const provenance=adresse||(chapitre?'<span>'+escape(chapitre)+'</span>':'');
  const journal=o.acquisition?'<button type="button" data-aller="registre" data-carnet-cle="'+escape(o.acquisition)+'" aria-label="Historique de '+titre+'">'+embleme('registre')+'Historique</button>':'';
  const examiner=equipe?'<button type="button" data-aller="vahresh" data-fiche-type="vehicule" data-rang-piece="'+rang+'">'+ico('loupe')+'Examiner</button>':'';
  return '<details name="rm-lots" class="rm-lot"'+(!index?' open':'')+'>'+
   '<summary><span class="rm-sceau">'+dessin(o)+'</span><span class="rm-titre">'+
   '<small class="genre">'+(equipe?'Équipé':'En réserve')+'</small><strong>'+titre+'</strong>'+
   '<span>'+libelle[milieu(o)]+' · '+numerique(n)+' place'+(n>1?'s':'')+'</span></span><i aria-hidden="true"></i></summary>'+
   '<div class="rm-fiche">'+stats+(o.mot?'<blockquote>« '+escape(o.mot)+' »</blockquote>':'')+
   (o.nature?'<p class="rm-nature">'+escape(o.nature)+'</p>':'')+description+effets+
   (provenance?'<p class="rm-source">'+provenance+'</p>':'')+
   '<div class="rm-actions">'+journal+examiner+'</div></div></details>';
 }
 const options=milieux.filter(([k])=>total(k));
 contenu.innerHTML='<section class="rm-remise" aria-label="Liste des véhicules">'+
  (options.length>2?'<div role="group" aria-label="Filtrer par milieu" class="rm-choix">'+
    options.map(([k,t])=>'<button type="button" data-milieu="'+k+'" aria-pressed="'+(k==='tous')+'">'+t+' <span>'+numerique(total(k))+'</span></button>').join('')+'</div>':'')+
  '<div class="rm-flotte"></div></section>';
 const flotte=contenu.querySelector('.rm-flotte');
 function montrerLots(k){
  flotte.innerHTML=selection(k).map(article).join('');
  for(const el of contenu.querySelectorAll('[data-milieu]'))el.setAttribute('aria-pressed',String(el.dataset.milieu===k));
 }
 for(const el of contenu.querySelectorAll('[data-milieu]'))el.onclick=()=>montrerLots(el.dataset.milieu);
 montrerLots('tous');
}

const cartes=[
{id:'vahresh',label:'Équipement',repere:d.nom,titre:'Équipement',kicker:window.PROGRESSION.libelleNiveau,point:[1043,463],focus:[.65,.91,1.105],
trait:'M802 704Q800 670 813 642Q752 557 857 548L874 481L889 411L918 397L925 375Q957 366 979 391Q990 336 1037 298Q1097 241 1152 279Q1206 268 1212 357L1248 394Q1311 395 1323 455L1310 536Q1342 575 1306 615L1285 760L1281 860L1268 862L1245 783L1203 795L1186 915H1171L1152 807L1085 804L1114 881L1098 903L1030 898L1044 805L962 798L925 885L912 875L904 806L884 831L845 911L765 918L772 892L803 857Z',
afficher(){contenu.innerHTML='<div class="compact">'+montrer()+'</div>'+allerAuRegistre()}},
{id:'penderie',label:'Tenues',repere:'La penderie',titre:'Tenues',kicker:'La penderie',point:[1415,358],focus:[.93,.95,1.125],
trait:'M1320 585L1335 301Q1337 244 1370 230L1390 218L1411 236Q1426 223 1424 212Q1472 217 1480 249L1465 308Q1474 455 1484 552L1440 576L1396 565Z',
hit:'M1250 161L1493 102L1490 587L1332 594L1317 421L1250 391Z',
afficher:rangements.tenues},
{id:'armes',label:'Armes',repere:'Arsenal',titre:'Armes',kicker:'Le râtelier',point:[1554,340],focus:[.96,.96,1.13],
trait:'M1544 220Q1555 204 1561 224L1564 245L1589 257L1577 279L1583 310L1563 313L1563 490L1555 516L1548 490L1549 312L1531 308L1521 273L1546 272Z',
hit:'M1494 152L1596 160L1621 520L1494 553Z',
afficher:rangements.armes},
{id:'coffre',label:'Coffre',repere:'Le coffre',titre:'Coffre',kicker:'Stellaraë ✦ Inventaire',point:[1399,693],focus:[.91,.945,1.14],
trait:'M1322 599Q1384 583 1494 598L1581 603L1629 628L1554 859L1291 806L1308 623Z',
afficher:rangements.coffre},
{id:'registre',label:'Registre',repere:'Le registre',titre:'Provenances',kicker:'Registre des acquisitions',point:[341,728],focus:[.16,.85,1.23],droite:true,
trait:'M135 715L159 691Q200 689 239 673Q277 659 299 675H310Q331 655 368 659Q421 665 446 653L460 665L466 664L553 728L560 738L586 747V756L438 781Q460 798 463 812L465 880L453 862L441 886V818Q441 809 416 782L394 782L389 774L221 808Z',
hit:'M114 713L152 676L268 652L457 642L613 748L483 795L479 893L427 901L409 790L219 824Z',afficher:registre},
{id:'balance',label:'Fortune',repere:'La balance',titre:'Fortune',kicker:'Livre de comptes',point:[247,540],focus:[.13,.6,1.28],droite:true,
trait:'M142 616L178 524L177 512L171 511V503L238 509L243 494Q236 487 247 473Q259 487 253 495L258 510L317 518V525H313L312 536L343 613Q309 642 275 613L306 536V524L256 521L252 532V616Q260 624 253 630Q254 640 268 646Q247 655 226 647Q240 640 241 631Q233 625 240 616V530L236 520L185 513L184 525L219 616Q181 646 142 616Z',
hit:'M121 464L320 461L361 626L291 660L111 646Z',afficher:bourse},
{id:'animalerie',label:'Animalerie',repere:'L’animalerie',titre:'Animalerie',kicker:'Les partenaires',point:[1528,608],focus:[.986,.71,1.53],
trait:'M1339 627L1341 596L1355 573Q1345 554 1365 537L1378 493L1399 511L1423 502L1428 524L1442 551Q1474 529 1502 546L1545 555Q1579 555 1580 593L1587 639L1530 629L1467 631L1410 636Z',
hit:'M1332 644L1337 558L1356 529L1366 485L1382 474L1403 496L1434 489L1440 535L1485 524L1550 539L1588 560L1592 648Z',afficher:animalerie},
{id:'vehicules',label:'Véhicules',repere:'Véhicules',titre:'Véhicules',kicker:'La remise',point:[390,328],focus:[.235,.285,1.44],droite:true,
trait:'M338 259Q367 253 393 245L453 234 443 264 354 284Z',
hit:'M303 209H466V297L429 358H350L303 297Z',afficher:vehicules}
];
let active=null, origine=null, survol=null, visible=true, mouvement=!doux.matches;
let contexte=null,sons=false,marques=true,gestes=true,passage=null;
const ambiance=window.creerAmbiance($('lumieres'),$('reflets'));
const acoustique=window.creerAcoustique?.();
window.installerChambre?.();
$('honneurs').onclick=()=>{quitterSurvol();ton([392,493.88,587]);window.ouvrirDistinctions?.()};
document.addEventListener('distinctionschange',lumiere);
$('niveau').textContent=d.niveau??'?';
const titreNiveau=window.PROGRESSION.libelleNiveau+' · Voir le journal d’expérience';
$('niveau').parentElement.setAttribute('aria-label',titreNiveau);
$('niveau').parentElement.title=titreNiveau;
const largeur=1672, hauteur=941;
let bus=null,accord=null,dernierSon=-1,miseEnVeille=null;
const voix=new Set();
function eteindre(){
 if(!contexte)return;
 const t=contexte.currentTime;
 for(const {osc,volume} of voix){
  const g=volume.gain;
  if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);
  else{const avant=g.value;g.cancelScheduledValues(t);g.setValueAtTime(avant,t)}
  g.setTargetAtTime(0,t,.007);
  osc.stop(t+.046);
 }
 voix.clear();dernierSon=-1;
}
function ton(notes,fort=.035){
 if(!sons||!bus||contexte.state!=='running'||document.hidden)return;
 const t=contexte.currentTime;
 if(dernierSon>=0&&t-dernierSon<.06)return;
 if((dernierSon>=0&&t-dernierSon<.26)||voix.size>15)eteindre();
 dernierSon=t;
 notes.forEach((f,i)=>{
  const debut=t+i*.063;
  const duree=notes.length===1?.32:.57+.055*i;
  const niveau=fort*.80/(1+i*.24);
  for(const [rapport,part,fin] of [[1,1,duree],[2.003,.24,.21],[3.012,.075,.106]]){
   const osc=contexte.createOscillator(),volume=contexte.createGain();
   const v={osc,volume};voix.add(v);
   osc.frequency.setValueAtTime(f*rapport,debut);
   const env=volume.gain;
   env.setValueAtTime(0,debut);
   env.linearRampToValueAtTime(niveau*part,debut+.007);
   env.exponentialRampToValueAtTime(Math.max(.00002,.24*niveau*part),debut+fin*.27);
   env.exponentialRampToValueAtTime(.00001,debut+fin);
   env.linearRampToValueAtTime(0,debut+fin+.008);
   osc.connect(volume);volume.connect(bus);
   osc.onended=()=>{voix.delete(v);osc.disconnect();volume.disconnect()};
   osc.start(debut);osc.stop(debut+fin+.012);
  }
 });
}
function option(id,texte,icone,presse){
const b=$(id);b.setAttribute('aria-label',texte);b.innerHTML=ico(icone);
if(presse!==undefined)b.setAttribute('aria-pressed',String(presse));
}
function outils(){
acoustique?.suivre(contexte,bus,sons&&mouvement&&visible&&!document.hidden);
option('vue',marques?'Masquer les repères':'Afficher les repères',marques?'oeil':'nu',marques);
option('gestes',gestes?'Figer les personnages (V)':'Animer les personnages (V)',gestes?'empreinte':'sommeil',gestes);
$('gestes').disabled=!mouvement;
option('son',sons?'Couper les sons':'Activer les sons',sons?'on':'off',sons);
option('pause',mouvement?'Suspendre les animations':'Animer la chambre',mouvement?'pause':'play',!mouvement);
option('plein',document.fullscreenElement?'Quitter le plein écran':'Plein écran',document.fullscreenElement?'exit':'full');
for(const nom of ['son','pause','plein']){
const b=$('v-'+nom);
if(b){
b.innerHTML=$(nom).innerHTML;b.title=$(nom).getAttribute('aria-label');
b.setAttribute('aria-label',b.title);b.hidden=$(nom).hidden;
if(nom!=='plein')b.setAttribute('aria-pressed',$(nom).getAttribute('aria-pressed'));
}
}
}
$('gestes').onclick=()=>{gestes=!gestes;ambiance.gestes(gestes);outils();ton([330])};
$('vue').onclick=()=>{marques=!marques;app.classList.toggle('libre',!marques);outils();quitterSurvol();ton([392])};
$('son').onclick=async()=>{
 if(accord)return;
 clearTimeout(miseEnVeille);
 if(!sons){
  try{
   if(!contexte){
    contexte=new (window.AudioContext||window.webkitAudioContext)();
    bus=contexte.createGain();bus.connect(contexte.destination);
   }
   accord=contexte.resume();await accord;
   sons=true;ton([293.66,440,587.33],.026);
  }catch{sons=false;$('son').hidden=true}
  finally{accord=null}
 }else{
  sons=false;eteindre();
  miseEnVeille=setTimeout(()=>{if(!sons)contexte.suspend().catch(()=>{})},65);
 }
 outils();
};
$('plein').hidden=!document.fullscreenEnabled;
$('plein').onclick=async()=>{
try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
catch{$('plein').hidden=true;outils()}
};
document.addEventListener('fullscreenchange',outils);
const placerPlans=window.creerParallaxe($('ville'),$('plans'));
const bureau=cartes.filter(c=>c.id==='registre'||c.id==='balance');
const amplitude={villeX:8.4,villeY:4.7,bureauX:4.2,bureauY:2.4};
let x=0,y=0,cibleX=0,cibleY=0,image=0,dernier=0;
function placerDecor(){
if(!$('ville').naturalWidth)return;
const vx=x*amplitude.villeX,vy=y*amplitude.villeY;
const bx=-x*amplitude.bureauX,by=-y*amplitude.bureauY;
const tapis=$('tapis-fenetre');
tapis.style.setProperty('--tapis-x',vx*68/largeur+'cqw');
tapis.style.setProperty('--tapis-y',vy*68/largeur+'cqw');
placerPlans(vx,vy,bx,by);
window.recalerVeilleuse?.(bx,by);
ambiance.recaler(vx,vy,bx,by);
const decalage='translate('+bx+' '+by+')';
for(const c of bureau){
c.dessin.setAttribute('transform',decalage);
c.hitDom.setAttribute('transform',decalage);
}
for(const cible of [$('reperes'),$('bulle'),$('parures')]){
cible.style.setProperty('--bureau-x',bx*100/largeur+'cqw');
cible.style.setProperty('--bureau-y',by*100/largeur+'cqw');
}
}
queueMicrotask(placerDecor);
function profondeur(temps){
const dt=dernier?Math.min(58,temps-dernier):1000/60;
const pas=1-Math.exp(-dt/165);
dernier=temps;
x+=(cibleX-x)*pas;y+=(cibleY-y)*pas;
if(Math.abs(x-cibleX)+Math.abs(y-cibleY)<.0009){
x=cibleX;y=cibleY;image=dernier=0;
}else image=requestAnimationFrame(profondeur);
placerDecor();
}
function viser(a,b){
cibleX=a;cibleY=b;
if(!image&&(x!==a||y!==b))image=requestAnimationFrame(profondeur);
}
function recentrer(){
cancelAnimationFrame(image);
image=dernier=x=y=cibleX=cibleY=0;
placerDecor();
}
$('theatre').addEventListener('pointermove',ev=>{
if(app.classList.contains('mode')||active||!mouvement||!visible||document.hidden||mobile.matches||ev.pointerType!=='mouse')return;
const r=$('theatre').getBoundingClientRect();
const axe=(p,o,l)=>Math.max(-1,Math.min(1,2*(p-o)/l-1));
viser(-axe(ev.clientX,r.left,r.width),-axe(ev.clientY,r.top,r.height));
});
$('theatre').addEventListener('pointerleave',()=>viser(0,0));
$('theatre').addEventListener('pointercancel',()=>viser(0,0));
window.addEventListener('blur',()=>viser(0,0));
mobile.addEventListener?.('change',recentrer);
function lumiere(){
const vivant=mouvement&&visible&&!document.hidden;
const couvert=$('d-honneurs')?.open||$('r-carnet').open||$('g-livre').open;
salon.animer(vivant&&!couvert);
ambiance.activer(vivant&&!couvert&&!$('an-salon').open&&(active?.id!=='coffre'||mobile.matches));
}
function animer(){
const marche=mouvement&&visible&&!document.hidden;
app.classList.toggle('fixe',!marche);lumiere();
if(!marche){interrompre();recentrer()}
outils();
}
$('pause').onclick=()=>{mouvement=!mouvement;animer()};
doux.addEventListener?.('change',()=>{mouvement=!doux.matches;animer()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)eteindre();animer()});
const couverture=new MutationObserver(lumiere);
for(const id of ['r-carnet','g-livre'])couverture.observe($(id),{attributes:true,attributeFilter:['open']});
if('IntersectionObserver' in window)new IntersectionObserver(items=>{visible=items[0].isIntersecting;animer()}).observe(app);
function quitterSurvol(){
$('tapis-fenetre').classList.remove('appel');
app.classList.remove('lueur','ronron');
if(survol)for(const e of [survol.pointDom,survol.dessin,survol.bouton])e.classList.remove('actif');
survol=null;$('bulle').hidden=true;
}
function survoler(c){
if(app.classList.contains('mode')||active||survol===c)return;
quitterSurvol();survol=c;
if(c.id==='vehicules')$('tapis-fenetre').classList.add('appel');
if(c.id==='vahresh')app.classList.add('lueur');
if(c.id==='animalerie')app.classList.add('ronron');
for(const e of [c.pointDom,c.dessin,c.bouton])e.classList.add('actif');
const bulle=$('bulle'),r=app.getBoundingClientRect(),p=c.pointDom.getBoundingClientRect();
bulle.textContent=c.repere; bulle.hidden=false;
const suit=bureau.includes(c);
bulle.classList.toggle('suit-bureau',suit);
const dx=suit?x*amplitude.bureauX*r.width/largeur:0;
const dy=suit?y*amplitude.bureauY*r.width/largeur:0;
const l=bulle.offsetWidth/2+6;
bulle.style.left=Math.min(r.width-l,Math.max(l,p.x-r.x+p.width/2+dx))+'px';
const position=c.id==='vehicules'?$('tapis-volant').getBoundingClientRect().top-r.top-r.width*.018:c.id==='vahresh'?p.bottom-r.top+bulle.offsetHeight:c.id==='animalerie'?p.y+p.height/2-r.top-r.width*.069:p.top-r.top+dy;
bulle.style.top=position+'px';
}
function relier(c,b){
b.addEventListener('pointerenter',ev=>{if(ev.pointerType==='mouse')survoler(c)});
b.addEventListener('pointerleave',()=>{if(survol===c)quitterSurvol()});
if(b!==c.hitDom){
b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))survoler(c)});
b.addEventListener('blur',()=>{
if(survol===c&&![c.hitDom,c.pointDom,c.bouton].some(el=>el.matches(':hover')))quitterSurvol();
});
}
b.addEventListener('click',ev=>{
if(active===c){fermer(false);ton([293.66,196],.023)}
else ouvrir(c,b===c.hitDom?c.pointDom:b,ev.detail===0);
});
}
const echelleFauve=1.04, pivotX=1045, pivotY=916;
const decaleX=(1-echelleFauve)*pivotX,decaleY=(1-echelleFauve)*pivotY;
app.style.setProperty('--plan-vahresh',echelleFauve);
for(const [i,c] of cartes.entries()){
const bouton=c.bouton=document.createElement('button');
bouton.innerHTML='<span class="jeton">'+embleme(artParType[c.id])+'</span><span class="intitule">'+c.label+'</span>';
bouton.setAttribute('aria-keyshortcuts',String(i+1));bouton.dataset.carte=c.id;
bouton.type='button';bouton.setAttribute('aria-controls',i===0?'visions':'fiche');bouton.setAttribute('aria-expanded','false');
nav.append(bouton);
const path=(classe,d)=>{
const p=document.createElementNS('http://www.w3.org/2000/svg','path');
p.setAttribute('class',classe);p.setAttribute('d',d);$('traces').append(p);return p;
};
c.dessin=path('contour',c.trait);c.dessin.dataset.carte=c.id;
c.hitDom=path('cible',c.hit||c.trait);c.hitDom.dataset.carte=c.id;
if(c.id==='vahresh'){
const recalage='matrix('+[echelleFauve,0,0,echelleFauve,decaleX,decaleY].join(' ')+')';
for(const zone of [c.hitDom,c.dessin])zone.setAttribute('transform',recalage);
c.point=[echelleFauve*c.point[0]+decaleX,echelleFauve*c.point[1]+decaleY];
}
const b=c.pointDom=document.createElement('button');
b.type='button';b.className='point';b.setAttribute('aria-label',c.repere===c.label?c.label:c.repere+' · '+c.label);b.setAttribute('aria-controls',i===0?'visions':'fiche');
b.style.cssText='left:'+c.point[0]/largeur*100+'%;top:'+c.point[1]/hauteur*100+'%;--retard:-'+(i*.85)+'s';
b.dataset.carte=c.id;
b.innerHTML='<span class="balise" aria-hidden="true"><svg viewBox="0 0 40 40"><use href="#i-etoile"/></svg></span>';
if(c.id==='animalerie')b.setAttribute('aria-label','Animalerie · Ouvrir depuis le coussin du chat');
$('reperes').append(b);
if(bureau.includes(c))b.classList.add('suit-bureau');
for(const cible of [b,c.hitDom,bouton])relier(c,cible);
}
$('traces').append(cartes[0].hitDom);
function panneau(){
lumiere();
const essayage=active?.id==='penderie'||active?.id==='armes';
$('e-compteur').hidden=$('e-bilan').hidden=!essayage;
$('zones').inert=!!active;
$('entete').inert=!!active&&!mobile.matches;
if(active){
const [ox,oy,z]=active.focus;
const petit=app.clientWidth<=980&&!mobile.matches&&active.id!=='animalerie';
camera.style.setProperty('--ox',100*(petit&&!active.droite ? .47 : ox)+'%');
camera.style.setProperty('--oy',100*oy+'%');
camera.style.setProperty('--zoom',mobile.matches?1.105:petit&&!active.droite?1.08:z);
}
$('fermer').hidden=!active;
if(!active){
fiche.hidden=!mobile.matches;
if(mobile.matches&&fiche.dataset.carte!=='vahresh'){
lettrine(cartes[0].titre);$('surtitre').textContent=cartes[0].kicker;
fiche.dataset.carte='vahresh';cartes[0].afficher();contenu.scrollTop=0;
}
}
}
function interrompre(){
 if(passage){passage.cancel();passage=null}
}
function tourner(avant,c){
 if(!avant||avant===c||!mouvement||!visible||doux.matches||app.classList.contains('direct')||!fiche.animate)return;
 const bascule=!mobile.matches&&!!avant.droite!==!!c.droite;
 const plan=bascule?fiche:contenu;
 const deplacement=bascule?'translateX('+(c.droite?1:-1)*7+'%)':'translateY(.45em)';
 passage=plan.animate([{opacity:.34,transform:deplacement},{opacity:1,transform:'none'}],
 {duration:bascule?320:225,easing:'cubic-bezier(.18,.75,.22,1)'});
 passage.onfinish=ev=>{if(passage===ev.target)passage=null};
}
function ouvrir(c,depart,clavier=false,compagnon){
interrompre();
const avant=active;
if(c.id==='vahresh'){
if(active)fermer(false);
quitterSurvol();recentrer();insignes.ouvrir(depart,clavier,compagnon);
ton([196,294,392]);return;
}
quitterSurvol();viser(0,0);active=c;origine=depart;
app.classList.toggle('droite',!!c.droite);fiche.dataset.carte=c.id;
app.classList.add('ouvert');panneau();
$('marque').innerHTML=embleme(artParType[c.id]);
lettrine(c.titre);$('surtitre').textContent=c.kicker;
c.afficher();fiche.hidden=false;$('voile').hidden=false;contenu.scrollTop=0;
tourner(avant,c);
for(const v of cartes)v.bouton.setAttribute('aria-expanded',String(v===c));
if(clavier||!mobile.matches)$('titre').focus({preventScroll:true});
if(mobile.matches){
const rec=nav.getBoundingClientRect(), bas=fiche.getBoundingClientRect().bottom;
if(bas>innerHeight+2||rec.top<0){
const cible=['coffre','penderie','armes','balance','registre','vehicules'].includes(c.id)&&bas-rec.top>innerHeight+25?fiche:nav;
cible.scrollIntoView({block:'start',behavior:mouvement&&!app.classList.contains('direct')?'smooth':'instant'});
}
}
ton([[196,294,392],[220,330,440],[293.66,440,587.33],[164.81,246.94,329.63],[261.63,392,523.25],[329.63,493.88,659.26],[392,493.88,587.33]][cartes.indexOf(c)]||[392]);
}
function fermer(retour=true){
if(!active)return;
interrompre();
active.bouton.setAttribute('aria-expanded','false');
fiche.hidden=true;fiche.style.removeProperty('animation');$('voile').hidden=true;active=null;
app.classList.remove('ouvert','droite','direct');panneau();quitterSurvol();if(retour)ton([293.66,196],.023);
if(retour)origine?.focus({preventScroll:true});
if(retour&&mobile.matches&&scrollY>0)window.scrollTo({top:0,behavior:mouvement?'smooth':'instant'});
}
$('fermer').onclick=()=>fermer();$('voile').onclick=()=>fermer();
contenu.addEventListener('click',e=>{
const resume=e.target.closest('[data-compact]');
if(resume){
ouvrir(cartes[0],resume,true,{type:resume.dataset.compact,rang:Number(resume.dataset.rang)});
return;
}
const lien=e.target.closest('[data-aller]');if(!lien)return;
if(lien.dataset.carnetCle&&carnet.consulter(lien.dataset.carnetCle))return;
const destination=cartes.find(c=>c.id===lien.dataset.aller);
if(!destination)return;
if(lien.hasAttribute('data-fiche-type')&&active){
const precedent=active;
const retour=()=>{
ouvrir(precedent,precedent.bouton,false);
const bouton=contenu.querySelector('[data-fiche-type]');
if(bouton){bouton.focus({preventScroll:true});if(!mobile.matches)bouton.scrollIntoView({block:'nearest'})}
};
ouvrir(destination,destination.bouton,true,{type:lien.dataset.ficheType,rang:Number(lien.dataset.rangPiece),label:precedent.label,retour});
}else ouvrir(destination,destination.bouton,true,lien.hasAttribute('data-compagnon')?Number(lien.dataset.compagnon):undefined);
});
window.addEventListener('resize',()=>{panneau();if(survol){const c=survol;quitterSurvol();survoler(c)}});
document.addEventListener('keydown',e=>{
if($('d-honneurs')?.open||$('an-salon').open||$('r-carnet').open||$('g-livre').open||$('g-note').open||$('f-dialog').open||$('e-atelier').open||$('p-niveaux').open||app.classList.contains('mode')||e.defaultPrevented||e.isComposing)return;
if(active?.id==='vehicules'&&e.target.matches('[data-milieu]')&&['ArrowLeft','ArrowRight'].includes(e.key)&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
 const choix=[...contenu.querySelectorAll('[data-milieu]')],i=choix.indexOf(e.target);
 const suivant=choix[(i+(e.key==='ArrowRight'?1:-1)+choix.length)%choix.length];
 e.preventDefault();suivant.focus();suivant.click();return;
}
if(active&&rangements.clavier(active.id,e))return;
if(e.key==='Escape'&&active){e.preventDefault();fermer();return}
if(e.ctrlKey||e.altKey||e.metaKey||e.target.matches?.('input,textarea,select,[contenteditable]'))return;
if(!e.repeat&&!active&&e.key.toLowerCase()==='v'){e.preventDefault();$('gestes').click();return}
const chiffre=e.code?.match(/^Digit([1-8])$/)?.[1]||e.key;
const fleche=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
if(fleche&&(active||nav.contains(e.target))){
e.preventDefault();
const index=active?cartes.indexOf(active):cartes.findIndex(c=>c.bouton===e.target);
const v=cartes[(index+fleche+cartes.length)%cartes.length];
if(active)ouvrir(v,v.bouton,true);else v.bouton.focus();
}else if(!e.repeat&&/^[1-8]$/.test(chiffre)){
e.preventDefault();
const v=cartes[+chiffre-1];if(active===v)fermer();else ouvrir(v,v.bouton,true);
}
});
if(window.self!==window.top)document.documentElement.classList.add('integre');
panneau();animer();
const insignes=window.creerInsignes({app,ton,panneau,quitterSurvol,recentrer});
if(location.hash==='#ratelier')insignes.arsenal(cartes[0].pointDom);
if(location.hash==='#examiner')insignes.demonstration(cartes[0].pointDom);
if(location.hash==='#insignes')insignes.ouvrir(cartes[0].pointDom,false);
window.PROGRESSION.interface({signe:insignes.signe,ico,ton,escape});
if(location.hash==='#distinctions')$('honneurs').click();
if(location.hash==='#progression'){
$('niveau').parentElement.click();
}
const consulterFamilier=['#compagnons','#bestiaire','#astrolabe','#salon'].includes(location.hash)||(!location.hash&&document.body.hasAttribute('data-an-exemple'));
const consulterCarnet=location.hash==='#carnet'||(!location.hash&&document.body.hasAttribute('data-carnet-exemple'));
const grand=location.hash==='#grand-livre'||(!location.hash&&document.body.hasAttribute('data-exemple'));
const entree=consulterFamilier?6:consulterCarnet?4:grand||location.hash==='#atelier-fortune'?5:!location.hash?-1:['equipement','tenues','armes','coffre','registre','fortune','animalerie','vehicules'].indexOf(location.hash.slice(1));
if(entree===0)insignes.ouvrir(cartes[0].pointDom,false);
if(entree>0){
app.classList.add('direct');
ouvrir(cartes[entree],cartes[entree].bouton);
fiche.style.animation='none';
if(grand)$('g-ouvrir').click();
if(consulterCarnet)carnet.ouvrir();
if(consulterFamilier)salon.ouvrir();
requestAnimationFrame(()=>requestAnimationFrame(()=>app.classList.remove('direct')));
}
})();
});
