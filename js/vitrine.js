/* Vitrine Odenlabs : entrée de l'accueil, film des outils, repères de lecture, visionneuse. Aucune dépendance.
   Tout le contenu reste visible sans JavaScript ; chaque mouvement a sa version « mouvement réduit ». */
(function(){
'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const EXPO='cubic-bezier(.16,1,.3,1)';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const onScroll=fn=>{ let t=false; const run=()=>{ t=false; fn(); };
  addEventListener('scroll',()=>{ if(!t){ t=true; requestAnimationFrame(run); } },{passive:true});
  addEventListener('resize',()=>{ if(!t){ t=true; requestAnimationFrame(run); } });
  fn(); };

/* ---------- 1. Entrée de l'accueil : les lignes du titre montent de derrière leur masque ---------- */
function heroIntro(){
  const lines=$$('.hero-title .ln>span'), aside=$('.hero-aside'), film=$('.hero-film');
  if(reduce){
    [...lines,aside,film].forEach((el,i)=>el&&el.animate([{opacity:0},{opacity:1}],{duration:500,delay:i*60,easing:'ease-out',fill:'backwards'}));
    return;
  }
  lines.forEach((el,i)=>el.animate([{transform:'translateY(108%)'},{transform:'none'}],{duration:1100,delay:60+i*110,easing:EXPO,fill:'backwards'}));
  if(aside) aside.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:900,delay:520,easing:EXPO,fill:'backwards'});
  if(film) film.animate([{opacity:0,transform:'translateY(56px)'},{opacity:1,transform:'none'}],{duration:1200,delay:620,easing:EXPO,fill:'backwards'});
}

/* ---------- 2. Apparitions au défilement (fondu seul en mouvement réduit) ---------- */
function reveals(){
  const els=$$('.sheet, .sheets-break, .tile, .cv li, .training li, .contact-card')
    .filter(el=>el.getBoundingClientRect().top>innerHeight);   // seulement ce qui est sous la ligne de flottaison au chargement
  if(!els.length||!('IntersectionObserver' in window)) return;
  els.forEach(el=>{ el.setAttribute('data-reveal',''); el.style.opacity='0'; });
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting) return;
    io.unobserve(e.target);
    const el=e.target, sib=[...el.parentElement.children].filter(c=>c.hasAttribute('data-reveal'));
    const i=Math.max(0,sib.indexOf(el))%2;
    el.style.opacity='';
    el.animate(reduce?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY(32px)'},{opacity:1,transform:'none'}],
      {duration:reduce?300:950,delay:reduce?0:i*90,easing:EXPO,fill:'backwards'});
  }),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  els.forEach(el=>io.observe(el));
}

/* ---------- 3. Chiffres qui défilent quand ils deviennent visibles ---------- */
function counters(){
  if(reduce||!('IntersectionObserver' in window)) return;
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting) return;
    io.unobserve(e.target);
    const el=e.target, end=+el.dataset.count, t0=performance.now()+150, d=1400;
    el.textContent='0';
    const tick=now=>{
      const p=Math.min(1,Math.max(0,(now-t0)/d));
      el.textContent=String(Math.round(end*(1-Math.pow(1-p,4))));
      if(p<1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }),{threshold:.6});
  $$('[data-count]').forEach(el=>io.observe(el));
}

/* ---------- 4. Phrase manifeste : les mots passent du gris à l'encre au fil du défilement ---------- */
function manifesto(){
  const p=$('[data-words]');
  if(!p) return;
  const words=p.textContent.trim().split(/[ \n\t]+/);   // les espaces insécables restent dans le mot
  p.textContent='';
  const spans=words.map((w,i)=>{ const s=document.createElement('span'); s.className='w'; s.textContent=w; p.append(s); if(i<words.length-1) p.append(' '); return s; });
  if(reduce){ spans.forEach(s=>s.classList.add('on')); return; }
  onScroll(()=>{
    const r=p.getBoundingClientRect(), vh=innerHeight;
    const t=Math.min(1,Math.max(0,(vh*.85-r.top)/(r.height+vh*.35)));
    const n=Math.round(t*spans.length);
    spans.forEach((s,i)=>s.classList.toggle('on',i<n));
  });
}

