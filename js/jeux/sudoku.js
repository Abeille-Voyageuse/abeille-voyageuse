/* Sudoku : grilles générées dans le navigateur (solution unique), chronomètre, indices, compteur par pseudo */
(function(){
  var sec=document.getElementById("sudoku");if(!sec)return;
  var $=function(i){return document.getElementById(i);},
      elG=$("sd-grille"),elTemps=$("sd-temps"),elNb=$("sd-nb"),elStatut=$("sd-statut"),btnNiv=$("sd-niveau-btn"),listeNiv=$("sd-niveau-liste"),labNiv=$("sd-niveau-label"),
      voile=$("sd-voile"),vTitre=$("sd-vtitre"),vTexte=$("sd-vtexte"),vBtn=$("sd-vbtn"),inP=$("sd-pseudo"),
      elN=$("sd-n"),elBarre=$("sd-barre"),elJauge=$("sd-jauge"),elPalier=$("sd-palier"),elQui=$("sd-qui"),elTop=$("sd-top"),elTopVide=$("sd-top-vide"),elTopTitre=$("sd-top-titre");
  var CIBLE={facile:42,moyen:34,difficile:29,expert:25},CP="abeille-pseudo",CC="abeille-sudoku-grilles",CN="abeille-sudoku-niveau";
  var SB="https://tsdilkupupyrmihbaqgm.supabase.co/rest/v1/scores_sudoku",SB_CLE="sb_publishable_orPfv1AkysgjGulNNSTREQ_Q1LFCo-4";
  var sol=null,grille=[],fixe=[],aide=[],cases=[],sel=-1,nInd=0,ecoule=0,debut=0,tourne=false,fini=false,
      distant=null,reqId=0,idFin=0,delai=0,niveau="moyen",tops=[],topOk=true,reqT=0,dernier=null;   /* distant : total en ligne du pseudo (null si indisponible) */

  /*GEN*/
  function melange(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
  function possible(g,i,v){
    var r=(i/9)|0,c=i%9,b=r-r%3,d=c-c%3,k;
    for(k=0;k<9;k++)if(g[r*9+k]===v||g[k*9+c]===v||g[(b+((k/3)|0))*9+d+k%3]===v)return false;
    return true;
  }
  function candidats(g,i){var c=[],v;for(v=1;v<10;v++)if(possible(g,i,v))c.push(v);return c;}
  function remplir(g){
    var b=-1,bc=null,i,c;
    for(i=0;i<81;i++){if(g[i])continue;c=candidats(g,i);if(!c.length)return false;if(!bc||c.length<bc.length){bc=c;b=i;}}
    if(b<0)return true;
    melange(bc);
    for(i=0;i<bc.length;i++){g[b]=bc[i];if(remplir(g))return true;}
    g[b]=0;return false;
  }
  function compter(g,lim){
    var b=-1,bc=null,i,c,n=0;
    for(i=0;i<81;i++){if(g[i])continue;c=candidats(g,i);if(!c.length)return 0;if(!bc||c.length<bc.length){bc=c;b=i;if(c.length===1)break;}}
    if(b<0)return 1;
    for(i=0;i<bc.length&&n<lim;i++){g[b]=bc[i];n+=compter(g,lim-n);}
    g[b]=0;return n;
  }
  function creer(cible){
    var g=[],i,v,ordre=[],reste=81;
    for(i=0;i<81;i++){g.push(0);ordre.push(i);}
    remplir(g);var s=g.slice();melange(ordre);
    for(i=0;i<81&&reste>cible;i++){v=g[ordre[i]];g[ordre[i]]=0;if(compter(g,2)===1)reste--;else g[ordre[i]]=v;}
    return {sol:s,grille:g};
  }
  /*FINGEN*/

  /* Pseudo partagé avec La Ruche, compteur de grilles par pseudo */
  function nettoyer(v){return String(v||"").replace(/\s+/g," ").trim().slice(0,16);}
  function pseudo(){return nettoyer(inP.value)||"Abeille";}
  function vide(){return !nettoyer(inP.value);}   /* pas de pseudo : le compteur affiche le total du site */
  function lirePseudo(){try{inP.value=nettoyer(localStorage.getItem(CP));}catch(e){}}
  function comptes(){try{var o=JSON.parse(localStorage.getItem(CC)||"{}");return o&&typeof o==="object"?o:{};}catch(e){return {};}}
  function nbGrilles(){return +comptes()[pseudo().toLowerCase()]||0;}
  function total(){var l=nbGrilles();return distant!==null?Math.max(distant,l):l;}   /* en ligne ou sur cet appareil : le plus grand des deux, pour ne jamais perdre la progression */
  function ajouter(){
    var o=comptes(),k=pseudo().toLowerCase();o[k]=(+o[k]||0)+1;
    try{localStorage.setItem(CC,JSON.stringify(o));}catch(e){}
    return o[k];
  }
  function jauge(){
    var n=total(),r=n%10,plein=n>0&&r===0;
    elN.textContent=n;elBarre.style.width=(plein?100:r*10)+"%";elJauge.setAttribute("aria-valuenow",plein?10:r);
    elPalier.textContent=plein?"Palier de "+n+" grilles atteint !":"Encore "+(10-r)+(10-r>1?" grilles":" grille")+" avant le palier de "+(n-r+10)+".";
    elQui.textContent=distant!==null?(vide()?"Total du site : toutes les grilles terminées, quel que soit le pseudo. Choisis un pseudo pour suivre le tien.":"Compteur de "+pseudo()+", enregistré en ligne sous ce pseudo.")
      :"Compteur de "+pseudo()+", gardé dans ce navigateur (connexion au serveur impossible pour le moment).";
  }
  function compteDistant(){
    var id=++reqId;
    return fetch(SB+"?select=id"+(vide()?"":"&pseudo=eq."+encodeURIComponent(pseudo().toLowerCase())),{method:"HEAD",headers:{apikey:SB_CLE,Prefer:"count=exact"}}).then(function(r){
      var m=/\/(\d+)$/.exec(r.headers.get("Content-Range")||"");
      if(!r.ok||!m)throw 0;
      if(id===reqId){distant=+m[1];jauge();}
    }).catch(function(){if(id===reqId){distant=null;jauge();}});
  }

  /* Chronomètre */
  function fmt(ms){var s=Math.floor(ms/1000),m=Math.floor(s/60),h=Math.floor(m/60);s%=60;m%=60;return (h?h+":"+(m<10?"0":""):"")+m+":"+(s<10?"0":"")+s;}
  function maj(){elTemps.textContent=fmt(ecoule+(tourne?performance.now()-debut:0));}
  function demarrer(){if(tourne||fini||!sol)return;tourne=true;debut=performance.now();}
  function arreter(){if(!tourne)return;ecoule+=performance.now()-debut;tourne=false;}
  setInterval(function(){if(tourne)maj();},250);
  function actif(){return location.hash==="#sudoku";}

  /* Grille */
  var i,b;
  for(i=0;i<81;i++){
    b=document.createElement("button");b.type="button";b.dataset.i=i;
    b.className="sd-c"+(i%9%3===2&&i%9<8?" c3":"")+(((i/9)|0)%3===2&&i<72?" l3":"");
    elG.appendChild(b);cases.push(b);
  }
  var pave=$("sd-pave");
  for(i=1;i<=10;i++){
    b=document.createElement("button");b.type="button";b.className="sd-btn";b.dataset.n=i%10;
    b.textContent=i<10?i:"✕";if(i===10)b.setAttribute("aria-label","Effacer la case");pave.appendChild(b);
  }
  function bloque(i){return fixe[i]||aide[i];}
  function rendre(){
    for(var i=0;i<81;i++){
      var c=cases[i],v=grille[i];
      var saisi=!!v&&!bloque(i),bon=saisi&&v===sol[i];
      c.classList.toggle("ok",bon);c.classList.toggle("faux",saisi&&!bon);
      c.textContent=v||"";c.classList.toggle("f",!!fixe[i]);c.classList.toggle("ind",!!aide[i]);c.classList.toggle("sel",i===sel);
      c.setAttribute("aria-label","Ligne "+((i/9|0)+1)+", colonne "+(i%9+1)+", "+(v||"vide")+(fixe[i]?", donnée":aide[i]?", indice":bon?", correct":saisi?", faux":""));
    }
    elNb.textContent=nInd;
  }
  /* Surbrillance d’une seconde quand une ligne ou un carré vient d’être complété sans erreur */
  var eclats=[];
  function zones(i){
    var r=(i/9)|0,c=i%9,l=[],q=[],k;
    for(k=0;k<9;k++){l.push(r*9+k);q.push((r-r%3+((k/3)|0))*9+c-c%3+k%3);}
    return [l,q];
  }
  function juste(z){return z.every(function(k){return grille[k]===sol[k];});}
  function eteindre(k){clearTimeout(eclats[k]);cases[k].classList.remove("eclat");}
  function eclairer(z){z.forEach(function(k){
    eteindre(k);void cases[k].offsetWidth;cases[k].classList.add("eclat");
    eclats[k]=setTimeout(function(){eteindre(k);},1000);
  });}
  /* Écrit v dans la case i puis fait briller les zones que ce coup vient de compléter */
  function ecrire(i,v){
    var z=zones(i),avant=z.map(juste);
    grille[i]=v;rendre();
    z.forEach(function(x,n){if(!avant[n]&&juste(x))eclairer(x);});
  }
  function nouvelle(){
    var r=creer(CIBLE[niveau]||34),i;
    sol=r.sol;grille=r.grille;fixe=[];aide=[];
    for(i=0;i<81;i++){fixe.push(grille[i]?1:0);aide.push(0);}
    nInd=0;ecoule=0;tourne=false;fini=false;dernier=null;sel=-1;voile.hidden=true;elStatut.textContent="";
    for(i=0;i<81;i++)eteindre(i);
    rendre();maj();if(actif())demarrer();
  }
  function choisir(i){sel=i;rendre();demarrer();}
  function verifier(){
    var i,plein=true;
    for(i=0;i<81;i++){if(!grille[i])plein=false;}
    if(!plein){elStatut.textContent="";return;}
    for(i=0;i<81;i++)if(grille[i]!==sol[i]){elStatut.textContent="La grille est pleine, mais elle contient des erreurs.";return;}
    gagner();
  }
  function poser(v){
    if(sel<0||fini||bloque(sel))return;
    ecrire(sel,v);demarrer();verifier();
  }
  function indice(){
    if(fini)return;
    var i=sel,t=[],k;
    if(i<0||fixe[i]||aide[i]||grille[i]===sol[i]){
      for(k=0;k<81;k++)if(!fixe[k]&&!aide[k]&&grille[k]!==sol[k])t.push(k);
      if(!t.length)return;i=t[Math.floor(Math.random()*t.length)];
    }
    aide[i]=1;nInd++;sel=i;ecrire(i,sol[i]);demarrer();
    elStatut.textContent="Indice : ligne "+((i/9|0)+1)+", colonne "+(i%9+1)+".";
    verifier();
  }
  /* Classement : 10 meilleurs temps (moins de 10 indices), pour le niveau choisi */
  function joli(p){return p.charAt(0).toUpperCase()+p.slice(1);}
  function afficherTemps(){
    elTopTitre.textContent="Meilleurs temps · "+NOMS[niveau];
    elTop.textContent="";
    tops.forEach(function(x,i){
      var li=document.createElement("li"),r=document.createElement("span"),n=document.createElement("span"),pt=document.createElement("span");
      r.className="sn-rang";r.textContent=(i+1)+".";
      n.className="sn-nom";n.appendChild(document.createTextNode(joli(x.p)));
      if(x.t>0){var sm=document.createElement("small");sm.textContent=new Date(x.t).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"});n.appendChild(sm);}
      pt.className="sn-pts";pt.appendChild(document.createTextNode(fmt(x.s*1000)));
      var ni=document.createElement("small");ni.textContent=x.n?x.n+(x.n>1?" indices":" indice"):"sans indice";pt.appendChild(ni);
      if(dernier!==null&&x.k===dernier)li.className="moi";
      li.appendChild(r);li.appendChild(n);li.appendChild(pt);elTop.appendChild(li);
    });
    elTopVide.hidden=tops.length>0&&topOk;
    elTopVide.textContent=topOk?"Aucun temps pour ce niveau. Sois la première !":"Classement indisponible pour le moment.";
  }
  function chargerTemps(){
    var id=++reqT;
    return fetch(SB+"?select=id,pseudo,temps,indices,created_at&difficulte=eq."+niveau+"&indices=lt.10&order=temps.asc,created_at.asc&limit=10",{headers:{apikey:SB_CLE}})
      .then(function(r){if(!r.ok)throw 0;return r.json();})
      .then(function(a){
        if(id!==reqT)return;
        tops=a.map(function(x){return {p:String(x.pseudo),s:x.temps,n:+x.indices||0,t:Date.parse(x.created_at)||0,k:x.id};});
        topOk=true;afficherTemps();
      },function(){if(id===reqT){tops=[];topOk=false;afficherTemps();}});
  }
  function rangDe(id){for(var i=0;i<tops.length;i++)if(tops[i].k===id)return i+1;return 0;}
  function texteFin(n){
    return pseudo()+", tu as fini en "+fmt(ecoule)+(nInd?" avec "+nInd+(nInd>1?" indices":" indice"):" sans indice")+". C’est ta grille n°"+n+".";
  }
  function gagner(){
    arreter();maj();fini=true;dernier=null;
    var local=ajouter(),mon=++idFin,sans=nInd<10,corps=JSON.stringify({
      pseudo:pseudo().toLowerCase(),difficulte:niveau,
      temps:Math.max(15,Math.min(86400,Math.round(ecoule/1000))),indices:nInd});
    if(distant!==null)distant++;
    jauge();
    vTitre.textContent="Grille terminée !";if(window.abeilleReussite)abeilleReussite();
    if(window.abeilleSucces)abeilleSucces("sudoku",{niveau:niveau,ind:nInd});
    vTexte.textContent=texteFin(total());
    elStatut.textContent="";
    setTimeout(function(){if(!fini||mon!==idFin)return;voile.hidden=false;if(actif())vBtn.focus({preventScroll:true});},1000);
    fetch(SB+"?select=id",{method:"POST",headers:{apikey:SB_CLE,"Content-Type":"application/json",Prefer:"return=representation"},body:corps})
      .then(function(r){if(!r.ok)throw 0;return r.json();})
      .then(function(a){dernier=a&&a[0]?a[0].id:null;return Promise.all([compteDistant(),sans?chargerTemps():0]);},function(){distant=null;jauge();})
      .then(function(){
        if(!fini||mon!==idFin)return;
        vTexte.textContent=texteFin(total());
        var rang=sans?rangDe(dernier):0;
        if(rang)vTexte.textContent+=" Tu es n°"+rang+" du classement des temps.";
      });
  }

  /* Entrées */
  elG.addEventListener("click",function(e){var c=e.target.closest(".sd-c");if(c)choisir(+c.dataset.i);});
  pave.addEventListener("click",function(e){var c=e.target.closest("button");if(c)poser(+c.dataset.n);});
  $("sd-indice").addEventListener("click",indice);
  $("sd-nouv").addEventListener("click",nouvelle);
  vBtn.addEventListener("click",nouvelle);
  /* Menu déroulant du niveau (même style que le menu mobile du site) */
  var NOMS={facile:"Facile",moyen:"Moyen",difficile:"Difficile",expert:"Expert"},options=[].slice.call(listeNiv.children);
  function menu(ouvert){listeNiv.hidden=!ouvert;btnNiv.setAttribute("aria-expanded",ouvert?"true":"false");}
  function setNiveau(v){
    niveau=v;labNiv.textContent=NOMS[v];btnNiv.setAttribute("aria-label","Niveau : "+NOMS[v]);
    options.forEach(function(li){li.setAttribute("aria-selected",li.dataset.v===v?"true":"false");});
  }
  function ouvrirMenu(){menu(true);var c=listeNiv.querySelector('[aria-selected="true"]');if(c)c.focus();}
  function choisirNiveau(li){
    menu(false);btnNiv.focus();
    if(li.dataset.v!==niveau){setNiveau(li.dataset.v);try{localStorage.setItem(CN,niveau);}catch(e){}nouvelle();chargerTemps();}
  }
  btnNiv.addEventListener("click",function(){if(listeNiv.hidden)ouvrirMenu();else menu(false);});
  btnNiv.addEventListener("keydown",function(e){if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();ouvrirMenu();}});
  listeNiv.addEventListener("click",function(e){var li=e.target.closest("li");if(li)choisirNiveau(li);});
  listeNiv.addEventListener("keydown",function(e){
    var li=e.target.closest("li"),k=options.indexOf(li),n=options.length;
    if(!li)return;
    if(e.key==="ArrowDown"){e.preventDefault();options[(k+1)%n].focus();}
    else if(e.key==="ArrowUp"){e.preventDefault();options[(k+n-1)%n].focus();}
    else if(e.key==="Home"){e.preventDefault();options[0].focus();}
    else if(e.key==="End"){e.preventDefault();options[n-1].focus();}
    else if(e.key==="Enter"||e.key===" "){e.preventDefault();choisirNiveau(li);}
    else if(e.key==="Escape"){e.preventDefault();menu(false);btnNiv.focus();}
    else if(e.key==="Tab")menu(false);
  });
  document.addEventListener("click",function(e){if(!e.target.closest(".sd-menu"))menu(false);});
  document.addEventListener("keydown",function(e){
    if(!actif()||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.target&&e.target.closest&&e.target.closest("input,.sd-menu"))return;
    var k=e.key,d;
    if(k.length===1&&k>="1"&&k<="9"){e.preventDefault();poser(+k);}
    else if(k==="0"||k==="Backspace"||k==="Delete"){e.preventDefault();poser(0);}
    else if((d={ArrowUp:-9,ArrowDown:9,ArrowLeft:-1,ArrowRight:1}[k])){
      e.preventDefault();
      if(sel<0){choisir(0);cases[0].focus();return;}
      if((k==="ArrowLeft"&&sel%9===0)||(k==="ArrowRight"&&sel%9===8)||sel+d<0||sel+d>80)return;
      choisir(sel+d);cases[sel].focus();
    }
  });
  inP.addEventListener("input",function(){
    try{localStorage.setItem(CP,nettoyer(inP.value));}catch(e){}
    distant=null;jauge();clearTimeout(delai);delai=setTimeout(compteDistant,600);
  });
  inP.addEventListener("change",function(){
    inP.value=nettoyer(inP.value);try{localStorage.setItem(CP,inP.value);}catch(e){}
    clearTimeout(delai);jauge();compteDistant();
  });
  inP.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();inP.blur();}});
  inP.addEventListener("focus",arreter);
  inP.addEventListener("blur",function(){if(actif())demarrer();});

  /* Cycle de vie : le chronomètre ne tourne que page visible, la grille en cours est conservée tant qu’on reste sur le site */
  function entrer(){lirePseudo();jauge();compteDistant();chargerTemps();if(!sol)nouvelle();else demarrer();}
  window.addEventListener("hashchange",function(){menu(false);if(actif())entrer();else arreter();});
  document.addEventListener("visibilitychange",function(){if(document.hidden)arreter();else if(actif()&&document.activeElement!==inP)demarrer();});
  try{var nv=localStorage.getItem(CN);if(CIBLE[nv])setNiveau(nv);}catch(e){}
  lirePseudo();jauge();if(actif())entrer();
})();
