/* Miel Fléché : mots fléchés générés au hasard à partir de Supabase uniquement */
(function(){
  var sec=document.getElementById("miel-fleche");if(!sec)return;
  var R=10,C=9;   /* taille de la grille : fixée par le niveau choisi (voir NIV) */
  var NIV={facile:{R:8,C:7,nom:"Facile"},moyen:{R:10,C:9,nom:"Moyen"},difficile:{R:12,C:10,nom:"Difficile"}},CN="abeille-miel-fleche-niveau",niveau="moyen";
  var SB="https://tsdilkupupyrmihbaqgm.supabase.co/rest/v1/mots_miel_fleche",
      SB_CLE="sb_publishable_orPfv1AkysgjGulNNSTREQ_Q1LFCo-4";


  var W=[];

  /*GEN*/
  function melanger(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
  /* Anti-répétition : on retient (sur cet appareil) combien de fois chaque mot est sorti,
     et les mots les moins vus ont plus de chances d'être tirés comme candidats. */
  var CLE_VUS="abeille-miel-fleche-vus",vus={};
  try{vus=JSON.parse(localStorage.getItem(CLE_VUS)||"{}")||{};}catch(e){vus={};}
  function memoriser(mots){
    mots.forEach(function(m){vus[m.m]=(vus[m.m]||0)+1;});
    try{localStorage.setItem(CLE_VUS,JSON.stringify(vus));}catch(e){}
  }
  function tirer(a,n){
    var p=a.slice(),w=p.map(function(x){var v=vus[x.m]||0;return 1/((1+v)*(1+v));}),res=[],i,s,r,k;
    while(res.length<n&&p.length){
      s=0;for(i=0;i<w.length;i++)s+=w[i];
      r=Math.random()*s;
      for(k=0;k<p.length-1;k++){r-=w[k];if(r<=0)break;}
      res.push(p[k]);p.splice(k,1);w.splice(k,1);
    }
    return res;
  }
  function essayer(){
    var cell=[],mots=[],used={},echecs=0,i,nb=0;
    for(i=0;i<R*C;i++)cell.push({t:0,h:-1,v:-1,ch:"",cl:{}});
    function at(r,c){return r<0||c<0||r>=R||c>=C?null:cell[r*C+c];}
    function test(w,r,c,dir){
      var dr=dir,dc=1-dir,L=w.m.length,cr=0,k,x,y,a,p,q;
      a=at(r-dr,c-dc);if(!a||a.t===1||(a.t===2&&a.cl[dir]))return -1;
      a=at(r+dr*L,c+dc*L);if(a&&a.t===1)return -1;
      for(k=0;k<L;k++){
        y=r+dr*k;x=c+dc*k;a=at(y,x);
        if(!a||a.t===2)return -1;
        if(a.t===1){if(a.ch!==w.m[k]||(dir?a.v:a.h)>=0)return -1;cr++;}
        else{p=at(y+dc,x+dr);q=at(y-dc,x-dr);if((p&&p.t===1)||(q&&q.t===1))return -1;}
      }
      return cr;
    }
    function poser(w,r,c,dir){
      var dr=dir,dc=1-dir,L=w.m.length,k,a,id=mots.length;
      a=at(r-dr,c-dc);a.t=2;a.cl[dir]=w.d;
      a=at(r+dr*L,c+dc*L);if(a&&a.t===0)a.t=2;
      for(k=0;k<L;k++){a=at(r+dr*k,c+dc*k);a.t=1;a.ch=w.m[k];if(dir)a.v=id;else a.h=id;}
      mots.push({r:r,c:c,dir:dir,L:L,m:w.m,d:w.d});used[w.m]=1;
    }
    while(echecs<30&&mots.length<Math.round(R*C/3)){
      var cand=tirer(W.filter(function(w){return !used[w.m];}),35),bw=null,bx=mots.length?0:-1,ties=0,br=0,bc=0,bd=0,j,d,r,c,w,x;
      for(j=0;j<cand.length;j++){
        w=cand[j];if(!mots.length&&w.m.length<6)continue;
        for(d=0;d<2;d++)for(r=0;r<R;r++)for(c=0;c<C;c++){
          x=test(w,r,c,d);
          if(x>bx){bw=w;bx=x;br=r;bc=c;bd=d;ties=1;}else if(x===bx&&bw){ties++;if(Math.random()<1/ties){bw=w;br=r;bc=c;bd=d;}}
        }
      }
      if(!bw){echecs++;continue;}
      poser(bw,br,bc,bd);
    }
    for(i=0;i<R*C;i++){if(cell[i].t===0)cell[i].t=2;else if(cell[i].t===1)nb++;}
    return {cell:cell,mots:mots,nb:nb};
  }
  function generer(){var b=null,k,g;for(k=0;k<10;k++){g=essayer();if(!b||g.nb>b.nb)b=g;}return b;}
  /*FINGEN*/

  var $=function(i){return document.getElementById(i);};
  var elG=$("mf-grille"),elDef=$("mf-def"),elNb=$("mf-nb"),elInd=$("mf-ind"),elV=$("mf-voile"),elVx=$("mf-vtexte"),elS=$("mf-statut");
  var g=null,ent,btns,fautes,inds,sel,dir,indices,total,fini,defs;
  function actif(){return location.hash==="#miel-fleche";}
  function motDe(i,d){var c=g.cell[i],id=d?c.v:c.h;return id>=0?g.mots[id]:null;}
  function dansMot(m,i){var r=Math.floor(i/C),c=i%C;return m.dir?(c===m.c&&r>=m.r&&r<m.r+m.L):(r===m.r&&c>=m.c&&c<m.c+m.L);}
  function nouvelle(){
    if(etat!==2){entrer();return;}
    R=NIV[niveau].R;C=NIV[niveau].C;
    elG.style.setProperty("--mf-c",C);elG.style.gridTemplateColumns="repeat("+C+",minmax(0,1fr))";elG.style.gridTemplateRows="repeat("+R+",minmax(0,1fr))";elG.style.aspectRatio=C+"/"+R;
    g=generer();memoriser(g.mots);ent=[];btns=[];fautes=[];inds=[];sel=-1;dir=0;indices=0;total=0;fini=false;defs={};
    g.mots.forEach(function(m){defs[(m.r-m.dir)*C+(m.c-(1-m.dir))+"_"+m.dir]=m;});
    elG.innerHTML="";elV.hidden=true;elS.textContent="";
    g.cell.forEach(function(c,i){
      var e;
      if(c.t===1){e=document.createElement("button");e.type="button";e.className="mf-c";e.dataset.i=i;total++;}
      else{
        e=document.createElement("div");e.className="mf-d"+(c.cl[0]||c.cl[1]?"":" vide");
        [0,1].forEach(function(d){if(c.cl[d]){var s=document.createElement("span");s.textContent=c.cl[d]+(d?" ↓":" →");s.title=c.cl[d];s.dataset.d=d;e.appendChild(s);}});
      }
      ent.push("");btns.push(e);elG.appendChild(e);
    });
    elDef.textContent="Choisis une case pour voir sa définition.";
    maj();
  }
  function maj(){
    var ok=0,cur=sel>=0?motDe(sel,dir):null;
    g.cell.forEach(function(c,i){
      if(c.t!==1)return;
      var b=btns[i];b.textContent=ent[i];if(ent[i]===c.ch)ok++;
      b.className="mf-c"+(i===sel?" sel":"")+(cur&&dansMot(cur,i)?" mot":"")+(fautes[i]?" faux":"")+(inds[i]?" ind":"");
      b.setAttribute("aria-label","Ligne "+(Math.floor(i/C)+1)+", colonne "+(i%C+1)+(ent[i]?" : "+ent[i]:", vide"));
    });
    elNb.textContent=ok+"/"+total;elInd.textContent=indices;
    if(!fini&&total>0&&ok===total){fini=true;elVx.textContent=indices?"Avec "+indices+" indice"+(indices>1?"s":"")+".":"Sans aucun indice, bravo !";elV.hidden=false;prTermine();if(window.abeilleReussite)abeilleReussite();if(window.abeilleSucces)abeilleSucces("miel-fleche",{niveau:niveau,ind:indices});}
  }
  function choisir(i){
    var c=g.cell[i];
    if(i===sel&&c.h>=0&&c.v>=0)dir=1-dir;
    else if(i!==sel&&(dir?c.v:c.h)<0)dir=1-dir;
    sel=i;var m=motDe(i,dir);
    elDef.textContent=m?(dir?"↓ ":"→ ")+m.d+" ("+m.L+" lettres)":"";
    maj();btns[i].focus();
  }
  function allerMot(m){
    sel=m.r*C+m.c;dir=m.dir;
    elDef.textContent=(dir?"↓ ":"→ ")+m.d+" ("+m.L+" lettres)";
    maj();btns[sel].focus();
  }
  function saisir(ch){
    if(sel<0||fini)return;
    ent[sel]=ch;fautes[sel]=false;elS.textContent="";
    var m=motDe(sel,dir),k=dir?sel+C:sel+1;
    if(m&&k<g.cell.length&&dansMot(m,k))sel=k;
    maj();btns[sel].focus();
  }
  function effacer(){
    if(sel<0||fini)return;
    var m=motDe(sel,dir),k=dir?sel-C:sel-1;
    if(!ent[sel]&&m&&k>=0&&dansMot(m,k))sel=k;
    if(!inds[sel]){ent[sel]="";fautes[sel]=false;}
    maj();btns[sel].focus();
  }
  function indice(){
    if(fini||!g)return;
    var i=sel,cand=[];
    if(i<0||ent[i]===g.cell[i].ch){
      g.cell.forEach(function(c,k){if(c.t===1&&ent[k]!==c.ch)cand.push(k);});
      if(!cand.length)return;i=cand[Math.floor(Math.random()*cand.length)];
    }
    ent[i]=g.cell[i].ch;inds[i]=true;fautes[i]=false;indices++;sel=i;maj();btns[i].focus();
  }
  function verifier(){
    if(!g)return;
    var n=0;
    g.cell.forEach(function(c,i){if(c.t===1&&ent[i]&&ent[i]!==c.ch){fautes[i]=true;n++;}});
    elS.textContent=n?n+" lettre"+(n>1?"s":"")+" à corriger.":"Aucune erreur pour l’instant.";
    maj();
  }
  $("mf-clavier").innerHTML=["AZERTYUIOP","QSDFGHJKLM","WXCVBN⌫"].map(function(r){
    return "<div>"+r.split("").map(function(k){return '<button type="button" class="sd-btn" data-k="'+k+'"'+(k==="⌫"?' aria-label="Effacer"':'')+">"+k+"</button>";}).join("")+"</div>";
  }).join("");
  $("mf-clavier").addEventListener("click",function(e){var b=e.target.closest("button");if(b)b.dataset.k==="⌫"?effacer():saisir(b.dataset.k);});
  elG.addEventListener("click",function(e){
    var b=e.target.closest(".mf-c");if(b){choisir(+b.dataset.i);return;}
    var d=e.target.closest(".mf-d");if(!d||!g||fini)return;
    var i=btns.indexOf(d),sp=e.target.closest("span"),m=sp?defs[i+"_"+sp.dataset.d]:(defs[i+"_0"]||defs[i+"_1"]);
    if(m)allerMot(m);
  });
  $("mf-indice").addEventListener("click",indice);
  $("mf-verif").addEventListener("click",verifier);
  $("mf-nouv").addEventListener("click",nouvelle);

  /* Progression : nombre de grilles terminées, par pseudo (le pseudo est partagé avec La Ruche, le Sudoku et Bzzz en vol).
     Compté en ligne (table Supabase « grilles_miel_fleche ») avec une copie dans ce navigateur : on garde toujours le plus grand des deux. */
  var PR_URL="https://tsdilkupupyrmihbaqgm.supabase.co/rest/v1/grilles_miel_fleche",PR_CLE="sb_publishable_orPfv1AkysgjGulNNSTREQ_Q1LFCo-4",PR_PSEUDO="abeille-pseudo",PR_LOCAL="abeille-miel-fleche-grilles",
      prN=$("mf-n"),prBarre=$("mf-barre"),prJ=$("mf-jauge"),prPalier=$("mf-palier"),prQui=$("mf-qui"),prIn=$("mf-pseudo"),prDistant=null,prReq=0,prDelai=0;
  function prNet(v){return String(v||"").replace(/\s+/g," ").trim().slice(0,16);}
  function prNom(){return prNet(prIn.value)||"Abeille";}
  function prVide(){return !prNet(prIn.value);}   /* pas de pseudo : le compteur affiche le total du site */
  function prLire(){try{prIn.value=prNet(localStorage.getItem(PR_PSEUDO));}catch(e){}}
  function prComptes(){try{var o=JSON.parse(localStorage.getItem(PR_LOCAL)||"{}");return o&&typeof o==="object"?o:{};}catch(e){return {};}}
  function prLocal(){return +prComptes()[prNom().toLowerCase()]||0;}
  function prTotal(){var l=prLocal();return prDistant!==null?Math.max(prDistant,l):l;}
  function prJauge(){
    var n=prTotal(),r=n%10,plein=n>0&&r===0;
    prN.textContent=n;prBarre.style.width=(plein?100:r*10)+"%";prJ.setAttribute("aria-valuenow",plein?10:r);
    prPalier.textContent=plein?"Palier de "+n+" grilles atteint !":"Encore "+(10-r)+(10-r>1?" grilles":" grille")+" avant le palier de "+(n-r+10)+".";
    prQui.textContent=prDistant!==null?(prVide()?"Total du site : toutes les grilles terminées, quel que soit le pseudo. Choisis un pseudo pour suivre le tien.":"Compteur de "+prNom()+", enregistré en ligne sous ce pseudo.")
      :"Compteur de "+prNom()+", gardé dans ce navigateur (connexion au serveur impossible pour le moment).";
  }
  function prCompteDistant(){
    var id=++prReq;
    return fetch(PR_URL+"?select=id"+(prVide()?"":"&pseudo=eq."+encodeURIComponent(prNom().toLowerCase())),{method:"HEAD",headers:{apikey:PR_CLE,Prefer:"count=exact"}}).then(function(r){
      var m=/\/(\d+)$/.exec(r.headers.get("Content-Range")||"");
      if(!r.ok||!m)throw 0;
      if(id===prReq){prDistant=+m[1];prJauge();}
    }).catch(function(){if(id===prReq){prDistant=null;prJauge();}});
  }
  function prTermine(){
    var o=prComptes(),k=prNom().toLowerCase();o[k]=(+o[k]||0)+1;
    try{localStorage.setItem(PR_LOCAL,JSON.stringify(o));}catch(e){}
    if(prDistant!==null)prDistant++;
    prJauge();
    elVx.textContent+=" C’est ta grille n°"+prTotal()+".";
    fetch(PR_URL,{method:"POST",headers:{apikey:PR_CLE,"Content-Type":"application/json"},body:JSON.stringify({pseudo:prNom().toLowerCase(),difficulte:niveau})})
      .then(function(r){if(!r.ok)throw 0;return prCompteDistant();}).catch(function(){});
  }
  prIn.addEventListener("input",function(){
    try{localStorage.setItem(PR_PSEUDO,prNet(prIn.value));}catch(e){}
    prDistant=null;prJauge();clearTimeout(prDelai);prDelai=setTimeout(prCompteDistant,600);
  });
  prIn.addEventListener("change",function(){
    prIn.value=prNet(prIn.value);try{localStorage.setItem(PR_PSEUDO,prIn.value);}catch(e){}
    clearTimeout(prDelai);prJauge();prCompteDistant();
  });
  prIn.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();prIn.blur();}});
  prLire();prJauge();
  window.addEventListener("hashchange",function(){if(location.hash==="#miel-fleche"){prLire();prJauge();prCompteDistant();}});
  if(location.hash==="#miel-fleche")prCompteDistant();

  $("mf-vbtn").addEventListener("click",nouvelle);
  function dansGrille(){var a=document.activeElement;return !a||a===document.body||!!a.closest(".mf-grille");}
  document.addEventListener("keyup",function(e){
    if(actif()&&g&&e.key===" "&&sel>=0&&dansGrille())e.preventDefault();
  });
  document.addEventListener("keydown",function(e){
    if(!actif()||!g||e.ctrlKey||e.metaKey||e.altKey)return;
    var a=document.activeElement;
    if(a&&a!==document.body&&!a.closest(".mf-grille")&&a.closest("input,textarea,select,[contenteditable],.sd-menu"))return;
    var k=e.key,dv={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[k],l;
    if(k==="Backspace"||k==="Delete"){if(!dansGrille()&&k==="Backspace"&&sel<0)return;e.preventDefault();effacer();}
    else if(k===" "){if(sel>=0&&dansGrille()){e.preventDefault();choisir(sel);}}
    else if(dv){
      e.preventDefault();
      if(sel<0){for(var f=0;f<g.cell.length;f++)if(g.cell[f].t===1){choisir(f);break;}return;}
      var r=Math.floor(sel/C)+dv[0],c=sel%C+dv[1];
      while(r>=0&&r<R&&c>=0&&c<C&&g.cell[r*C+c].t!==1){r+=dv[0];c+=dv[1];}
      if(r>=0&&r<R&&c>=0&&c<C)choisir(r*C+c);
    }else{
      l=k.length===1?k.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase():"";
      if(/^[A-Z]$/.test(l)){e.preventDefault();saisir(l);}
    }
  });

  /* Chargement asynchrone du dictionnaire depuis Supabase */
  function nettoyerMot(m){
    return String(m||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z]/g,"");
  }
  function chargerMots(){
    var ctrl=window.AbortController?new AbortController():null,t=setTimeout(function(){if(ctrl)ctrl.abort();},5000);
    return fetch(SB+"?select=mot,definition&actif=eq.true&limit=2000",{headers:{apikey:SB_CLE},signal:ctrl?ctrl.signal:undefined})
      .then(function(r){if(!r.ok)throw new Error("http "+r.status);return r.json();})
      .then(function(a){
        clearTimeout(t);
        var liste=(Array.isArray(a)?a:[]).map(function(x){
          return {m:nettoyerMot(x.mot),d:String(x.definition||"").trim()};
        }).filter(function(x){
          return x.m.length>=2&&x.m.length<=9&&x.d.length>0;
        });
        if(liste.length<25)throw new Error("dictionnaire trop court");
        return liste;
      },function(e){clearTimeout(t);throw e;});
  }

  var etat=0; /* 0 : pas commencé, 1 : chargement, 2 : prêt */
  function entrer(){
    if(etat===2){if(!g)nouvelle();return;}
    if(etat===1)return;
    etat=1;
    elDef.textContent="Chargement du dictionnaire…";
    chargerMots().then(function(liste){
      W=liste;
      etat=2;
      nouvelle();
    },function(){
      etat=0;
      elDef.textContent="Impossible de charger le dictionnaire de mots. Vérifie ta connexion, puis touche « Nouvelle grille » pour réessayer.";
    });
  }

  /* Menu déroulant du niveau : la taille de la grille change avec le niveau */
  var btnNiv=$("mf-niveau-btn"),listeNiv=$("mf-niveau-liste"),labNiv=$("mf-niveau-label"),options=[].slice.call(listeNiv.children);
  function menu(ouvert){listeNiv.hidden=!ouvert;btnNiv.setAttribute("aria-expanded",ouvert?"true":"false");}
  function setNiveau(v){
    niveau=v;labNiv.textContent=NIV[v].nom;btnNiv.setAttribute("aria-label","Niveau : "+NIV[v].nom+" (grille de "+NIV[v].C+" sur "+NIV[v].R+")");
    options.forEach(function(li){li.setAttribute("aria-selected",li.dataset.v===v?"true":"false");});
  }
  function ouvrirMenu(){menu(true);var c=listeNiv.querySelector('[aria-selected="true"]');if(c)c.focus();}
  function choisirNiveau(li){
    menu(false);btnNiv.focus();
    if(li.dataset.v!==niveau){setNiveau(li.dataset.v);try{localStorage.setItem(CN,niveau);}catch(e){}nouvelle();}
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
  document.addEventListener("click",function(e){if(!e.target.closest("#mf-menu"))menu(false);});
  try{var nv=localStorage.getItem(CN);if(NIV[nv])setNiveau(nv);}catch(e){}

  window.addEventListener("hashchange",function(){if(actif())entrer();});
  if(actif())entrer();
})();

