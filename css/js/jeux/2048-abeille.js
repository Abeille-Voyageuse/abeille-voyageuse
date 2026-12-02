/* 2048 Abeille : fusionne les tuiles de la ruche, de l’Œuf jusqu’à la Reine des abeilles.
   La partie en cours et le record sont gardés sur l’appareil ; le classement est partagé (table Supabase « scores_2048 »), avec copie locale en secours. */
(function(){
  var sec=document.getElementById("abeille-2048");if(!sec)return;
  var $=function(i){return document.getElementById(i);};
  var CLE_ETAT="abeille-2048-etat",CLE_BEST="abeille-2048-record",CLE_SC="abeille-2048-scores",CLE_PSEUDO="abeille-pseudo",
      SB="https://tsdilkupupyrmihbaqgm.supabase.co/rest/v1/scores_2048",SB_CLE="sb_publishable_orPfv1AkysgjGulNNSTREQ_Q1LFCo-4",
      MAX=10,PAR_DEFAUT="Abeille",ANNUL0=3,
      reduit=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NOMS={2:"Œuf",4:"Larve",8:"Nymphe",16:"Nourrice",32:"Cirière",64:"Gardienne",128:"Butineuse",256:"Éclaireuse",512:"Princesse",1024:"Reine mère",2048:"Reine des abeilles",4096:"Ruche entière",8192:"Essaim"};
  function nom(v){return NOMS[v]||"Légende";}

  /* ---------- Règles du jeu (fonction pure : testable à part) ----------
     g : grille 4×4 de tuiles {v,r,c} ou null. dir : 0 haut, 1 droite, 2 bas, 3 gauche.
     Les tuiles glissent et fusionnent (une seule fusion par tuile et par coup). */
  function glisser(g,dir){
    var dr=[-1,0,1,0][dir],dc=[0,1,0,-1][dir],R=[0,1,2,3],C=[0,1,2,3],bouge=false,gain=0,abs=[],fus=[];
    if(dr===1)R.reverse();
    if(dc===1)C.reverse();
    g.forEach(function(l){l.forEach(function(t){if(t)t.f=false;});});
    R.forEach(function(r){C.forEach(function(c){
      var t=g[r][c];if(!t)return;
      var nr=r,nc=c,cible=null,pr,pc,o;
      for(;;){
        pr=nr+dr;pc=nc+dc;
        if(pr<0||pr>3||pc<0||pc>3)break;
        o=g[pr][pc];
        if(!o){nr=pr;nc=pc;continue;}
        if(o.v===t.v&&!o.f)cible=o;
        break;
      }
      if(cible){g[r][c]=null;t.r=cible.r;t.c=cible.c;cible.v*=2;cible.f=true;gain+=cible.v;abs.push(t);fus.push(cible);bouge=true;}
      else if(nr!==r||nc!==c){g[r][c]=null;g[nr][nc]=t;t.r=nr;t.c=nc;bouge=true;}
    });});
    return {bouge:bouge,gain:gain,abs:abs,fus:fus};
  }
  function coupPossible(g){
    var r,c,t;
    for(r=0;r<4;r++)for(c=0;c<4;c++){
      t=g[r][c];
      if(!t)return true;
      if(c<3&&g[r][c+1]&&g[r][c+1].v===t.v)return true;
      if(r<3&&g[r+1][c]&&g[r+1][c].v===t.v)return true;
    }
    return false;
  }
  if(typeof module!=="undefined"&&module.exports)module.exports={glisser:glisser,coupPossible:coupPossible};
  if(!$("a48-plateau"))return;

  /* ---------- État ---------- */
  var plateau=$("a48-plateau"),fond=$("a48-fond"),tuilesEl=$("a48-tuiles"),voile=$("a48-voile"),
      vTitre=$("a48-vtitre"),vTexte=$("a48-vtexte"),vBtn=$("a48-vbtn"),vCont=$("a48-vcont"),
      elScore=$("a48-score"),elBest=$("a48-best"),elMax=$("a48-max"),elStatut=$("a48-statut"),
      btnNouv=$("a48-nouv"),btnAnn=$("a48-annuler"),inPseudo=$("a48-pseudo"),
      elListe=$("a48-liste"),elVide=$("a48-vide"),elNote=$("a48-note");
  var g,score=0,best=0,etat="jeu",aGagne=false,annul=ANNUL0,prec=null,maxV=2,soumis=0,uid=0,confirmer=0,
      scores=[],liste=[],dernier=null,enLigne=true;
  function actif(){return location.hash==="#abeille-2048";}
  function vide(){return [[null,null,null,null],[null,null,null,null],[null,null,null,null],[null,null,null,null]];}
  function dire(t){elStatut.textContent=t||"";}
  try{best=parseInt(localStorage.getItem(CLE_BEST),10)||0;}catch(e){}

  /* ---------- Tuiles à l’écran ---------- */
  function classe(v){return "a48-t a48-v"+(v>2048?"x":v);}
  function habiller(t){
    var e=t.el;e.className=classe(t.v);
    e.setAttribute("data-d",String(String(t.v).length));
    e.innerHTML="<b>"+t.v+"</b><small>"+nom(t.v)+"</small>";
  }
  function placer(t){t.el.style.setProperty("--r",t.r);t.el.style.setProperty("--c",t.c);}
  function pop(t){if(reduit)return;t.el.classList.remove("pop");void t.el.offsetWidth;t.el.classList.add("pop");}
  function ajouterTuile(r,c,v,nouveau){
    var t={id:++uid,v:v,r:r,c:c,f:false,el:document.createElement("div")};
    habiller(t);placer(t);
    if(nouveau&&!reduit)t.el.classList.add("nv");
    tuilesEl.appendChild(t.el);g[r][c]=t;
    return t;
  }
  function apparaitre(){
    var libres=[],r,c;
    for(r=0;r<4;r++)for(c=0;c<4;c++)if(!g[r][c])libres.push([r,c]);
    if(!libres.length)return;
    var p=libres[Math.floor(Math.random()*libres.length)];
    ajouterTuile(p[0],p[1],Math.random()<.9?2:4,true);
  }
  function plusGrosse(){
    var m=2;g.forEach(function(l){l.forEach(function(t){if(t&&t.v>m)m=t.v;});});return m;
  }
  function maj(){
    elScore.textContent=score;elBest.textContent=best;elMax.textContent=nom(maxV);
    btnAnn.textContent="Annuler ("+annul+")";btnAnn.disabled=!prec||annul<=0||etat==="fin";
  }

  /* ---------- Sauvegarde de la partie ---------- */
  function mat(){return g.map(function(l){return l.map(function(t){return t?t.v:0;});});}
  function sauverEtat(){
    try{localStorage.setItem(CLE_ETAT,JSON.stringify({m:mat(),s:score,g:aGagne,a:annul,e:etat,x:soumis}));}catch(e){}
  }
  function restaurer(m,s){
    tuilesEl.textContent="";g=vide();score=s;
    m.forEach(function(l,r){l.forEach(function(v,c){if(v)ajouterTuile(r,c,v,false);});});
    maxV=plusGrosse();
  }
  function lireEtat(){
    try{
      var o=JSON.parse(localStorage.getItem(CLE_ETAT)||"null");
      if(!o||!Array.isArray(o.m)||o.m.length!==4)return false;
      for(var r=0;r<4;r++){if(!Array.isArray(o.m[r])||o.m[r].length!==4)return false;for(var c=0;c<4;c++){var v=o.m[r][c];if(!(v===0||(v>=2&&(v&(v-1))===0&&v<=1048576)))return false;}}
      if(!(o.s>=0))return false;
      restaurer(o.m,o.s);aGagne=!!o.g;annul=Math.max(0,Math.min(ANNUL0,o.a|0));soumis=o.x|0;prec=null;
      etat=o.e==="fin"?"fin":"jeu";
      return true;
    }catch(e){return false;}
  }

  /* ---------- Voile (fin de partie, victoire) ---------- */
  function montrer(titre,texte,continuer){
    vTitre.textContent=titre;vTexte.textContent=texte;vCont.hidden=!continuer;voile.hidden=false;
    (continuer?vCont:vBtn).focus({preventScroll:true});
  }
  function cacher(){voile.hidden=true;}
  function finDePartie(){
    etat="fin";maj();sauverEtat();
    var nv=score>0&&score>=best;
    soumettre();
    if(window.abeilleSucces)abeilleSucces("2048",{tuile:maxV,score:score});
    montrer("Plus de place dans la ruche !","Score : "+score+". Plus grosse tuile : "+nom(maxV)+"."+(nv?" Nouveau record !":""),false);
    if(nv&&window.abeilleReussite)abeilleReussite();
  }
  function victoire(){
    aGagne=true;maj();sauverEtat();soumettre();
    if(window.abeilleSucces)abeilleSucces("2048",{tuile:maxV,score:score});
    if(window.abeilleReussite)abeilleReussite();
    montrer("Reine des abeilles !","Tu as atteint 2048 avec "+score+" points. Tu peux continuer pour battre ton record.",true);
  }

  /* ---------- Un coup ---------- */
  function bouger(dir){
    if(etat!=="jeu"||!voile.hidden)return;
    var avant={m:mat(),s:score},r=glisser(g,dir);
    if(!r.bouge)return;
    prec=avant;score+=r.gain;
    r.fus.forEach(function(t){habiller(t);pop(t);});
    r.abs.forEach(function(t){
      t.el.classList.add("abs");
      setTimeout(function(){if(t.el&&t.el.parentNode)t.el.parentNode.removeChild(t.el);},reduit?0:160);
    });
    g.forEach(function(l){l.forEach(function(t){if(t)placer(t);});});
    apparaitre();
    if(score>best){best=score;try{localStorage.setItem(CLE_BEST,String(best));}catch(e){}}
    var m=plusGrosse();
    if(m>maxV){
      maxV=m;dire("Nouvelle tuile : "+nom(m)+" ("+m+").");
      if(window.abeilleSucces)abeilleSucces("2048-tuile",{tuile:m});
    }
    maj();sauverEtat();
    if(m>=2048&&!aGagne)victoire();
    else if(!coupPossible(g))finDePartie();
  }
  function annuler(){
    if(!prec||annul<=0||etat==="fin"||!voile.hidden)return;
    restaurer(prec.m,prec.s);prec=null;annul--;dire("Coup annulé.");maj();sauverEtat();
  }
  function nouvelle(){
    clearTimeout(confirmer);confirmer=0;btnNouv.textContent="Nouvelle partie";
    tuilesEl.textContent="";g=vide();score=0;etat="jeu";aGagne=false;annul=ANNUL0;prec=null;soumis=0;maxV=2;
    apparaitre();apparaitre();maxV=plusGrosse();
    cacher();dire("");maj();sauverEtat();
  }

  /* ---------- Pseudo et classement partagé ---------- */
  function nettoyer(v){return String(v||"").replace(/\s+/g," ").trim().slice(0,16);}
  function pseudo(){return nettoyer(inPseudo.value)||PAR_DEFAUT;}
  try{inPseudo.value=nettoyer(localStorage.getItem(CLE_PSEUDO));}catch(e){}
  function sauverPseudo(){try{localStorage.setItem(CLE_PSEUDO,nettoyer(inPseudo.value));}catch(e){}}
  try{
    var brut=JSON.parse(localStorage.getItem(CLE_SC)||"[]");
    if(Array.isArray(brut))scores=brut.filter(function(x){return x&&typeof x.p==="string"&&x.s>0&&x.t>0;}).map(function(x){x.k=x.t;return x;}).slice(0,MAX);
  }catch(e){}
  function requete(suite,corps){
    var h={apikey:SB_CLE};
    if(corps){h["Content-Type"]="application/json";h.Prefer="return=representation";}
    return fetch(SB+suite,{method:corps?"POST":"GET",headers:h,body:corps}).then(function(r){
      if(!r.ok)throw new Error("HTTP "+r.status);return r.json();
    });
  }
  function afficher(){
    elListe.textContent="";
    liste.forEach(function(x,i){
      var li=document.createElement("li"),r=document.createElement("span"),n=document.createElement("span"),pt=document.createElement("span");
      r.className="sn-rang";r.textContent=(i+1)+".";
      n.className="sn-nom";n.appendChild(document.createTextNode(x.p));
      if(x.t>0){var sm=document.createElement("small");sm.textContent=new Date(x.t).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"});n.appendChild(sm);}
      pt.className="sn-pts";pt.appendChild(document.createTextNode(x.s));
      if(x.m){var sp=document.createElement("small");sp.textContent=nom(x.m);pt.appendChild(sp);}
      if(dernier!==null&&x.k===dernier)li.className="moi";
      li.appendChild(r);li.appendChild(n);li.appendChild(pt);elListe.appendChild(li);
    });
    elVide.hidden=liste.length>0;
    elNote.textContent=enLigne?"Classement partagé entre tous les visiteurs. Les pseudos et les scores sont publics."
      :"Classement en ligne indisponible pour le moment : ces scores sont gardés sur cet appareil.";
  }
  function charger(){
    return requete("?select=id,pseudo,score,tuile,created_at&order=score.desc,created_at.asc&limit="+MAX).then(function(a){
      liste=a.map(function(x){return {p:String(x.pseudo),s:x.score,m:x.tuile,t:Date.parse(x.created_at)||0,k:x.id};});
      enLigne=true;afficher();
    },function(){enLigne=false;liste=scores;afficher();});
  }
  function enregistrer(pts,tuile,nomJ){
    if(pts<=0)return;
    var e={p:nomJ,s:pts,m:tuile,t:Date.now(),k:Date.now()};
    scores.push(e);
    scores.sort(function(a,b){return (b.s-a.s)||(a.t-b.t);});
    scores=scores.slice(0,MAX);
    try{localStorage.setItem(CLE_SC,JSON.stringify(scores));}catch(err){}
    requete("?select=id",JSON.stringify({pseudo:nomJ,score:pts,tuile:tuile})).then(function(a){
      dernier=a&&a[0]?a[0].id:null;return charger();
    },function(){enLigne=false;dernier=e.k;liste=scores;afficher();});
  }
  function soumettre(){
    if(score<=0||score<=soumis)return;
    soumis=score;enregistrer(score,maxV,pseudo());
  }
  inPseudo.addEventListener("input",sauverPseudo);
  inPseudo.addEventListener("change",function(){inPseudo.value=nettoyer(inPseudo.value);sauverPseudo();});
  inPseudo.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();inPseudo.blur();}});
  liste=scores;afficher();

  /* ---------- Commandes ---------- */
  var TOUCHES={ArrowUp:0,z:0,w:0,ArrowRight:1,d:1,ArrowDown:2,s:2,ArrowLeft:3,q:3,a:3};
  document.addEventListener("keydown",function(e){
    if(!actif()||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.target&&e.target.closest&&e.target.closest("input,select,textarea"))return;
    var k=e.key.length===1?e.key.toLowerCase():e.key;
    if(TOUCHES.hasOwnProperty(k)){e.preventDefault();bouger(TOUCHES[k]);}
    else if(k==="u"){e.preventDefault();annuler();}
  });
  var sx=0,sy=0,suivi=false;
  plateau.addEventListener("pointerdown",function(e){
    if(e.target.closest("button"))return;
    sx=e.clientX;sy=e.clientY;suivi=true;
  });
  plateau.addEventListener("pointerup",function(e){
    if(!suivi)return;suivi=false;
    var dx=e.clientX-sx,dy=e.clientY-sy,ax=Math.abs(dx),ay=Math.abs(dy);
    if(Math.max(ax,ay)<24)return;
    if(ax>ay)bouger(dx>0?1:3);else bouger(dy>0?2:0);
  });
  plateau.addEventListener("pointercancel",function(){suivi=false;});
  btnAnn.addEventListener("click",annuler);
  btnNouv.addEventListener("click",function(){
    if(score>0&&etat==="jeu"&&!confirmer){
      confirmer=setTimeout(function(){confirmer=0;btnNouv.textContent="Nouvelle partie";},3000);
      btnNouv.textContent="Sûre ? Retouche";return;
    }
    soumettre();nouvelle();
  });
  vBtn.addEventListener("click",function(){soumettre();nouvelle();});
  vCont.addEventListener("click",function(){cacher();});

  /* ---------- Démarrage ---------- */
  var f,r,c;
  for(r=0;r<4;r++)for(c=0;c<4;c++){f=document.createElement("div");f.className="a48-cel";f.style.setProperty("--r",r);f.style.setProperty("--c",c);fond.appendChild(f);}
  g=vide();
  if(!lireEtat())nouvelle();else maj();
  if(etat==="fin")montrer("Plus de place dans la ruche !","Score : "+score+". Plus grosse tuile : "+nom(maxV)+".",false);
  charger();
  window.addEventListener("hashchange",function(){
    if(actif()){try{inPseudo.value=nettoyer(localStorage.getItem(CLE_PSEUDO));}catch(e){}charger();}
  });
})();