/* ---------- 5. Bandes bleu profond : elles s'élargissent jusqu'aux bords en arrivant ---------- */
function bands(){
  const els=$$('.band');
  if(reduce||!els.length) return;
  onScroll(()=>{
    const vh=innerHeight;
    els.forEach(el=>{
      const top=el.getBoundingClientRect().top;
      const p=Math.min(1,Math.max(0,(vh-top)/(vh*.65)));
      el.style.setProperty('--p',p.toFixed(3));
    });
  });
}

/* ---------- 6. Repères : section active dans l'en-tête, fiche active dans l'index des outils ---------- */
function spy(){
  const nav=$$('.nav a'), secs=nav.map(a=>$(a.getAttribute('href')));
  const idx=$$('.index ol a'), sheets=idx.map(a=>$(a.getAttribute('href')));
  const index=$('.index'), ind=$('.index-ind'), wide=matchMedia('(min-width:1120px)');
  let curN=-2, curI=-2;
  const set=(list,k)=>list.forEach((a,j)=>{ if(j===k) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current'); });
  const last=(els,line)=>{ let k=-1; els.forEach((el,j)=>{ if(el&&el.getBoundingClientRect().top<line) k=j; }); return k; };
  const place=()=>{
    if(!ind) return;
    const a=idx[curI];
    if(!a||!wide.matches){ ind.style.opacity='0'; return; }
    ind.style.transform=`translateY(${a.offsetTop+a.offsetHeight/2-8}px)`;
    ind.style.opacity='1';
  };
  onScroll(()=>{
    const vh=innerHeight, end=innerHeight+scrollY>=document.documentElement.scrollHeight-4;
    const n=end?secs.length-1:last(secs,vh*.4);
    if(n!==curN){ curN=n; set(nav,n); }
    let i=last(sheets,vh*.45);
    const lastSheet=sheets[sheets.length-1];
    if(i<0&&sheets[0]&&sheets[0].getBoundingClientRect().top<vh) i=0;
    if(lastSheet&&lastSheet.getBoundingClientRect().bottom<vh*.2) i=-1;
    if(i!==curI){
      curI=i; set(idx,i); place();
      if(i>=0&&!wide.matches&&index){   // barre d'onglets du téléphone : garder l'outil actif en vue, sans faire défiler la page
        const a=idx[i];
        index.scrollTo({left:a.offsetLeft-index.clientWidth/2+a.offsetWidth/2,behavior:reduce?'auto':'smooth'});
      }
    }
  });
  wide.addEventListener('change',place);
  addEventListener('load',place);
}

/* ---------- 6b. En-tête : le bouton passe en clair quand il survole une surface bleu profond ---------- */
function headerTone(){
  const bar=$('.topbar'), cta=$('.topbar .btn'), darks=$$('.brand-panel');
  if(!bar||!cta||!darks.length) return;
  onScroll(()=>{
    const r=cta.getBoundingClientRect(), y=r.top+r.height/2;
    const on=darks.some(d=>{ const b=d.getBoundingClientRect(); return b.top<=y&&b.bottom>=y&&b.left<=r.right&&b.right>=r.left; });
    bar.classList.toggle('on-dark',on);
  });
}

/* ---------- 7. Tracé ECG : il se dessine en haut de l'écran au fil de la lecture ---------- */
function pulse(){
  const svg=$('.pulse svg');
  if(!svg) return;
  const base=$('.pulse-base',svg), tr=$('.pulse-trace',svg);
  let L=0, W=0;
  const draw=()=>{
    const max=document.documentElement.scrollHeight-innerHeight;
    const p=max>0?Math.min(1,Math.max(0,scrollY/max)):0;
    tr.style.strokeDashoffset=(L*(1-p)).toFixed(1);
  };
  const build=()=>{
    if(innerWidth===W) return;
    W=innerWidth;
    const beat=W<700?112:156, B=8;
    let d=`M0 ${B}`, x=0;
    while(x<W){
      d+=`H${(x+beat*.3).toFixed(1)}q${(beat*.04).toFixed(1)} -3 ${(beat*.08).toFixed(1)} 0H${(x+beat*.46).toFixed(1)}l3 2.5l4 -8.5l4 12l3 -6H${(x+beat*.66).toFixed(1)}q${(beat*.07).toFixed(1)} -4 ${(beat*.14).toFixed(1)} 0H${(x+beat).toFixed(1)}`;
      x+=beat;
    }
    svg.setAttribute('viewBox',`0 0 ${W} 16`);
    base.setAttribute('d',d); tr.setAttribute('d',d);
    L=tr.getTotalLength(); tr.style.strokeDasharray=`${L} ${L}`;
    draw();
  };
  build();
  addEventListener('resize',build);
  onScroll(draw);
}

/* ---------- 8. Visionneuse des captures (les liens ouvrent l'image si le script ne tourne pas) ---------- */
function lightbox(){
  const shots=$$('a.shot');
  if(!shots.length||typeof HTMLDialogElement!=='function') return;
  const dlg=document.createElement('dialog');
  dlg.className='lb'; dlg.setAttribute('aria-label','Capture agrandie');
  dlg.innerHTML='<button class="lb-close" type="button" aria-label="Fermer la capture"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><p class="lb-cap"></p><div class="lb-scroll" tabindex="0"><img alt=""></div>';
  document.body.append(dlg);
  const img=$('img',dlg), cap=$('.lb-cap',dlg), sc=$('.lb-scroll',dlg);
  let opener=null;
  shots.forEach(a=>a.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0) return;
    e.preventDefault();
    opener=a;
    const t=$('img',a);
    img.src=a.getAttribute('href'); img.alt=t.alt; cap.textContent=t.alt;
    dlg.classList.toggle('is-wide',(+t.getAttribute('width'))>(+t.getAttribute('height')));
    dlg.showModal();
    sc.scrollTo(0,0);
    if(!reduce){
      dlg.animate([{opacity:0},{opacity:1}],{duration:220,easing:'ease-out'});
      img.animate([{transform:'scale(.96)',opacity:.4},{transform:'none',opacity:1}],{duration:380,easing:EXPO});
    }
  }));
  $('.lb-close',dlg).addEventListener('click',()=>dlg.close());
  dlg.addEventListener('click',e=>{ if(e.target===dlg||e.target===sc) dlg.close(); });
  dlg.addEventListener('close',()=>{ img.removeAttribute('src'); if(opener) opener.focus({preventScroll:true}); });
}