/* Calendrier de l’Avent : chaque case n devient cliquable à minuit (heure de Paris) le n décembre 2026, puis s’ouvre au clic. Le calendrier est caché : la bonne réponse à la devinette de Bzzz l’affiche, sans rien ouvrir avant la date.
   L’heure vient du serveur Supabase (l’horloge de l’appareil ne sert qu’en secours). */
(function(){
  var DEBUT=Date.parse("2026-12-01T00:00:00+01:00"),JOUR=864e5,VALIDITE=6e5;
  var SB="https://tsdilkupupyrmihbaqgm.supabase.co/rest/v1/rpc/heure_serveur_ms",
      SB_CLE="sb_publishable_orPfv1AkysgjGulNNSTREQ_Q1LFCo-4";
  var ref=null,refAt=0; /* ref : promesse de (heure du serveur − performance.now()) */
  function lireHeure(){
    if(ref&&performance.now()-refAt<VALIDITE)return ref;
    refAt=performance.now();
    ref=new Promise(function(ok){
      var ctrl=window.AbortController?new AbortController():null,tt=setTimeout(function(){if(ctrl)ctrl.abort();},4000);
      fetch(SB,{method:"POST",headers:{apikey:SB_CLE,"Content-Type":"application/json"},body:"{}",signal:ctrl?ctrl.signal:undefined})
        .then(function(r){if(!r.ok)throw new Error("http "+r.status);return r.json();})
        .then(function(ms){clearTimeout(tt);if(typeof ms!=="number"||!isFinite(ms))throw new Error("heure invalide");ok(ms-performance.now());},
              function(){clearTimeout(tt);ok(Date.now()-performance.now());});
    });
    return ref;
  }
  /* Devinette : la réponse (« Calendrier de l’Avent ») affiche le calendrier, mais n’ouvre AUCUNE case :
     chaque case reste verrouillée jusqu’à sa date. On ne stocke que l’empreinte SHA-256 (sel + réponse),
     comparée sans tenir compte des majuscules, accents, espaces ni du type d’apostrophe.
     Pour changer la réponse, exécute dans la console du navigateur  devHash("nouvelle réponse")  puis recopie le résultat dans MDP_HASH. */
  var SEL="bzzz-avent-de56af5d08c97060",MDP_HASH="a8c1325a767657a1911353517e8aa4e332fa4dc4927b9d257c3613c65a8c50b1",VU_CLE="calendrier-devine";
  function norm(t){
    return String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[\u2018\u2019\u02BC]/g,"'").replace(/\s+/g," ").trim();
  }
  function sha(t){
    if(!(window.crypto&&crypto.subtle))return Promise.reject(new Error("crypto indisponible"));
    return crypto.subtle.digest("SHA-256",new TextEncoder().encode(SEL+norm(t))).then(function(b){
      return Array.prototype.map.call(new Uint8Array(b),function(x){return ("0"+x.toString(16)).slice(-2);}).join("");
    });
  }
  window.devHash=function(t){return sha(t).then(function(h){console.log(h);return h;});};
  var PUBLIC=false; /* false : le calendrier est caché tant que la devinette n’est pas résolue. Mets true pour l’afficher à tout le monde. */
  window.caseOuverte=function(n){
    return lireHeure().then(function(b){return b+performance.now()>=(n===22?Date.parse("2026-12-21T19:00:00+01:00"):DEBUT+(n-1)*JOUR);});
  };
  var cases=document.querySelectorAll('.calendrier .case[data-n]'),CLE="calendrier-ouvertes";
  function lues(){try{return JSON.parse(localStorage.getItem(CLE))||[];}catch(e){return [];}}
  function noter(n){try{var a=lues();if(a.indexOf(n)<0){a.push(n);localStorage.setItem(CLE,JSON.stringify(a));}}catch(e){}}
  function num(li){return +li.getAttribute("data-n");}
  /* la date est passée : la case attend qu’on clique dessus */
  function rendreDisponible(li){
    if(li.classList.contains("disponible")||li.classList.contains("ouverte"))return;
    var n=num(li);
    li.className="case disponible";
    li.title="Clique pour ouvrir";
    li.innerHTML='<button type="button" aria-label="Case '+n+' : clique pour l’ouvrir">'+n+'</button>';
  }
  /* la case a été ouverte (par un clic) */
  function ouvrir(li){
    if(li.classList.contains("ouverte"))return;
    var n=num(li);
    li.className="case ouverte";
    li.removeAttribute("title");
    li.innerHTML=n===24?'<a href="#carnet" aria-label="Case 24 : le carnet de Côme">24</a>':n===23?'<a href="#terrasse" aria-label="Case 23 : un chocolat chaud t’attend">23</a>':n===22?'<a href="#rame" aria-label="Case 22 : la suite de l’enquête">22</a>':n===21?'<a href="#enquete" aria-label="Case 21 : une enquête t’attend">21</a>':n===20?'<a href="#affiche" aria-label="Case 20 : une affiche à créer">20</a>':n===19?'<a href="#livre-audio-19" aria-label="Case 19 : une histoire t’attend">19</a>':n===18?'<a href="#rami" aria-label="Case 18 : une partie de rami t’attend">18</a>':n===17?'<a href="#musiques" aria-label="Case 17 : des musiques t’attendent">17</a>':n===16?'<a href="#diaporama" aria-label="Case 16 : une présentation t’attend">16</a>':n===15?'<a href="#histoire" aria-label="Case 15 : une histoire à inventer">15</a>':n===14?'<a href="#livre-audio-14" aria-label="Case 14 : une musique t’attend">14</a>':n===13?'<a href="#souvenirs" aria-label="Case 13 : des souvenirs t’attendent">13</a>':n===12?'<a href="#patinage" aria-label="Case 12 : une patinoire t’attend">12</a>':n===11?'<a href="#livre-audio-11" aria-label="Case 11 : une histoire t’attend">11</a>':n===10?'<a href="#piste" aria-label="Case 10 : une piste t’attend">10</a>':n===9?'<a href="#gratter" aria-label="Case 9 : des tickets t’attendent">9</a>':n===8?'<a href="#mode-emploi" aria-label="Case 8 : une page t’attend">8</a>':n===7?'<a href="#sapin" aria-label="Case 7 : un cadeau t’attend sous le sapin">7</a>':n===6?'<a href="#yahtzee" aria-label="Case 6 : un jeu t’attend">6</a>':n===5?'<a href="#marche" aria-label="Case 5 : un marché t’attend">5</a>':n===4?'<a href="#livre-audio" aria-label="Case 4 : une histoire t’attend">4</a>':n===3?'<a href="#tableau" aria-label="Case 3 : le tableau d’Ines t’attend">3</a>':n===2?'<a href="#petales" aria-label="Case 2 : un jeu t’attend">2</a>':n===1?'<a href="#sapin" aria-label="Case 1 : un jeu t’attend">1</a>':'<span>'+n+'</span>';
  }
  function surveiller(){
    lireHeure().then(function(b){
      var now=b+performance.now(),prochain=Infinity,deja=lues();
      Array.prototype.forEach.call(cases,function(li){
        if(li.classList.contains("ouverte"))return;
        var n=num(li),reste=(n===22?Date.parse("2026-12-21T19:00:00+01:00"):DEBUT+(n-1)*JOUR)-now;
        if(reste<=0){if(deja.indexOf(n)>=0)ouvrir(li);else rendreDisponible(li);}
        else if(reste<prochain)prochain=reste;
      });
      if(prochain<Infinity)setTimeout(surveiller,Math.min(prochain+300,VALIDITE));
    });
  }
  /* clic sur une case disponible : on revérifie l’heure auprès du serveur avant d’ouvrir */
  var ol=document.querySelector(".calendrier");
  if(ol)ol.addEventListener("click",function(e){
    var bt=e.target.closest&&e.target.closest(".case.disponible button");
    if(!bt)return;
    var li=bt.parentNode,n=num(li);
    window.caseOuverte(n).then(function(ok){
      if(!ok)return;
      noter(n);ouvrir(li);
      if(window.abeilleSucces)abeilleSucces("avent",{n:n});
      if(n===2)location.hash="#petales";
      if(n===1)location.hash="#sapin";
      if(n===3)location.hash="#tableau";
      if(n===4)location.hash="#livre-audio";
      if(n===5)location.hash="#marche";
      if(n===6)location.hash="#yahtzee";
      if(n===7)location.hash="#sapin";
      if(n===8)location.hash="#mode-emploi";
      if(n===9)location.hash="#gratter";
      if(n===10)location.hash="#piste";
      if(n===11)location.hash="#livre-audio-11";
      if(n===12)location.hash="#patinage";
      if(n===13)location.hash="#souvenirs";
      if(n===14)location.hash="#livre-audio-14";
      if(n===15)location.hash="#histoire";
      if(n===16)location.hash="#diaporama";
      if(n===17)location.hash="#musiques";
      if(n===18)location.hash="#rami";
      if(n===19)location.hash="#livre-audio-19";
      if(n===20)location.hash="#affiche";
      if(n===21)location.hash="#enquete";
      if(n===22)location.hash="#rame";
      if(n===24)location.hash="#carnet";
    });
  });
  var msg=document.querySelector("#a-venir .msg"),devine=false;
  try{devine=localStorage.getItem(VU_CLE)==="1";}catch(e){}
  function montrer(){if(ol)ol.hidden=false;}
  if(devine||PUBLIC)montrer();
  if(msg&&!devine&&!PUBLIC){
    var fm=document.createElement("form");fm.className="devinette";
    fm.innerHTML='<label class="case-vh" for="dv-rep">Ta réponse à la devinette</label><input id="dv-rep" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Ta réponse…"><button type="submit">Valider</button><p class="dev-err" role="alert"></p>';
    msg.parentNode.insertBefore(fm,msg.nextSibling);
    var inp=fm.querySelector("input"),err=fm.querySelector(".dev-err");
    fm.addEventListener("submit",function(e){
      e.preventDefault();
      if(!inp.value.trim())return;
      sha(inp.value).then(function(h){
        if(h===MDP_HASH){
          try{localStorage.setItem(VU_CLE,"1");}catch(x){}
          fm.remove();montrer();
        }else{err.textContent="Ce n’est pas la bonne réponse… réessaie !";inp.select();}
      },function(){err.textContent="Vérification impossible sur cette page (HTTPS requis).";});
    });
  }
  surveiller();
})();