/* ---------- 9. Logo final : l'anneau tourne et se pose, le point tombe, les lettres montent ---------- */
function logoReveal(){
  const svg=$('.foot .giant');
  if(!svg||reduce||!('IntersectionObserver' in window)) return;
  if(svg.getBoundingClientRect().top<innerHeight) return;
  const ring=$('.od-logo-ring',svg), dot=$('.od-logo-dot',svg), oden=$('.od-logo-oden',svg), labs=$('.od-logo-labs',svg);
  const parts=[ring,dot,oden,labs];
  parts.forEach(p=>{ p.style.transformBox='fill-box'; p.style.transformOrigin='50% 50%'; p.style.opacity='0'; });
  const io=new IntersectionObserver(es=>{
    if(!es[0].isIntersecting) return;
    io.disconnect();
    parts.forEach(p=>{ p.style.opacity=''; });
    ring.animate([{opacity:0,transform:'rotate(-150deg) scale(.72)'},{opacity:1,transform:'none'}],{duration:1300,easing:EXPO,fill:'backwards'});
    dot.animate([{opacity:0,transform:'translateY(-60%) scale(.5)'},{opacity:1,transform:'none'}],{duration:800,delay:420,easing:'cubic-bezier(.34,1.56,.64,1)',fill:'backwards'});
    oden.animate([{opacity:0,transform:'translateY(38%)'},{opacity:1,transform:'none'}],{duration:1100,delay:160,easing:EXPO,fill:'backwards'});
    labs.animate([{opacity:0,transform:'translateY(38%)'},{opacity:1,transform:'none'}],{duration:1100,delay:280,easing:EXPO,fill:'backwards'});
  },{threshold:.4});
  io.observe(svg);
}

/* ---------- 10. Film des outils (skill ui-story-motion, js/ui-story.js) ---------- */
const DEV='En développement';
const CHAPTERS=[
  {name:'NormoDose', tags:['En service','Web et Android','Posologie'], fiche:'#cr-01', url:'https://oden225.github.io/Pediadose/', urlLabel:'Ouvrir NormoDose',
   desc:"Aide au calcul de posologie : dose au poids chez l'enfant, adaptation aux situations particulières chez l'adulte. Utilisable hors connexion.",
   cta:'+ Nouveau calcul',
   screens:[
    {src:'img/normodose-calcul.webp', alt:"NormoDose : calcul de l'amoxicilline IV chez un enfant de 25 kg", hotspots:[
      {x:.30,y:.23,zoom:2.2,rx:12,ry:-14,label:'Enfant : dose au poids'},
      {x:.17,y:.33,zoom:2.5,rx:10,ry:12,label:'Poids saisi : 25 kg'},
      {x:.30,y:.90,zoom:2.4,rx:-8,ry:-10,label:'835 mg par injection'}]}],
   result:{title:'Calcul de dose', meta:'Amoxicilline IV, enfant de 25 kg', value:'835 mg par injection'}},
  {name:'VisiteMed', tags:['En service','Application web','Délégués'], fiche:'#cr-02', url:'https://oden225.github.io/visitmed/', urlLabel:'Ouvrir VisiteMed',
   desc:'Répertoire des produits présentés par les délégués médicaux, pour garder une trace claire et prescrire en toute indépendance.',
   cta:'+ Nouveau produit',
   screens:[
    {src:'img/visitemed-produit.webp', alt:'VisiteMed : saisie d’un nouveau produit', hotspots:[
      {x:.42,y:.15,zoom:2.3,rx:12,ry:-12,label:'Mode visite : plusieurs produits'},
      {x:.45,y:.67,zoom:2.3,rx:10,ry:12,label:'Classe thérapeutique'}]},
    {src:'img/visitemed-donnees.webp', alt:'VisiteMed : export et sauvegarde des données', hotspots:[
      {x:.5,y:.64,zoom:2.3,rx:-6,ry:10,label:'Journal des prescriptions'}]}],
   result:{title:'Fiche produit', meta:'DCI, classe, présentations, prix', value:'Produit enregistré'}},
  {name:'Échographie', title:"Comptes rendus d'échographie", tags:['En service en clinique','Imagerie'], fiche:'#cr-03',
   desc:'Le médecin saisit ses mesures, le compte rendu se met en page tout seul, prêt à imprimer. Les champs oubliés sont signalés.',
   cta:'+ Nouvel examen',
   screens:[
    {src:'img/echographie.webp', alt:"Saisie d'une échographie pelvienne avec le compte rendu généré à droite", hotspots:[
      {x:.10,y:.28,zoom:2.0,rx:10,ry:-12,label:"Cinq modèles d'examen"},
      {x:.78,y:.72,zoom:2.0,rx:8,ry:12,label:'Compte rendu mis en page'},
      {x:.40,y:.92,zoom:2.4,rx:-8,ry:10,label:'Enregistrer et imprimer'}]}],
   result:{title:'Compte rendu', meta:'Échographie pelvienne', value:'Prêt à imprimer'}},
  {name:'Laboratoire', title:'Résultats de laboratoire', tags:['En service en clinique','Biologie'], fiche:'#cr-04',
   desc:'Le biologiste coche les examens, la feuille de résultats se compose avec les valeurs de référence adaptées au patient.',
   cta:'+ Nouvelle feuille',
   screens:[
    {src:'img/laboratoire.webp', alt:'Laboratoire : examens à cocher et feuille de numération formule sanguine', hotspots:[
      {x:.10,y:.20,zoom:2.4,rx:10,ry:-12,label:'Examens à cocher'},
      {x:.75,y:.45,zoom:2.2,rx:8,ry:12,label:'Normes homme, femme, enfant'},
      {x:.47,y:.97,zoom:2.4,rx:-8,ry:-10,label:'Observation proposée'}]}],
   result:{title:'Feuille de résultats', meta:'Numération formule sanguine', value:'Prête à imprimer'}},
  {name:'Syndromik', tags:[DEV,'Raisonnement clinique'], devTag:DEV, fiche:'#cr-05',
   desc:'Des signes aux pathologies, hors connexion : le médecin coche les signes, les syndromes évoqués sont classés par recoupement.',
   cta:'Combiner des signes',
   screens:[
    {src:'img/syndromik-signes.webp', alt:'Syndromik : combinaison de cinq signes cochés', hotspots:[
      {x:.30,y:.33,zoom:2.2,rx:12,ry:-12,label:'Signes cochés'},
      {x:.50,y:.595,zoom:2.2,rx:8,ry:12,label:'Recherche par recoupement'}]},
    {src:'img/syndromik-syndrome.webp', alt:'Syndromik : fiche du syndrome méningé', hotspots:[
      {x:.35,y:.86,zoom:2.4,rx:-6,ry:10,label:'Pathologie probable'}]}],
   result:{title:'Recherche par recoupement', meta:'5 signes cochés', value:'Syndrome méningé : 4 signes sur 5'}},
  {name:'RDVmed', tags:[DEV,'Suivi des patients'], devTag:DEV, fiche:'#cr-06',
   desc:'Suivi des rendez-vous et relance des patients par WhatsApp, SMS ou appel. Captures avec des patients fictifs.',
   cta:'+ Nouveau suivi',
   screens:[
    {src:'img/rdvmed-aujourdhui.webp', alt:"RDVmed : écran Aujourd'hui avec un patient en retard (patients fictifs)", hotspots:[
      {x:.30,y:.395,zoom:2.4,rx:8,ry:12,label:'Retards en premier'},
      {x:.66,y:.573,zoom:2.5,rx:-8,ry:-10,label:'Relance WhatsApp, SMS, appel'}]},
    {src:'img/rdvmed-a-venir.webp', alt:'RDVmed : passages programmés (patients fictifs)', hotspots:[
      {x:.40,y:.168,zoom:2.3,rx:10,ry:-10,label:'Filtres par motif'}]}],
   result:{title:'Relance du patient', meta:'WhatsApp, SMS ou appel', value:'Patient relancé'}}
];
// typographie française : espace insécable avant les deux-points et entre un nombre et son unité
const fr=v=>typeof v==='string'?v.replace(/ ([:;?!])/g,'\u00a0$1').replace(/(\d) (mg|kg|min)\b/g,'$1\u00a0$2')
  :Array.isArray(v)?v.map(fr)
  :(v&&typeof v==='object')?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,(k==='src'||k==='url'||k==='fiche')?x:fr(x)])):v;

heroIntro();
reveals();
counters();
manifesto();
bands();
spy();
headerTone();
pulse();
lightbox();
logoReveal();
const root=document.getElementById('story');
if(root&&window.createUIStory) window.story=createUIStory(root,fr(CHAPTERS),{hold:1000,headingTag:'p',labels:{prev:'Outil précédent',next:'Outil suivant',pause:'Mettre en pause',play:'Lire le film',chapter:'Outil',fiche:'Voir la fiche',open:'Ouvrir'}});
})();