/* Un peu, beaucoup… : marguerite en pixel art (adapté de « Loves me, loves me not », pygame) */
(function(){
  var sec=document.getElementById("petales");if(!sec)return;
  var W=180,H=240,N=14,CX=90,CY=108,SOL=200,R0=16,LP=30; /* N pétales : le dernier tombe sur « à la folie » */
  var PH=["Il m’aime… un peu","Il m’aime… beaucoup","Il m’aime… passionnément","Il m’aime… à la folie","Il ne m’aime… pas du tout"];
  var FIN=["Un peu… mais ça grandit.","Beaucoup. Bzzz confirme.","Passionnément. Bzzz n’en doute pas.","À la folie. Bzzz l’avait deviné.","Pas du tout… mais une fleur ne sait pas tout. Bzzz conseille de recommencer."];
  var ROSE=[255,143,192],BLEU=[169,188,255],LIME=[192,224,36],VERT=[40,130,50];
  var $=function(i){return document.getElementById(i);};
  var cv=$("pt-cv"),ctx=cv.getContext("2d"),elNb=$("pt-nb"),elPh=$("pt-phrase"),elV=$("pt-voile"),elVt=$("pt-vtitre"),elVx=$("pt-vtexte");
  var reduit=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  ctx.imageSmoothingEnabled=false;

  /* ---------- décor statique (graine fixe : même ciel à chaque visite) ---------- */
  function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  var rnd=rng(4),BAYER=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function css(c){return "rgb("+c[0]+","+c[1]+","+c[2]+")";}
  function plus(c,k){return c.map(function(v){return Math.max(0,Math.min(255,v+k));});}
  function mix(a,b,t){return [a[0]+(b[0]-a[0])*t|0,a[1]+(b[1]-a[1])*t|0,a[2]+(b[2]-a[2])*t|0];}
  function faireFond(){
    var c=document.createElement("canvas");c.width=W;c.height=H;
    var x=c.getContext("2d"),im=x.createImageData(W,H),d=im.data,top=[8,12,58],bot=[110,70,150],bands=7,X,Y,t,v,i,fr,k,col;
    function px(X,Y,col){var o=(Y*W+X)*4;d[o]=col[0];d[o+1]=col[1];d[o+2]=col[2];d[o+3]=255;}
    for(Y=0;Y<H;Y++){
      t=Math.min(1,Y/(H*.8));v=t*bands;i=Math.floor(v);fr=v-i;
      for(X=0;X<W;X++){k=i+(fr>BAYER[Y%4][X%4]/16?1:0);px(X,Y,mix(top,bot,Math.min(k,bands)/bands));}
    }
    for(X=0;X<W;X++){
      var y1=Math.floor(172+9*Math.sin(X*.035)+5*Math.sin(X*.09+1)),y2=Math.floor(190+4*Math.sin(X*.06+2));
      for(Y=y1;Y<H;Y++)px(X,Y,[28,38,110]);
      for(Y=y2;Y<H;Y++)px(X,Y,[20,70,50]);
    }
    for(Y=SOL;Y<H;Y++)for(X=0;X<W;X++)px(X,Y,[30,90,40]);
    x.putImageData(im,0,0);return c;
  }
  var fond=faireFond(),ETOILES=[],HERBE=[],j,cols=[[60,150,60],[40,120,50],[90,180,70]];
  for(j=0;j<45;j++)ETOILES.push([2+Math.floor(rnd()*(W-4)),2+Math.floor(rnd()*118),rnd()*6.28]);
  for(j=0;j<70;j++)HERBE.push([Math.floor(rnd()*W),194+Math.floor(rnd()*38),3+Math.floor(rnd()*7),cols[Math.floor(rnd()*3)],rnd()*6.28]);

  /* ---------- dessin pixel par pixel (aucun lissage) ---------- */
  function ell(cx,cy,rx,ry,ang,col){
    var co=Math.cos(ang),si=Math.sin(ang),m=Math.ceil(Math.max(rx,ry))+1,x,y,dx,dy,u,v;
    ctx.fillStyle=css(col);
    for(y=Math.floor(cy-m);y<=Math.ceil(cy+m);y++)for(x=Math.floor(cx-m);x<=Math.ceil(cx+m);x++){
      if(x<0||y<0||x>=W||y>=H)continue;
      dx=x+.5-cx;dy=y+.5-cy;u=(dx*co+dy*si)/rx;v=(-dx*si+dy*co)/ry;
      if(u*u+v*v<=1)ctx.fillRect(x,y,1,1);
    }
  }
  function petale(cx,cy,ang,col,k){
    var rx=LP/2*k,ry=6.5*k;
    ell(cx,cy,rx+1,ry+1,ang,plus(col,-95));
    ell(cx,cy,rx,ry,ang,col);
    ell(cx-1,cy-1,rx*.6,ry*.38,ang,plus(col,45));
  }
  var t=0;
  function etoiles(){
    ETOILES.forEach(function(s,i){
      var vif=reduit||Math.sin(t*2+s[2])>.2;
      ctx.fillStyle=vif?"rgb(255,255,235)":"rgb(150,150,215)";
      ctx.fillRect(s[0],s[1],1,1);
      if(i%8===0&&vif){ctx.fillStyle="rgb(210,210,255)";ctx.fillRect(s[0]-1,s[1],3,1);ctx.fillRect(s[0],s[1]-1,1,3);}
    });
  }
  function herbe(){
    HERBE.forEach(function(g){
      var sw=reduit?0:Math.round(Math.sin(t*1.6+g[4])*1);
      ctx.fillStyle=css(g[3]);ctx.fillRect(g[0],g[1]-g[2]+1,1,g[2]-1);ctx.fillRect(g[0]+sw,g[1]-g[2],1,1);
    });
  }
  function sx(y){var s=(y-CY)/(208-CY);return 90+Math.round(Math.sin(s*Math.PI*1.2)*3);}
  function tige(){
    var y;
    for(y=CY+10;y<=208;y++){ctx.fillStyle=css(plus(VERT,-30));ctx.fillRect(sx(y)-1,y,3,1);ctx.fillStyle=css(plus(VERT,50));ctx.fillRect(sx(y)-1,y,1,1);}
    ell(sx(168)-9,166,9.5,3.8,-.5,plus(VERT,-60));ell(sx(168)-9,166,8.5,2.9,-.5,plus(VERT,20));
    ell(sx(186)+9,184,9.5,3.8,.5,plus(VERT,-60));ell(sx(186)+9,184,8.5,2.9,.5,plus(VERT,20));
  }
  function coeur(){
    var x,y,dx,dy;
    ell(CX,CY,14.5,14.5,0,[110,60,15]);ell(CX,CY,13,13,0,[255,196,40]);
    for(y=CY-13;y<=CY+13;y++)for(x=CX-13;x<=CX+13;x++){
      dx=x+.5-CX;dy=y+.5-CY;
      if(dx*dx+dy*dy<=169&&((x*7+y*13)%5===0)){ctx.fillStyle="rgb(214,140,20)";ctx.fillRect(x,y,1,1);}
    }
    ell(CX-4,CY-5,5,3,-.5,[255,232,130]);
  }

  /* ---------- état du jeu ---------- */
  var petales,chutes,poses,k,fin,minuteur=0;
  function nouvelle(){
    var i;
    petales=[];for(i=0;i<N;i++)petales.push({a:i*2*Math.PI/N-Math.PI/2,on:true});
    chutes=[];poses=[];k=0;fin=false;
    clearTimeout(minuteur);elV.hidden=true;
    elNb.textContent="0/"+N;elPh.textContent="Touche un pétale pour l’arracher.";
    dessiner();
  }
  function arracher(i){
    if(!ouvert||!petales||fin||i<0||!petales[i]||!petales[i].on)return;
    var p=petales[i],d=R0+LP/2,c=Math.cos(p.a),s=Math.sin(p.a),idx;
    p.on=false;k++;idx=(k-1)%PH.length;
    chutes.push({x:CX+c*d,y:CY+s*d,vx:c*22+(Math.random()-.5)*10,vy:s*14-20,ang:p.a,va:(Math.random()-.5)*5,col:idx<4?ROSE:BLEU,sol:SOL+4+Math.random()*14,s:Math.random()*6.28});
    elNb.textContent=k+"/"+N;elPh.textContent=PH[idx];
    if(k>=N){fin=true;minuteur=setTimeout(function(){
      elVt.textContent=PH[idx];elVx.textContent=FIN[idx];elV.hidden=false;if(window.abeilleReussite)abeilleReussite();if(window.abeilleSucces)abeilleSucces("petales",{});
      var b=$("pt-vbtn");if(b&&actif())b.focus();
    },1300);}
  }
  function auHasard(){if(!petales)return -1;var r=[];petales.forEach(function(p,i){if(p.on)r.push(i);});return r.length?r[Math.floor(Math.random()*r.length)]:-1;}
  function leplusProche(x,y){
    if(!petales)return -1;
    var b=-1,bd=1e9,d=R0+LP/2;
    petales.forEach(function(p,i){if(!p.on)return;var dx=x-(CX+Math.cos(p.a)*d),dy=y-(CY+Math.sin(p.a)*d),q=dx*dx+dy*dy;if(q<bd){bd=q;b=i;}});
    return b;
  }
  function maj(dt){
    var i,f;
    for(i=chutes.length-1;i>=0;i--){
      f=chutes[i];
      f.vy=Math.min(f.vy+130*dt,62);f.vx*=Math.max(0,1-1.3*dt);
      f.x+=(f.vx+(reduit?0:Math.sin(t*3+f.s)*14))*dt;f.y+=f.vy*dt;f.ang+=f.va*dt;
      if(f.y>=f.sol){poses.push({x:f.x,y:f.sol,ang:(Math.random()-.5)*.7,col:f.col});chutes.splice(i,1);}
    }
  }
  function dessiner(){
    var d=R0+LP/2;
    ctx.drawImage(fond,0,0);
    etoiles();herbe();tige();
    poses.forEach(function(p){petale(p.x,p.y,p.ang,p.col,.4);});
    petales.forEach(function(p,i){
      if(!p.on)return;
      var a=p.a+(reduit?0:Math.sin(t*1.4+i*.9)*.035);
      petale(CX+Math.cos(a)*d,CY+Math.sin(a)*d,a,LIME,1);
    });
    coeur();
    chutes.forEach(function(f){petale(f.x,f.y,f.ang,f.col,.9);});
  }

  /* ---------- commandes ---------- */
  function actif(){return location.hash==="#petales";}
  cv.addEventListener("click",function(e){
    if(!ouvert||fin)return;
    var r=cv.getBoundingClientRect();
    arracher(leplusProche((e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H));
  });
  cv.addEventListener("keydown",function(e){
    if(e.key===" "||e.key==="Enter"){e.preventDefault();arracher(auHasard());}
  });
  $("pt-arracher").addEventListener("click",function(){arracher(auHasard());});
  $("pt-recom").addEventListener("click",function(){if(ouvert)nouvelle();});
  $("pt-vbtn").addEventListener("click",function(){if(ouvert)nouvelle();});
  document.addEventListener("keydown",function(e){
    if(!actif()||!ouvert||e.ctrlKey||e.metaKey||e.altKey)return;
    var a=document.activeElement;
    if(a&&a!==document.body&&a!==cv&&a.closest&&a.closest("input,textarea,select,button,a,[contenteditable]"))return;
    if(e.key==="r"||e.key==="R"){e.preventDefault();nouvelle();}
    else if((e.key===" "||e.key==="Enter")&&(!a||a===document.body)){e.preventDefault();arracher(auHasard());}
  });

  /* ---------- boucle : tourne seulement quand la page est visible ---------- */
  var raf=0,dernier=0;
  function frame(now){
    raf=0;
    if(!actif()||document.hidden)return;
    var dt=Math.min(.05,(now-dernier)/1000);dernier=now;t+=dt;
    maj(dt);dessiner();
    raf=requestAnimationFrame(frame);
  }
  function demarrer(){if(raf||!ouvert)return;dernier=performance.now();raf=requestAnimationFrame(frame);}
  /* la page n’existe qu’une fois la case 2 ouverte (2 décembre, minuit) : sinon retour au calendrier */
  var ouvert=false;
  function verifier(){
    if(!window.caseOuverte)return;
    window.caseOuverte(2).then(function(o){
      if(o){if(!ouvert||!petales)nouvelle();ouvert=true;if(actif())demarrer();}
      else{ouvert=false;if(actif())location.hash="#a-venir";}
    });
  }
  window.addEventListener("hashchange",function(){if(actif())verifier();});
  document.addEventListener("visibilitychange",function(){if(actif()&&!document.hidden)demarrer();});
  verifier();
})();
/* Animation de réussite : l’abeille du site traverse l’écran en brillant (appelée par chaque jeu à la victoire) */
(function(){
  var reduit=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,enCours=null;
  window.abeilleReussite=function(){
    if(enCours){clearTimeout(enCours._t);enCours.remove();}
    var el=document.createElement("div"),h=document.createElement("div"),src=(document.querySelector("#transition .bee")||{}).src,b;
    el.className="reussite"+(reduit?" rb-calme":"");el.setAttribute("aria-hidden","true");
    h.className="rb-halo";el.appendChild(h);
    if(src){b=document.createElement("img");b.src=src;b.alt="";}else{b=document.createElement("span");b.textContent="🐝";}
    b.className="rb-bee";el.appendChild(b);
    if(!reduit)for(var i=0;i<16;i++){
      var a=i/16*2*Math.PI+Math.random()*.4,d=5+Math.random()*7,e=document.createElement("i");
      e.textContent="✦";
      e.style.setProperty("--dx",(Math.cos(a)*d).toFixed(1)+"rem");e.style.setProperty("--dy",(Math.sin(a)*d).toFixed(1)+"rem");
      e.style.animationDelay=(1.2+Math.random()*.4).toFixed(2)+"s";
      el.appendChild(e);
    }
    document.body.appendChild(el);enCours=el;
    el._t=setTimeout(function(){el.remove();if(enCours===el)enCours=null;},reduit?2000:3100);
  };
})();
/* MielMory : retrouve les paires de la ruche (12 images, 6 à 12 paires selon le niveau). Record par niveau gardé sur l’appareil. */
(function(){
  var sec=document.getElementById("memory");if(!sec)return;
  var $=function(i){return document.getElementById(i);};
  var elG=$("mm-grille"),elC=$("mm-coups"),elP=$("mm-paires"),elB=$("mm-best"),elV=$("mm-voile"),elVx=$("mm-vtexte"),elS=$("mm-statut");
  var NIV={facile:{p:6,nom:"Facile"},moyen:{p:8,nom:"Moyen"},difficile:{p:12,nom:"Difficile"}},CN="abeille-memory-niveau",CR="abeille-memory-record",niveau="moyen",
      reduit=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cartes=[],ouvertes=[],verrou=false,fini=false,coups=0,trouvees=0,timers=[],record={};
  function V(c){return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">'+c+'</svg>';}
  var F='<path transform="translate(32 33) scale(.9)@" d="M0 0C-14 -10 -13 -25 0 -16C13 -25 14 -10 0 0Z"/>';
  var IC=[
    {n:"trèfle",h:V('<g fill="#2f7a52" stroke="#1f4d3a" stroke-width="2" stroke-linejoin="round">'+F.replace("@","")+F.replace("@"," rotate(120)")+F.replace("@"," rotate(240)")+'</g><path d="M32 33Q31 47 37 58" fill="none" stroke="#1f4d3a" stroke-width="3.5" stroke-linecap="round"/>')},
    {n:"abeille",sprite:"abeille",h:V('<circle cx="32" cy="32" r="14" fill="#f7dc5b" stroke="#142b05" stroke-width="2.5"/>')},
    {n:"fleur",sprite:"fleur",h:V('<circle cx="32" cy="32" r="14" fill="#f4a6b8" stroke="#142b05" stroke-width="2.5"/>')},
    {n:"pot de miel",h:V('<rect x="17" y="22" width="30" height="32" rx="8" fill="#f7c531" stroke="#142b05" stroke-width="2.5"/><rect x="19" y="13" width="26" height="10" rx="3" fill="#d16fd6" stroke="#142b05" stroke-width="2.5"/><rect x="22" y="31" width="20" height="13" rx="3" fill="#f3f4e7" stroke="#142b05" stroke-width="2"/><path d="M28 37.5h8" stroke="#142b05" stroke-width="2.5" stroke-linecap="round"/>')},
    {n:"alvéole",h:V('<polygon points="32,8 52.8,20 52.8,44 32,56 11.2,44 11.2,20" fill="#f7c531" stroke="#142b05" stroke-width="2.5" stroke-linejoin="round"/><polygon points="32,20 42.4,26 42.4,38 32,44 21.6,38 21.6,26" fill="#f7dc5b" stroke="#142b05" stroke-width="2" stroke-linejoin="round"/>')},
    {n:"cœur",h:V('<path d="M32 54C10 38 8 22 20 15C27 11 32 16 32 20C32 16 37 11 44 15C56 22 54 38 32 54Z" fill="#f4a6b8" stroke="#142b05" stroke-width="2.5" stroke-linejoin="round"/>')},
    {n:"soleil",h:V('<g stroke="#e8a200" stroke-width="4" stroke-linecap="round"><path d="M50 32h8M44.7 44.7l5.7 5.7M32 50v8M19.3 44.7l-5.7 5.7M14 32H6M19.3 19.3l-5.7-5.7M32 14V6M44.7 19.3l5.7-5.7"/></g><circle cx="32" cy="32" r="13" fill="#f7dc5b" stroke="#142b05" stroke-width="2.5"/>')},
    {n:"note de musique",h:V('<ellipse cx="24" cy="46" rx="9" ry="7" fill="#d16fd6" stroke="#142b05" stroke-width="2.5" transform="rotate(-20 24 46)"/><path d="M32 45V13" stroke="#142b05" stroke-width="3" stroke-linecap="round"/><path d="M32 13l17 7v11l-17-7z" fill="#d16fd6" stroke="#142b05" stroke-width="2.5" stroke-linejoin="round"/>')},
    {n:"étoile",h:V('<polygon points="32,10 37.88,25.91 54.82,26.58 41.51,37.09 46.11,53.42 32,44 17.89,53.42 22.49,37.09 9.18,26.58 26.12,25.91" fill="#f7dc5b" stroke="#142b05" stroke-width="2.5" stroke-linejoin="round"/>')},
    {n:"enveloppe",h:V('<rect x="8" y="16" width="48" height="34" rx="5" fill="#ffffff" stroke="#142b05" stroke-width="2.5"/><path d="M9 18l23 18 23-18" fill="none" stroke="#142b05" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="36" r="5" fill="#f4a6b8" stroke="#142b05" stroke-width="2"/>')},
    {n:"goutte de miel",h:V('<path d="M32 8C32 8 15 28 15 40a17 17 0 0 0 34 0C49 28 32 8 32 8Z" fill="#f7c531" stroke="#142b05" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 38a8 8 0 0 0 5 8" fill="none" stroke="#fff6a8" stroke-width="3" stroke-linecap="round"/>')},
    {n:"feuille",h:V('<path d="M12 52C12 26 28 10 54 10C54 36 40 54 12 52Z" fill="#2f7a52" stroke="#1f4d3a" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 52C26 38 38 26 50 14" fill="none" stroke="#1f4d3a" stroke-width="2.5" stroke-linecap="round"/>')}
  ];
  /* L’abeille et la fleur sont celles du site (comme dans La Ruche) ; si elles manquent, on garde les dessins simples ci-dessus */
  function spriteHtml(k){
    var src="";
    if(k==="abeille"){var b=document.querySelector("#transition .bee");src=b&&b.src||"";}
    else{
      var f=document.querySelector("#transition .fleur svg");
      if(f){var c=f.cloneNode(true);c.setAttribute("xmlns","http://www.w3.org/2000/svg");c.setAttribute("width","228");c.setAttribute("height","228");c.removeAttribute("focusable");
        try{src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(c));}catch(e){}}
    }
    return src?'<img src="'+src+'" alt="" draggable="false">':"";
  }
  function actif(){return location.hash==="#memory";}
  function melanger(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
  function tempo(f,ms){var t=setTimeout(function(){var k=timers.indexOf(t);if(k>=0)timers.splice(k,1);f();},ms);timers.push(t);}
  function vider(){timers.forEach(clearTimeout);timers=[];}
  function dire(t){elS.textContent=t;}
  try{record=JSON.parse(localStorage.getItem(CR)||"{}")||{};}catch(e){record={};}
  function majBest(){elB.textContent=record[niveau]?record[niveau]:"–";}
  function majPaires(){elP.textContent=trouvees+"/"+NIV[niveau].p;}
  function nom(i){return IC[cartes[i].k].n;}
  function montrer(i){var c=cartes[i];c.v=true;c.el.classList.add("v");c.el.setAttribute("aria-label","Carte "+(i+1)+" : "+nom(i));}
  function cacher(i){var c=cartes[i];c.v=false;c.el.classList.remove("v");c.el.setAttribute("aria-label","Carte "+(i+1)+", cachée");}

  function gagner(){
    fini=true;
    var neuf=!record[niveau]||coups<record[niveau];
    if(neuf){record[niveau]=coups;try{localStorage.setItem(CR,JSON.stringify(record));}catch(e){}majBest();}
    elVx.textContent="Tu as trouvé les "+NIV[niveau].p+" paires en "+coups+" coups."+(neuf?" Nouveau record !":"");
    dire("Bravo, toutes les paires sont trouvées en "+coups+" coups.");
    elV.hidden=false;
    if(window.abeilleReussite)abeilleReussite();
    if(window.abeilleSucces)abeilleSucces("memory",{niveau:niveau,coups:coups,paires:NIV[niveau].p});
    $("mm-vbtn").focus({preventScroll:true});
  }

  function toucher(i){
    var c=cartes[i];
    if(!c||fini||verrou||c.v)return;
    montrer(i);ouvertes.push(i);
    if(ouvertes.length<2)return;
    coups++;elC.textContent=coups;verrou=true;
    var a=ouvertes[0],b=ouvertes[1];
    if(cartes[a].k===cartes[b].k){
      tempo(function(){
        [a,b].forEach(function(x){cartes[x].el.classList.add("t");cartes[x].el.setAttribute("aria-label","Carte "+(x+1)+" : "+nom(x)+" (paire trouvée)");});
        trouvees++;majPaires();ouvertes=[];verrou=false;
        dire("Paire trouvée : "+nom(a)+".");
        if(trouvees===NIV[niveau].p)gagner();
      },reduit?150:450);
    }else{
      tempo(function(){cacher(a);cacher(b);ouvertes=[];verrou=false;dire("Pas de paire.");},reduit?700:950);
    }
  }

  function nouvelle(){
    vider();
    var p=NIV[niveau].p,k,i,tab=[],choix=[];
    cartes=[];ouvertes=[];verrou=false;fini=false;coups=0;trouvees=0;
    elC.textContent="0";majPaires();majBest();elV.hidden=true;dire("");
    for(k=0;k<IC.length;k++)choix.push(k);
    choix=melanger(choix).slice(0,p);
    choix.forEach(function(x){tab.push(x,x);});
    tab=melanger(tab);
    elG.innerHTML="";
    tab.forEach(function(x,idx){
      var el=document.createElement("button"),ic=IC[x],h=(ic.sprite&&spriteHtml(ic.sprite))||ic.h;
      el.type="button";el.className="mm-carte";
      el.setAttribute("aria-label","Carte "+(idx+1)+", cachée");
      el.innerHTML='<span class="mm-in"><span class="mm-f mm-dos"></span><span class="mm-f mm-face">'+h+'</span></span>';
      el.addEventListener("click",function(){toucher(idx);});
      elG.appendChild(el);
      cartes.push({k:x,el:el,v:false});
    });
  }

  elG.addEventListener("keydown",function(e){
    var i=cartes.findIndex(function(c){return c.el===document.activeElement;}),n=cartes.length,j=-1;
    if(i<0)return;
    if(e.key==="ArrowRight")j=Math.min(n-1,i+1);
    else if(e.key==="ArrowLeft")j=Math.max(0,i-1);
    else if(e.key==="ArrowDown")j=Math.min(n-1,i+4);
    else if(e.key==="ArrowUp")j=Math.max(0,i-4);
    else if(e.key==="Home")j=0;
    else if(e.key==="End")j=n-1;
    if(j>=0){e.preventDefault();cartes[j].el.focus();}
  });
  $("mm-nouv").addEventListener("click",nouvelle);
  $("mm-vbtn").addEventListener("click",nouvelle);

  /* Menu déroulant du niveau (même fonctionnement que Miel Fléché) */
  var btnNiv=$("mm-niveau-btn"),listeNiv=$("mm-niveau-liste"),labNiv=$("mm-niveau-label"),options=[].slice.call(listeNiv.children);
  function menu(ouvert){listeNiv.hidden=!ouvert;btnNiv.setAttribute("aria-expanded",ouvert?"true":"false");}
  function setNiveau(v){
    niveau=v;labNiv.textContent=NIV[v].nom;btnNiv.setAttribute("aria-label","Niveau : "+NIV[v].nom+" ("+NIV[v].p+" paires)");
    options.forEach(function(li){li.setAttribute("aria-selected",li.dataset.v===v?"true":"false");});
  }
  function ouvrirMenu(){menu(true);var c=listeNiv.querySelector('[aria-selected="true"]');if(c)c.focus();}
  function choisirNiveau(li){
    menu(false);btnNiv.focus();
    if(li.dataset.v!==niveau){setNiveau(li.dataset.v);try{localStorage.setItem(CN,niveau);}catch(e){}nouvelle();}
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
  document.addEventListener("click",function(e){if(!e.target.closest("#mm-menu"))menu(false);});
  try{var nv=localStorage.getItem(CN);if(NIV[nv])setNiveau(nv);}catch(e){}

  /* À chaque arrivée sur la page, une nouvelle partie ; les minuteries s’arrêtent quand on part */
  window.addEventListener("hashchange",function(){if(actif())nouvelle();else vider();});
  if(actif())nouvelle();
})();
/* Bzzz en vol : l’abeille (celle du site) bat des ailes entre les ronces et butine les fleurs. Le record est gardé sur l’appareil. */
(function(){
  var sec=document.getElementById("bzzz-en-vol");if(!sec)return;
  var cv=document.getElementById("bv-cv"),cx=cv.getContext("2d"),plateau=sec.querySelector(".sn-plateau"),
      voile=document.getElementById("bv-voile"),vTitre=document.getElementById("bv-titre"),vTexte=document.getElementById("bv-texte"),bouton=document.getElementById("bv-btn"),
      elScore=document.getElementById("bv-score"),elBest=document.getElementById("bv-best"),elVit=document.getElementById("bv-vit");
  /* Le monde fait 300 × 400 unités, quelle que soit la taille de l’écran */
  var WW=300,HH=400,SOL=26,BX=84,BR=13,LARG=40,ECART=185,TROU0=140,TROUMIN=110,
      GRAV=1150,SAUT=-330,VX0=100,VXMAX=230,CLE="abeille-bzzz-record",
      reduit=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var s=1,d=1,raf=0,etat="pret",y,vy,vx,obs,score,best=0,tPrev=0,dist=0,tFin=-1e9,tChute=0,nouveau=false,ink="20,43,5",tCoul=-1e9,tAile=-1e9,tVit=-1e9,palier=0;

  /* Sprites : l’abeille et la fleur déjà présentes dans le site (comme dans La Ruche) */
  var imgAbeille=new Image(),imgFleur=new Image();
  var srcAb=document.querySelector("#transition .bee"),svgFl=document.querySelector("#transition .fleur svg");
  imgAbeille.onload=imgFleur.onload=function(){if(actif())dessiner(performance.now());};
  if(srcAb)imgAbeille.src=srcAb.src;
  document.addEventListener("abeille:change",function(e){imgAbeille.src=e.detail.src;if(actif())dessiner(performance.now());});
  if(svgFl){
    var c=svgFl.cloneNode(true);
    c.setAttribute("xmlns","http://www.w3.org/2000/svg");c.setAttribute("width","228");c.setAttribute("height","228");c.removeAttribute("focusable");
    imgFleur.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(c));
  }
  function pret(im){return im.complete&&im.naturalWidth>0;}
  function actif(){return location.hash==="#bzzz-en-vol";}

  try{best=parseInt(localStorage.getItem(CLE),10)||0;}catch(e){}
  elBest.textContent=best;

  /* Pseudo et classement : partagé entre tous les visiteurs (table Supabase « scores_bzzz »), avec copie locale en secours. Le pseudo est le même que dans La Ruche. */
  var SB="https://tsdilkupupyrmihbaqgm.supabase.co/rest/v1/scores_bzzz",
      SB_CLE="sb_publishable_orPfv1AkysgjGulNNSTREQ_Q1LFCo-4",
      CLE_PSEUDO="abeille-pseudo",CLE_SCORES="abeille-bzzz-scores",MAX=10,PAR_DEFAUT="Abeille",
      inPseudo=document.getElementById("bv-pseudo"),elListe=document.getElementById("bv-liste"),
      elVide=document.getElementById("bv-vide"),elNote=document.getElementById("bv-note"),
      scores=[],liste=[],dernier=null,enLigne=true,partie=0;
  function nettoyer(v){return String(v||"").replace(/\s+/g," ").trim().slice(0,16);}
  function pseudo(){return nettoyer(inPseudo.value)||PAR_DEFAUT;}
  try{inPseudo.value=nettoyer(localStorage.getItem(CLE_PSEUDO));}catch(e){}
  function sauverPseudo(){try{localStorage.setItem(CLE_PSEUDO,nettoyer(inPseudo.value));}catch(e){}}
  try{
    var brut=JSON.parse(localStorage.getItem(CLE_SCORES)||"[]");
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
      pt.className="sn-pts";pt.textContent=x.s+(x.s>1?" fleurs":" fleur");
      if(dernier!==null&&x.k===dernier)li.className="moi";
      li.appendChild(r);li.appendChild(n);li.appendChild(pt);elListe.appendChild(li);
    });
    elVide.hidden=liste.length>0;
    elNote.textContent=enLigne?"Classement partagé entre tous les visiteurs. Les pseudos et les scores sont publics."
      :"Classement en ligne indisponible pour le moment : ces scores sont gardés sur cet appareil.";
  }
  function charger(){
    return requete("?select=id,pseudo,score,created_at&order=score.desc,created_at.asc&limit="+MAX).then(function(a){
      liste=a.map(function(x){return {p:String(x.pseudo),s:x.score,t:Date.parse(x.created_at)||0,k:x.id};});
      enLigne=true;afficher();
    },function(){enLigne=false;liste=scores;afficher();});
  }
  function annoncer(rang,numero){
    if(rang&&numero===partie&&etat==="fin")vTexte.textContent+=" Tu es n°"+rang+" au classement.";
  }
  function enregistrer(pts,nom,numero){
    if(pts<=0)return;
    var e={p:nom,s:pts,t:Date.now(),k:Date.now()};
    scores.push(e);
    scores.sort(function(a,b){return (b.s-a.s)||(a.t-b.t);});
    scores=scores.slice(0,MAX);
    try{localStorage.setItem(CLE_SCORES,JSON.stringify(scores));}catch(err){}
    requete("?select=id",JSON.stringify({pseudo:nom,score:pts})).then(function(a){
      var id=a&&a[0]?a[0].id:null;dernier=id;
      return charger().then(function(){
        for(var i=0;i<liste.length;i++)if(liste[i].k===id){annoncer(i+1,numero);break;}
      });
    },function(){
      enLigne=false;dernier=e.k;liste=scores;afficher();annoncer(scores.indexOf(e)+1,numero);
    });
  }
  inPseudo.addEventListener("input",sauverPseudo);
  inPseudo.addEventListener("change",function(){inPseudo.value=nettoyer(inPseudo.value);sauverPseudo();});
  inPseudo.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();inPseudo.blur();}});
  inPseudo.addEventListener("focus",function(){pauser();});
  liste=scores;afficher();charger();

  function montrerVoile(titre,texte,label){vTitre.textContent=titre;vTexte.textContent=texte;bouton.textContent=label;voile.hidden=false;}
  function trou(){return Math.max(TROUMIN,TROU0-score*1.5);}
  function ajouterObstacle(x,cyPrec){
    var t=trou(),mini=t/2+34,maxi=HH-SOL-t/2-34,cy=mini+Math.random()*(maxi-mini);
    if(cyPrec!=null)cy=Math.max(mini,Math.min(maxi,Math.max(cyPrec-110,Math.min(cyPrec+110,cy))));   /* deux portes consécutives restent atteignables */
    obs.push({x:x,cy:cy,t:t,fy:cy+(Math.random()-.5)*t*.5,f:true});
  }
  function reset(){
    y=HH*.45;vy=0;vx=VX0;score=0;dist=0;obs=[];nouveau=false;palier=0;tVit=-1e9;elVit.textContent="×1,0";
    ajouterObstacle(WW+90,null);
    elScore.textContent="0";etat="pret";
    montrerVoile("Prête à voler ?","Touche le jeu pour battre des ailes. Évite les ronces et butine les fleurs.","Jouer");
    planifier();
  }
  function commencer(){
    if(etat==="fin")reset();
    etat="jeu";voile.hidden=true;vy=SAUT;tAile=performance.now();tPrev=performance.now();planifier();
  }
  function battre(){
    if(etat==="jeu"){vy=SAUT;tAile=performance.now();}
    else if(etat==="pret"||(etat==="fin"&&performance.now()-tFin>600))commencer();
    else if(etat==="pause")reprendre();
  }
  function pauser(){
    if(etat!=="jeu")return;
    etat="pause";montrerVoile("Pause","L’abeille t’attend.","Reprendre");dessiner(performance.now());
  }
  function reprendre(){
    if(etat!=="pause")return;
    etat="jeu";voile.hidden=true;tPrev=performance.now();planifier();
  }
  function finir(){
    etat="fin";tFin=performance.now();
    if(score>best){best=score;nouveau=true;try{localStorage.setItem(CLE,String(best));}catch(e){}elBest.textContent=best;}
    var texte=score>0?"Tu as butiné "+score+(score>1?" fleurs.":" fleur."):"Aucune fleur butinée cette fois.";
    if(nouveau)texte+=" Nouveau record !";
    if(score>0)texte+=" Vitesse atteinte : "+elVit.textContent+".";
    var numero=++partie;enregistrer(score,pseudo(),numero);
    montrerVoile("Bzzz… aïe !",texte,"Rejouer");
    if(nouveau&&window.abeilleReussite)abeilleReussite();
    if(window.abeilleSucces)abeilleSucces("bzzz",{score:score});
    bouton.focus({preventScroll:true});
    dessiner(performance.now());
  }

  /* Un cercle (l’abeille) touche-t-il un rectangle (une tige) ? */
  function touche(cxp,cyp,r,rx,ry,rw,rh){
    var nx=Math.max(rx,Math.min(cxp,rx+rw)),ny=Math.max(ry,Math.min(cyp,ry+rh)),dx=cxp-nx,dy=cyp-ny;
    return dx*dx+dy*dy<r*r;
  }
  /* Vitesse progressive : elle monte vite au début, puis de plus en plus doucement vers le maximum ; l’écart entre les ronces s’élargit un peu avec elle */
  function vitesse(n){return VX0+(VXMAX-VX0)*(1-Math.exp(-n/22));}
  function ecart(){return ECART+(vx-VX0)*.9;}
  function majVitesse(){
    var m=vx/VX0,txt="×"+m.toFixed(1).replace(".",",");
    if(elVit.textContent!==txt)elVit.textContent=txt;
    var p=Math.floor((m-1)*5+.0001);
    if(p>palier){palier=p;tVit=performance.now();}
  }
  function majJeu(dt){
    var i,o,r=BR*.78,fin=false;
    vx=vitesse(score);majVitesse();
    vy+=GRAV*dt;y+=vy*dt;dist+=vx*dt;
    if(y<BR){y=BR;if(vy<0)vy=0;}
    for(i=0;i<obs.length;i++)obs[i].x-=vx*dt;
    var ec=ecart();while(obs[obs.length-1].x<WW+ec)ajouterObstacle(obs[obs.length-1].x+ec,obs[obs.length-1].cy);
    while(obs.length&&obs[0].x+LARG<-10)obs.shift();
    if(y+r>HH-SOL)fin=true;
    for(i=0;i<obs.length&&!fin;i++){
      o=obs[i];
      if(o.x>BX+BR+4||o.x+LARG<BX-BR-4)continue;
      if(touche(BX,y,r,o.x,-10,LARG,o.cy-o.t/2+10)||touche(BX,y,r,o.x,o.cy+o.t/2,LARG,HH))fin=true;
      else if(o.f){
        var dx=BX-(o.x+LARG/2),dy=y-o.fy;
        if(dx*dx+dy*dy<(BR+13)*(BR+13)){o.f=false;score++;elScore.textContent=score;}
      }
    }
    if(fin){etat="chute";tChute=performance.now();vy=Math.max(vy,60);}
  }
  function majChute(dt,t){
    vy+=GRAV*dt;y+=vy*dt;
    if(y>HH-SOL-BR*.6){y=HH-SOL-BR*.6;finir();}
    else if(t-tChute>900)finir();
  }

  /* Dessin */
  function couleurs(t){
    if(t-tCoul<500)return;tCoul=t;
    var v=getComputedStyle(document.documentElement).getPropertyValue("--ink").trim().replace("#","");
    if(v.length===6)ink=parseInt(v.slice(0,2),16)+","+parseInt(v.slice(2,4),16)+","+parseInt(v.slice(4,6),16);
  }
  function rect(x,y0,w,h,r){
    r=Math.min(r,w/2,h/2);
    cx.beginPath();cx.moveTo(x+r,y0);cx.arcTo(x+w,y0,x+w,y0+h,r);cx.arcTo(x+w,y0+h,x,y0+h,r);cx.arcTo(x,y0+h,x,y0,r);cx.arcTo(x,y0,x+w,y0,r);cx.closePath();
  }
  function tige(x,y0,h,versHaut){   /* h = longueur visible ; versHaut : la tige pend du plafond */
    var bas=versHaut?y0+h:y0,k;
    cx.fillStyle="#2f7a52";cx.strokeStyle="#1f4d3a";cx.lineWidth=2;
    rect(x,y0,LARG,h,9);cx.fill();cx.stroke();
    cx.fillStyle="rgba(255,255,255,.18)";rect(x+7,y0+(versHaut?0:10),5,Math.max(0,h-10),2.5);cx.fill();
    cx.fillStyle="#1f4d3a";   /* épines sur les côtés */
    for(k=0;k<8;k++){
      var py=(versHaut?bas-28-k*36:bas+28+k*36);
      if(versHaut?py<6:py>HH-SOL-6)break;
      cx.beginPath();cx.moveTo(x,py-6);cx.lineTo(x-8,py);cx.lineTo(x,py+6);cx.closePath();cx.fill();
      cx.beginPath();cx.moveTo(x+LARG,py+12-6);cx.lineTo(x+LARG+8,py+12);cx.lineTo(x+LARG,py+12+6);cx.closePath();cx.fill();
    }
  }
  function dessiner(t){
    if(!s)return;
    couleurs(t);
    var i,o,x,yy,a;
    cx.clearRect(0,0,WW,HH);
    cx.fillStyle="rgba("+ink+",.025)";cx.fillRect(0,0,WW,HH);

    /* alvéoles en fond, qui défilent doucement */
    var R=24,w=Math.sqrt(3)*R,h=1.5*R,off=reduit?0:(dist*.25)%(w);
    cx.strokeStyle="rgba("+ink+",.07)";cx.lineWidth=1;cx.beginPath();
    for(var r=-1;r*h<HH+R;r++)for(var c=-1;c*w-off<WW+w;c++){
      x=c*w-off+((r&1)?w/2:0);yy=r*h;
      cx.moveTo(x-w/2,yy-R/2);cx.lineTo(x,yy-R);cx.lineTo(x+w/2,yy-R/2);cx.lineTo(x+w/2,yy+R/2);
    }
    cx.stroke();

    /* tiges et fleurs */
    for(i=0;i<obs.length;i++){
      o=obs[i];
      tige(o.x,-12,o.cy-o.t/2+12,true);
      tige(o.x,o.cy+o.t/2,HH-SOL-(o.cy+o.t/2)+12,false);
      if(o.f){
        var fs=30*(reduit?1:1+.07*Math.sin(t/260+i)),fx=o.x+LARG/2;
        cx.save();cx.shadowColor="rgba(20,43,5,.35)";cx.shadowBlur=5;cx.shadowOffsetY=2;
        if(pret(imgFleur))cx.drawImage(imgFleur,fx-fs/2,o.fy-fs/2,fs,fs);
        else{cx.fillStyle="#f4a6b8";cx.beginPath();cx.arc(fx,o.fy,fs*.4,0,6.2832);cx.fill();}
        cx.restore();
      }
    }

    /* sol : de l’herbe qui défile */
    cx.fillStyle="#2f7a52";cx.fillRect(0,HH-SOL,WW,SOL);
    cx.fillStyle="#1f4d3a";cx.fillRect(0,HH-SOL,WW,3);
    var gx=reduit?0:(dist%18);
    cx.fillStyle="rgba(255,255,255,.18)";
    for(x=-gx;x<WW+18;x+=18){cx.beginPath();cx.moveTo(x,HH-SOL+3);cx.lineTo(x+4,HH-SOL+11);cx.lineTo(x+8,HH-SOL+3);cx.closePath();cx.fill();}

    /* l’abeille : tournée vers la droite, elle s’incline selon sa vitesse */
    a=Math.max(-.5,Math.min(.9,vy/520));
    var bw=46,bh=bw*274/360,ail=(!reduit&&etat==="jeu"&&t-tAile<160)?1+.07*Math.sin(t/22):1;
    cx.save();cx.translate(BX,y);cx.rotate(etat==="chute"?Math.min(1.4,a+.4):a);cx.scale(-1,ail);
    cx.shadowColor="rgba(20,43,5,.3)";cx.shadowBlur=6;cx.shadowOffsetY=3;
    if(pret(imgAbeille))cx.drawImage(imgAbeille,-bw/2,-bh/2,bw,bh);
    else{cx.fillStyle="#f7dc5b";cx.beginPath();cx.arc(0,0,BR,0,6.2832);cx.fill();}
    cx.restore();

    /* annonce brève à chaque palier de vitesse */
    if(!reduit&&etat==="jeu"&&t-tVit<1100){
      var al=1-(t-tVit)/1100;
      cx.save();cx.globalAlpha=Math.max(0,Math.min(1,al*1.6));cx.font="700 15px Poppins,Arial,sans-serif";cx.textAlign="center";cx.fillStyle="rgb("+ink+")";
      cx.fillText("Plus vite ! "+elVit.textContent,WW/2,46-(1-al)*14);cx.restore();
    }
  }

  function taille(){
    d=Math.min(window.devicePixelRatio||1,2);
    var w=cv.clientWidth;if(!w){s=0;return;}
    s=w/WW;cv.width=Math.round(w*d);cv.height=Math.round(w*HH/WW*d);cx.setTransform(d*s,0,0,d*s,0,0);
    dessiner(performance.now());
  }
  function planifier(){if(!raf)raf=requestAnimationFrame(boucle);}
  function boucle(t){
    raf=0;
    if(!actif())return;
    var dt=Math.min(.033,Math.max(0,(t-tPrev)/1000));tPrev=t;
    if(etat==="jeu")majJeu(dt);else if(etat==="chute")majChute(dt,t);
    dessiner(t);
    if(etat==="jeu"||etat==="chute")planifier();
  }

  /* Entrées : clavier */
  document.addEventListener("keydown",function(e){
    if(!actif()||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.target&&e.target.closest&&e.target.closest("input"))return;   /* saisie du pseudo : ne pas piloter l’abeille */
    var k=e.key.length===1?e.key.toLowerCase():e.key,surBouton=e.target.closest&&e.target.closest("button,a,[role=option]");
    if(k==="ArrowUp"||k==="z"||k==="w"){if(!surBouton||etat==="jeu"){e.preventDefault();if(!e.repeat)battre();}return;}
    if(k==="p"||k==="Escape"){if(etat==="jeu"){e.preventDefault();pauser();}else if(etat==="pause"&&k==="p"){e.preventDefault();reprendre();}return;}
    if(surBouton)return;   /* Espace / Entrée sur un bouton : le bouton s’en charge */
    if(k===" "||k==="Spacebar"){e.preventDefault();if(!e.repeat)battre();}
    else if(k==="Enter"&&etat!=="jeu"){e.preventDefault();battre();}
  });
  bouton.addEventListener("click",function(){
    if(etat==="pause")reprendre();
    else if(etat==="pret"||(etat==="fin"&&performance.now()-tFin>500))commencer();
  });

  /* Entrées : toucher ou cliquer sur le jeu */
  plateau.addEventListener("pointerdown",function(e){
    if(e.target.closest("button"))return;
    if(etat==="jeu"){e.preventDefault();battre();}
  });

  /* Cycle de vie : le jeu repart à zéro à chaque arrivée et se met en pause si l’onglet est masqué */
  document.addEventListener("visibilitychange",function(){if(document.hidden)pauser();});
  window.addEventListener("hashchange",function(){if(actif()){try{inPseudo.value=nettoyer(localStorage.getItem(CLE_PSEUDO));}catch(e){}reset();taille();charger();}else if(etat==="jeu")etat="pause";});
  if(window.ResizeObserver)new ResizeObserver(taille).observe(cv);else window.addEventListener("resize",taille);
  reset();taille();
})();
