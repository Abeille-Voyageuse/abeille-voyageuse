/* Case 18 du calendrier de l’Avent : rami français contre Chuchuque, Jack et Pascal.
   Règles : 2 paquets de 52 cartes (+ 4 jokers en option), 13 cartes chacun, on pioche puis on défausse.
   Ouverture : 51 points minimum en une fois, avec au moins une tierce franche (suite d’au moins 3 cartes SANS joker)
   OU un brelan / carré SANS joker (l’un des deux suffit, pas besoin des deux).
   Compléter un jeu posé n’est possible qu’une fois qu’on a soi-même ouvert. Premier qui n’a plus de cartes : manche gagnée.
   Si Inès gagne, la surprise est débloquée. Après DEFAITES_POUR_ATTENDRIR défaites, elle est offerte quand même.
   Sauvegarde sur l’appareil : partie en cours, nombre de défaites, surprise débloquée, son activé ou non.
   Le tour d’un adversaire est d’abord calculé en entier, puis « rejoué » étape par étape (il pioche, pose, complète, défausse)
   avec des cartes qui volent, des sons et des pauses : la partie sauvegardée reste toujours celle du début du tour.
   L’ouverture de la case (date, clic) est gérée par js/jeux/miel-fleche.js, comme pour les autres cases. */
(function(){
  var sec=document.getElementById("rami");
  if(!sec)return;
  var NUMERO_CASE=18,SEUIL=51,DEFAITES_POUR_ATTENDRIR=3;
  /* La surprise : à REMPLACER par la vraie. « lien » est facultatif (ex. "pj/surprise.pdf" ou une adresse web). */
  var SURPRISE={titre:"Ta surprise",texte:"À remplacer par le texte de la surprise.",lien:"",lienTexte:"Ouvrir ma surprise"};
  var JOUEURS=[
    {nom:"Inès"},
    {nom:"Chuchuque",img:"img/rami/chuchuque.webp"},
    {nom:"Jack",img:"img/rami/jack.webp"},
    {nom:"Pascal",img:"img/rami/pascal.webp"}
  ];
  var CLE_PARTIE="rami-partie",CLE_DEF="rami-defaites",CLE_SURP="rami-surprise",CLE_JOK="rami-jokers",CLE_SON="rami-son",CLE_MODE="rami-mode",CLE_CUMUL="rami-cumul";
  var SUITS=["♠","♥","♦","♣"],NOMS=["","A","2","3","4","5","6","7","8","9","10","V","D","R"];

  function $(i){return document.getElementById(i);}
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
  function lire(c,d){try{var v=JSON.parse(localStorage.getItem(c));return v==null?d:v;}catch(e){return d;}}
  function ecrire(c,v){try{localStorage.setItem(c,JSON.stringify(v));}catch(e){}}
  function actif(){return location.hash==="#rami";}
  /* Venue de l’onglet Jeux : pas de surprise (ni affichée, ni débloquée). */
  function libre(){return !!(window.origineJeu&&window.origineJeu());}
  function au(t){return t[Math.floor(Math.random()*t.length)];}
  function nomPos(v){return v===14?"A":NOMS[v];}
  function clone(o){return JSON.parse(JSON.stringify(o));}
  var REDUIT=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  var zAccueil=$("rm-accueil"),zJeu=$("rm-jeu"),zAdv=$("rm-adv"),zStock=$("rm-stock"),zDef=$("rm-def"),zMsg=$("rm-msg"),
      zTable=$("rm-table"),zTour=$("rm-tour"),zStage=$("rm-stage"),zMain=$("rm-main"),zAct=$("rm-actions"),zFin=$("rm-fin"),
      zSerie=$("rm-serie"),zSurHaut=$("rm-surprise-haut"),chkJok=$("rm-jokers"),btnStart=$("rm-commencer"),btnSon=$("rm-son"),btnInd=$("rm-indice");
  if(!zJeu||!zMain||!btnStart)return;

  /* ---------- Cartes et jeux ---------- */
  function paquet(jok){
    var d=[],id=0,k,s,r;
    for(k=0;k<2;k++)for(s=0;s<4;s++)for(r=1;r<=13;r++)d.push({id:id++,r:r,s:s,j:false});
    if(jok)for(k=0;k<4;k++)d.push({id:id++,r:0,s:-1,j:true});
    return d;
  }
  function melanger(a){for(var i=a.length-1,j,t;i>0;i--){j=Math.floor(Math.random()*(i+1));t=a[i];a[i]=a[j];a[j]=t;}return a;}
  function valRang(r){return r===1?11:r>10?10:r;}
  function valPos(p){return p===1?1:p===14?11:p>10?10:p;}
  function pen(c){return c.j?25:valRang(c.r);}

  /* Suite : même couleur, valeurs consécutives, 1 joker maximum, l’as vaut 1 ou 14 (pas de passage R-A-2). */
  function suite(cs){
    var J=cs.filter(function(c){return c.j}),R=cs.filter(function(c){return !c.j});
    if(J.length>1||R.length<2||cs.length<3||cs.length>14)return null;
    var s=R[0].s,m,i,p;
    for(i=0;i<R.length;i++)if(R[i].s!==s)return null;
    for(m=0;m<2;m++){
      var mode=m?14:1,lo=mode===1?1:2,hi=mode===1?13:14;
      var pos=R.map(function(c){return {c:c,p:c.r===1?mode:c.r};}).sort(function(a,b){return a.p-b.p;});
      var dup=false;for(i=1;i<pos.length;i++)if(pos[i].p===pos[i-1].p)dup=true;
      if(dup)continue;
      var mn=pos[0].p,mx=pos[pos.length-1].p,gaps=mx-mn+1-pos.length;
      if(gaps>J.length)continue;
      var out=[],k=0;
      for(p=mn;p<=mx;p++){
        if(pos[k]&&pos[k].p===p){out.push({c:pos[k].c,v:p});k++;}else out.push({c:J[0],v:p});
      }
      if(J.length&&gaps===0){
        if(mx<hi)out.push({c:J[0],v:mx+1});else if(mn>lo)out.unshift({c:J[0],v:mn-1});else continue;
      }
      if(out.length!==cs.length)continue;
      var pts=0;out.forEach(function(x){pts+=valPos(x.v);});
      return {type:"suite",items:out,pts:pts,franche:J.length===0};
    }
    return null;
  }
  /* Brelan ou carré : même valeur, couleurs toutes différentes, 1 joker maximum. */
  function brelan(cs){
    var J=cs.filter(function(c){return c.j}),R=cs.filter(function(c){return !c.j});
    if(cs.length<3||cs.length>4||J.length>1||R.length<2)return null;
    var r=R[0].r,vus={},i;
    for(i=0;i<R.length;i++){if(R[i].r!==r||vus[R[i].s])return null;vus[R[i].s]=1;}
    return {type:"brelan",items:R.concat(J).map(function(c){return {c:c,v:r};}),pts:cs.length*valRang(r),franche:J.length===0};
  }
  function valider(cs){return suite(cs)||brelan(cs);}
  function cartesDe(m){return m.items.map(function(x){return x.c;});}

  /* ---------- Intelligence des adversaires ---------- */
  /* Tous les jeux possibles avec une main (masque de bits sur les positions de la main). */
  function candidats(h){
    var res=[],jok=[],i,s,r;
    h.forEach(function(c,ix){if(c.j)jok.push(ix);});
    function groupe(idxs){
      if(idxs.length>9)idxs=idxs.slice(0,9);
      var n=idxs.length,mask,b,opts=[null].concat(jok);
      for(mask=1;mask<(1<<n);mask++){
        var sub=[],m=0;
        for(b=0;b<n;b++)if(mask&(1<<b)){sub.push(idxs[b]);m|=1<<idxs[b];}
        if(sub.length<2)continue;
        opts.forEach(function(jx){
          if(jx==null&&sub.length<3)return;
          var cs=sub.map(function(x){return h[x];}),mm=m;
          if(jx!=null){cs.push(h[jx]);mm|=1<<jx;}
          var v=valider(cs);
          if(v)res.push({mask:mm,m:v});
        });
      }
    }
    for(s=0;s<4;s++){var a=[];h.forEach(function(c,ix){if(!c.j&&c.s===s)a.push(ix);});if(a.length>=2)groupe(a);}
    for(r=1;r<=13;r++){var b2=[];h.forEach(function(c,ix){if(!c.j&&c.r===r)b2.push(ix);});if(b2.length>=2)groupe(b2);}
    return res;
  }
  /* Meilleure combinaison de jeux disjoints (franche = au moins un jeu « franc » exigé : tierce franche OU brelan/carré sans joker). */
  function partition(h,franche){
    var C=candidats(h).sort(function(a,b){return b.m.pts-a.m.pts;}),best={pts:-1,list:[],mask:0},nodes=0;
    function rec(i,used,pts,list,f){
      if(++nodes>40000)return;
      if(pts>best.pts&&(!franche||f))best={pts:pts,list:list.slice(),mask:used};
      for(var k=i;k<C.length;k++){
        if(C[k].mask&used)continue;
        list.push(C[k]);rec(k+1,used|C[k].mask,pts+C[k].m.pts,list,f||C[k].m.franche);list.pop();
      }
    }
    rec(0,0,0,[],false);
    return best;
  }
  /* Intérêt de garder une carte : cartes voisines (paire, voisines de même couleur). */
  function garde(c,h){
    if(c.j)return 99;
    var p=0;
    h.forEach(function(o){
      if(o===c||o.j)return;
      if(o.r===c.r&&o.s!==c.s)p+=3;
      else if(o.s===c.s){
        var d=Math.abs(o.r-c.r);
        if(c.r===1||o.r===1){var x=c.r===1?o.r:c.r;d=Math.min(d,14-x);}
        if(d===1)p+=3;else if(d===2)p+=2;
      }
    });
    return p*2-pen(c)*0.22+(Math.random()-0.5)*1.2;
  }
  function peutPoser(c,table){return table.some(function(m){return valider(cartesDe(m).concat([c]));});}

  /* ---------- Répliques ---------- */
  var DIT={
    debut:{Chuchuque:["Je bats les cartes avec soin. Très soin.","Prêt ? Moi, je suis né prêt."],Jack:["Je suis Jack. Justice sera faite… aux cartes.","Une partie de rami ? Je mets mon masque."],Pascal:["Je me fonds dans le décor, mais je joue pour gagner.","Bonne chance. Elle te sera utile."]},
    prend:{Chuchuque:["Merci pour la défausse, ça tombe bien.","Je prends celle-là, elle me regardait."],Jack:["Cette carte, c’est mon enquête du jour.","Je la prends, elle n’avait pas de témoin."],Pascal:["Je me sers dans la défausse.","Celle-là m’arrange."]},
    ouvre:{Chuchuque:["J’ouvre. Regardez, apprenez.","Et voilà mes 51 points, bien rangés."],Jack:["J’ouvre. Gotham dort, pas moi.","Voilà mes 51 points. Justice est rendue."],Pascal:["J’ouvre.","Les choses sérieuses commencent."]},
    pose:{Chuchuque:["Un petit jeu de plus.","Je range, je range."],Jack:["Un jeu de plus. Le crime ne paie pas.","Je pose, je pose, sans quitter ma cape."],Pascal:["Un de plus sur la table.","C’est propre."]},
    complete:{Chuchuque:["Je complète, merci du jeu.","Ça s’ajoute parfaitement."],Jack:["Je complète. Un vrai travail d’équipe.","Une carte de plus, tout simplement."],Pascal:["Je complète ce jeu.","Ça rentre, je le pose."]},
    recup:{Chuchuque:["Je récupère ce joker, merci du cadeau.","Ce joker rentre dans ma poche."],Jack:["Un joker récupéré. Gotham reprend ses droits.","Je prends ce joker, justice est rendue."],Pascal:["Je récupère le joker.","Échange de joker. C’est propre."]},
    joker:{Chuchuque:["Mon joker. Ne le regarde pas trop.","Le joker fait le travail."],Jack:["Un joker : l’effet de surprise, mon spécialiste.","Joker posé. Même moi, je ne l’avais pas vu venir."],Pascal:["Le joker sert à ça.","Un joker bien placé."]},
    defausse:{Chuchuque:["Celle-là, je n’en ai pas besoin.","Je défausse."],Jack:["Cette carte n’a plus sa place ici.","Je défausse. Elle s’en remettra."],Pascal:["Défausse.","Rien d’intéressant."]},
    reagit:{Chuchuque:["Ah, Inès ouvre. Je surveille.","Pas mal du tout."],Jack:["Bravo Inès ! Mais Gotham n’abandonne jamais.","Tu ouvres… Je te garde à l’œil."],Pascal:["Tu ouvres. Bien joué.","Je prends note."]},
    gagne:{Chuchuque:["Rami ! J’avais prévenu.","Plus de cartes. Je gagne."],Jack:["Plus de cartes ! Je ne m’y attendais pas moi-même.","Rami ! Cape déployée."],Pascal:["C’est fini pour moi. J’ai gagné.","Plus de cartes. Merci pour la partie."]},
    perd:{Chuchuque:["Bravo Inès. Je suis impressionnée.","Tu m’as eue. Respect."],Jack:["Bravo Inès ! Même sans cape, tu es la meilleure.","Inès gagne, et c’est mérité."],Pascal:["Beau jeu, Inès. Je m’incline.","Tu gagnes proprement."]}
  };
  function dire(i,ev){return au(DIT[ev][JOUEURS[i].nom]);}

  /* ---------- Sons (synthétisés dans le navigateur : aucun fichier à ajouter) ---------- */
  var AC=null,sonOn=lire(CLE_SON,true);
  function audio(){
    if(!sonOn)return null;
    try{
      if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();}
      if(AC.state==="suspended"&&AC.resume)AC.resume();
      return AC;
    }catch(e){return null;}
  }
  function ton(f,t,d,type,v,f2){
    var a=audio();if(!a)return;
    var o=a.createOscillator(),g=a.createGain(),t0=a.currentTime+t;
    o.type=type||"sine";o.frequency.setValueAtTime(f,t0);
    if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+d);
    g.gain.setValueAtTime(0.0001,t0);
    g.gain.exponentialRampToValueAtTime(v||0.12,t0+0.015);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+d);
    o.connect(g);g.connect(a.destination);o.start(t0);o.stop(t0+d+0.03);
  }
  /* bruit filtré : froissement d’une carte */
  function souffle(t,d,f,v,q){
    var a=audio();if(!a)return;
    var n=Math.max(1,Math.floor(a.sampleRate*d)),buf=a.createBuffer(1,n,a.sampleRate),dt=buf.getChannelData(0),k;
    for(k=0;k<n;k++)dt[k]=(Math.random()*2-1)*(1-k/n);
    var s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain(),t0=a.currentTime+t;
    s.buffer=buf;fl.type="bandpass";fl.frequency.value=f;fl.Q.value=q||0.8;
    g.gain.setValueAtTime(v||0.25,t0);g.gain.exponentialRampToValueAtTime(0.0001,t0+d);
    s.connect(fl);fl.connect(g);g.connect(a.destination);s.start(t0);
  }
  var SONS={
    melange:function(){for(var k=0;k<5;k++)souffle(k*0.08,0.09,2200+k*150,0.22);},
    glisse:function(){souffle(0,0.14,2600,0.3,0.7);},
    pose:function(){souffle(0,0.05,1400,0.35,0.9);ton(190,0,0.09,"sine",0.18,90);},
    tic:function(){ton(900,0,0.05,"triangle",0.07);},
    joker:function(){[1047,1319,1568,2093].forEach(function(f,k){ton(f,k*0.07,0.18,"sine",0.09);});},
    ouvre:function(){[523,659,784].forEach(function(f,k){ton(f,k*0.09,0.28,"triangle",0.11);});},
    toi:function(){ton(660,0,0.12,"sine",0.06);ton(880,0.1,0.14,"sine",0.06);},
    erreur:function(){ton(180,0,0.14,"square",0.045,120);},
    gagne:function(){[523,659,784,1047,784,1047].forEach(function(f,k){ton(f,k*0.12,0.3,"triangle",0.12);});},
    perd:function(){[392,349,294,262].forEach(function(f,k){ton(f,k*0.2,0.35,"triangle",0.1);});}
  };
  function son(n){try{if(sonOn&&SONS[n])SONS[n]();}catch(e){}}
  function majSon(){
    if(!btnSon)return;
    btnSon.textContent=sonOn?"🔊":"🔇";
    btnSon.setAttribute("aria-pressed",sonOn?"false":"true");
    btnSon.title=sonOn?"Couper le son":"Remettre le son";
    btnSon.setAttribute("aria-label",btnSon.title);
  }

  /* ---------- Partie ---------- */
  var G=null,SEL={},occupe=false,jeton=0,parole=null,dits={},vitesse=1,vols=[],drag=null,clicBloque=0,hintMeld=null,hintPile=null;
  function sauver(){if(D){ecrire(CLE_DUO,{code:D.code,moi:D.moi,version:D.version,G:G});}else ecrire(CLE_PARTIE,G);}
  /* ---------- Tableau des scores partagé (Supabase) : total des points en mode sans limites ---------- */
  var SB="https://tsdilkupupyrmihbaqgm.supabase.co/rest/v1/",
      SB_CLE="sb_publishable_orPfv1AkysgjGulNNSTREQ_Q1LFCo-4",
      CLE_PSEUDO="abeille-pseudo",inPseudo=$("rm-pseudo"),dernierEnvoi=Promise.resolve();
  function nettoyer(v){return String(v||"").replace(/\s+/g," ").trim().slice(0,16);}
  function pseudo(){return nettoyer(inPseudo.value)||"Abeille";}
  function lirePseudo(){try{inPseudo.value=nettoyer(localStorage.getItem(CLE_PSEUDO));}catch(e){}}
  inPseudo.addEventListener("input",function(){try{localStorage.setItem(CLE_PSEUDO,nettoyer(inPseudo.value));}catch(e){}});
  function requete(suite,corps){
    var h={apikey:SB_CLE};
    if(corps){h["Content-Type"]="application/json";h.Prefer="return=minimal";}
    return fetch(SB+suite,{method:corps?"POST":"GET",headers:h,body:corps}).then(function(r){
      if(!r.ok)throw new Error("HTTP "+r.status);return corps?null:r.json();
    });
  }
  function chargerClassement(){
    var ol=$("rm-liste"),vide=$("rm-vide"),note=$("rm-note");
    dernierEnvoi.then(function(){
      return requete("rami_classement?select=pseudo,total,manches,victoires&order=total.desc,victoires.desc,pseudo.asc&limit=10");
    }).then(function(a){
      ol.textContent="";
      a.forEach(function(x,i){
        var li=el("li"),n=el("span","sn-nom",String(x.pseudo));
        n.appendChild(el("small",null,pluriel(x.manches,"manche")+" · "+pluriel(x.victoires,"victoire")));
        if(String(x.pseudo)===pseudo())li.className="moi";
        li.appendChild(el("span","sn-rang",(i+1)+"."));li.appendChild(n);
        li.appendChild(el("span","sn-pts",signe(x.total)+" pt"+(Math.abs(x.total)>1?"s":"")));
        ol.appendChild(li);
      });
      vide.hidden=a.length>0;
      note.textContent="Total des points en mode « Sans limites ». Les pseudos et les scores sont publics.";
    }).catch(function(){ol.textContent="";vide.hidden=true;note.textContent="Classement en ligne indisponible pour le moment.";});
  }
  function envoyerManche(pts,gagne){
    dernierEnvoi=requete("rami_manches",JSON.stringify({pseudo:pseudo(),points:pts,victoire:gagne})).catch(function(){});
  }
  /* ---------- Modes de jeu : « manche » (une seule manche) ou « infini » (manches enchaînées, points cumulés) ---------- */
  /* En mode sans limites, le total de points d’Inès est permanent (pas de record) : il monte quand elle gagne, baisse quand elle perd. */
  function cumul(){var c=lire(CLE_CUMUL,null);return c&&typeof c.pts==="number"?c:{pts:0,manches:0,vict:0};}
  function pluriel(n,m){return n+" "+m+(Math.abs(n)>1?"s":"");}
  function signe(n){return (n>0?"+":n<0?"−":"")+Math.abs(n);}
  /* Points d’une manche en mode sans limites : victoire = + les points de pénalité des trois adversaires ;
     défaite = − ses propres points de pénalité (100 si elle n’avait pas ouvert) ; match nul = 0. */
  function pointsManche(g,sc){return g===0?sc.reduce(function(t,x){return t+x;},0)-sc[0]:g>0?-sc[0]:0;}
  function modeChoisi(){var r=sec.querySelector('input[name="rm-mode"]:checked');return r&&r.value==="infini"?"infini":"manche";}
  function majMenu(){
    var m=lire(CLE_MODE,"manche");
    [].forEach.call(sec.querySelectorAll('input[name="rm-mode"]'),function(r){r.checked=r.value===m;});
    var c=cumul();
    zSerie.textContent=c.manches>0?"Ton total en mode sans limites : "+pluriel(c.pts,"point")+" en "+pluriel(c.manches,"manche")+".":"";
    zSerie.hidden=!(c.manches>0);
  }
  function retourMenu(){
    ecrire(CLE_PARTIE,null);
    jeton++;occupe=false;nettoyerVols();G=null;SEL={};parole=null;dits={};
    zFin.hidden=true;afficherVue();
  }
  function nouvelle(mode){
    var md=(mode==="manche"||mode==="infini")?mode:((G&&G.mode)||lire(CLE_MODE,"manche"));
    ecrire(CLE_MODE,md);
    var jok=!!chkJok.checked;ecrire(CLE_JOK,jok);
    nettoyerVols();
    var d=melanger(paquet(jok));
    G={v:1,mode:md,jok:jok,j:[0,1,2,3].map(function(){return {main:[],ouvert:false};}),stock:d,def:[],table:[],tour:0,nt:1,phase:"pioche",prise:null,neuve:null,tri:"couleur",annul:[],jokerRecup:[],stage:[],fin:null};
    for(var k=0;k<13;k++)for(var i=0;i<4;i++)G.j[i].main.push(G.stock.pop());
    G.def.push(G.stock.pop());
    trier("couleur");
    SEL={};parole=null;dits={};sansIndice();sauver();
    zFin.hidden=true;afficherVue();render();
    son("melange");
    msg("C’est à toi : pioche une carte ou prends la défausse.");
    var qui=1+Math.floor(Math.random()*3);dits[qui]=dire(qui,"debut");render();
  }
  function msg(t){zMsg.textContent=t;}
  function non(t){msg(t);son("erreur");}
  function piocher(){
    if(!G.stock.length){
      var top=G.def.pop();G.stock=melanger(G.def);G.def=top?[top]:[];
    }
    return G.stock.pop()||null;
  }
  function trier(mode){
    G.j[0].main.sort(function(a,b){
      if(a.j!==b.j)return a.j?1:-1;
      return mode==="valeur"?(a.r-b.r||a.s-b.s):(a.s-b.s||a.r-b.r);
    });
  }
  /* Tri automatique tant que le joueur n’a pas rangé sa main lui-même ; ensuite (mode « perso ») la carte reçue va à la fin. */
  function rangerMain(){if(G.tri!=="perso")trier(G.tri||"couleur");}
  function ids(){return Object.keys(SEL).filter(function(k){return SEL[k];}).map(Number);}
  function selCartes(){var s=ids();return G.j[0].main.filter(function(c){return s.indexOf(c.id)>=0;});}
  function retirer(cs){
    var s=cs.map(function(c){return c.id;});
    G.j[0].main=G.j[0].main.filter(function(c){return s.indexOf(c.id)<0;});
    SEL={};
  }
  function totalStage(){var t=0;G.stage.forEach(function(m){t+=m.pts;});return t;}
  function totalMain(){var t=0;G.j[0].main.forEach(function(c){t+=pen(c);});return t;}
  function aJoker(m){return cartesDe(m).some(function(z){return z.j;});}

  /* ---------- Animations : cartes qui volent ---------- */
  function nettoyerVols(){
    vols.forEach(function(n){if(n&&n.parentNode)n.parentNode.removeChild(n);});
    vols=[];
  }
  /* Fait voler une copie de « node » du rectangle a vers le rectangle b (objets {left,top,width,height}). */
  function voler(node,a,b,ms,opt,done){
    var fini=false;
    function fin(){
      if(fini)return;fini=true;
      if(node&&node.parentNode)node.parentNode.removeChild(node);
      var ix=vols.indexOf(node);if(ix>=0)vols.splice(ix,1);
      if(done)done();
    }
    if(!node||!a||!b||REDUIT||!node.animate){fin();return;}
    opt=opt||{};
    node.classList.add("rm-vol");
    node.style.setProperty("--cw",b.width+"px");
    node.style.left=b.left+"px";node.style.top=b.top+"px";
    node.style.width=b.width+"px";node.style.height=b.height+"px";
    document.body.appendChild(node);vols.push(node);
    var dx=(a.left+a.width/2)-(b.left+b.width/2),dy=(a.top+a.height/2)-(b.top+b.height/2),sc=Math.max(.1,a.width/b.width);
    var an=node.animate([
      {transform:"translate("+dx+"px,"+dy+"px) scale("+sc+")",opacity:opt.de!=null?opt.de:1},
      {transform:"translate(0,0) scale(1)",opacity:opt.vers!=null?opt.vers:1}
    ],{duration:Math.max(60,ms),easing:"cubic-bezier(.25,.8,.3,1)",fill:"both"});
    an.onfinish=fin;
    setTimeout(fin,ms+400);
  }
  function petit(rc,w){
    var h=w*1.4,cx=rc.left+rc.width/2,cy=rc.top+rc.height/2;
    return {left:cx-w/2,top:cy-h/2,width:w,height:h};
  }
  function rectAvatar(i){
    var c=zAdv.children[i-1],w=c?c.querySelector(".rm-photo-w"):null;
    return w?w.getBoundingClientRect():null;
  }
  function voirDansTable(e){
    var tr=zTable.getBoundingClientRect(),er=e.getBoundingClientRect();
    if(er.bottom>tr.bottom)zTable.scrollTop+=er.bottom-tr.bottom+8;
    else if(er.top<tr.top)zTable.scrollTop-=tr.top-er.top+8;
  }
  function pulse(e){if(!e)return;e.classList.add("rm-pulse");setTimeout(function(){e.classList.remove("rm-pulse");},900);}

  /* ---------- Actions d’Inès ---------- */
  function prendreStock(){
    if(!G||G.phase!=="pioche"||occupe)return;
    var src=zStock.querySelector(".rm-pile-dos .rm-carte"),ra=src?src.getBoundingClientRect():null;
    var c=piocher();
    if(!c){finir(null);return;}
    G.j[0].main.push(c);G.prise=null;G.neuve=c.id;G.phase="jeu";SEL={};G.annul=[];G.jokerRecup=[];sansIndice();
    rangerMain();sauver();render();
    son("glisse");
    arriveeMain(c,ra);
    msg("Tu as pioché : "+libelle(c)+". Pose des jeux ou défausse une carte (celle-ci comprise).");
  }
  function prendreDef(){
    if(!G||G.phase!=="pioche"||occupe||!G.def.length)return;
    var src=zDef.querySelector(".rm-carte"),ra=src?src.getBoundingClientRect():null;
    var c=G.def.pop();
    G.j[0].main.push(c);G.prise=c.id;G.neuve=c.id;G.phase="jeu";SEL={};G.annul=[];G.jokerRecup=[];sansIndice();
    rangerMain();sauver();render();
    son("glisse");
    arriveeMain(c,ra);
    msg("Tu as pris : "+libelle(c)+". Tu ne peux pas la rejeter ce tour-ci.");
  }
  /* la carte reçue glisse jusqu’à sa place dans la main */
  function arriveeMain(c,ra){
    var nel=zMain.querySelector('[data-id="'+c.id+'"]');
    if(!nel||!ra)return;
    var rb=nel.getBoundingClientRect(),node=nel.cloneNode(true);
    nel.style.visibility="hidden";
    voler(node,ra,rb,420,{},function(){nel.style.visibility="";});
  }
  function libelle(c){return c.j?"un joker":NOMS[c.r]+" "+SUITS[c.s];}
  function poser(){
    var cs=selCartes();
    if(G.phase!=="jeu")return;
    if(cs.length<3){non("Sélectionne au moins 3 cartes pour faire un jeu.");return;}
    var v=valider(cs);
    if(!v){non("Ce n’est pas un jeu valide : une suite (même couleur, valeurs qui se suivent) ou un brelan/carré (même valeur, couleurs différentes).");return;}
    empiler();sansIndice();
    v.o=0;retirer(cs);
    if(G.j[0].ouvert){G.table.push(v);msg("Jeu posé : "+v.pts+" points.");}
    else{G.stage.push(v);msg("Jeu mis de côté pour ton ouverture : "+totalStage()+" / "+SEUIL+" points.");}
    son("pose");if(aJoker(v))setTimeout(function(){son("joker");},200);
    sauver();render();
    if(G.j[0].ouvert&&!G.j[0].main.length)finir(0);
  }
  function ouvrir(){
    if(G.phase!=="jeu"||!G.stage.length)return;
    var f=G.stage.some(function(m){return m.franche;});
    if(totalStage()<SEUIL){non("Il te faut "+SEUIL+" points pour ouvrir : tu en as "+totalStage()+".");return;}
    if(!f){non("Il manque un jeu franc : une tierce franche (suite d’au moins 3 cartes sans joker) ou un brelan sans joker.");return;}
    empiler();sansIndice();
    G.stage.forEach(function(m){G.table.push(m);});
    G.stage=[];G.j[0].ouvert=true;sauver();render();
    son("ouvre");
    msg("Tu as ouvert ! Tu peux maintenant poser et compléter des jeux.");
    if(!G.j[0].main.length)finir(0);
  }
  function completer(mi){
    if(G.phase!=="jeu")return;
    var cs=selCartes();
    if(!cs.length){non("Sélectionne d’abord les cartes à ajouter, puis touche le jeu.");return;}
    if(!G.j[0].ouvert){non("Tu ne peux compléter un jeu qu’après avoir ouvert avec "+SEUIL+" points.");return;}
    var m=G.table[mi],v=valider(cartesDe(m).concat(cs));
    if(!v){non("Ces cartes ne vont pas avec ce jeu.");return;}
    empiler();sansIndice();
    v.o=m.o;G.table[mi]=v;retirer(cs);sauver();render();
    son("pose");if(cs.some(function(z){return z.j;}))setTimeout(function(){son("joker");},200);
    msg("Jeu complété.");
    if(!G.j[0].main.length)finir(0);
  }
  /* On peut défausser la carte qu’on vient de piocher ; pas celle qu’on vient de prendre dans la défausse. */
  function defausser(){
    if(G.phase!=="jeu")return;
    var cs=selCartes();
    if(cs.length!==1){non("Sélectionne une seule carte à défausser.");return;}
    if(G.stage.length){non("Valide ton ouverture ou reprends tes cartes avant de défausser.");return;}
    if(cs[0].id===G.prise){non("Tu ne peux pas rejeter la carte que tu viens de prendre dans la défausse.");return;}
    var jr=(G.jokerRecup||[]).filter(function(id){return G.j[0].main.some(function(c){return c.id===id;});});
    if(jr.length){non("Tu dois d’abord poser le joker que tu as récupéré (nouveau jeu ou complément), ou annuler l’échange.");return;}
    var cel=zMain.querySelector(".rm-carte.sel"),ra=cel?cel.getBoundingClientRect():null,nd=cel?cel.cloneNode(true):null;
    if(nd)nd.classList.remove("sel","neuve");
    G.def.push(cs[0]);retirer(cs);G.prise=null;G.neuve=null;G.annul=[];G.jokerRecup=[];sansIndice();
    if(!G.j[0].main.length){sauver();finir(0);return;}
    G.tour=1;G.phase="bots";sansIndice();sauver();render();
    son("pose");
    var t=zDef.querySelector(".rm-carte");
    if(t&&nd&&ra){t.style.visibility="hidden";voler(nd,ra,t.getBoundingClientRect(),380,{},function(){t.style.visibility="";});}
    if(D){D.pas={s:0,steps:differences()};envoyer();msg("Au tour de "+JOUEURS[1].nom+".");}else tourBots();
  }

  /* ---------- Récupérer un joker, annuler, indice ---------- */
  function sansIndice(){hintMeld=null;hintPile=null;}
  /* Un jeu posé contient un joker : renvoie sa position si la carte c le remplace EXACTEMENT, sinon -1. */
  function indexJoker(m,c){
    if(c.j)return -1;
    var q,x,k,suit=null;
    for(q=0;q<m.items.length;q++){
      x=m.items[q];
      if(!x.c.j)continue;
      if(m.type==="suite"){
        for(k=0;k<m.items.length;k++)if(!m.items[k].c.j){suit=m.items[k].c.s;break;}
        if(c.s!==suit||!(c.r===x.v||(c.r===1&&x.v===14)))return -1;
      }else if(c.r!==x.v)return -1;
      return valider(cartesDe(m).map(function(z){return z===x.c?c:z;}))?q:-1;
    }
    return -1;
  }
  function quelleCarte(m){
    var q,k,x,suit=null;
    for(q=0;q<m.items.length;q++){
      x=m.items[q];if(!x.c.j)continue;
      if(m.type==="suite"){for(k=0;k<m.items.length;k++)if(!m.items[k].c.j){suit=m.items[k].c.s;break;}return nomPos(x.v)+" "+SUITS[suit];}
      return "un "+nomPos(x.v);
    }
    return "";
  }
  function decrireMeld(m){
    if(m.type==="suite"){var s=null;m.items.forEach(function(x){if(s==null&&!x.c.j)s=x.c.s;});return "suite de "+SUITS[s];}
    return "brelan de "+nomPos(m.items[0].v);
  }
  /* Premier échange possible : une carte de la main remplace un joker de la table, et ce joker peut être reposé aussitôt sur un jeu. */
  function essaiEchange(table,h){
    var t,a,q,u,m,carte,jk,vN,vJ,tmp;
    for(t=0;t<table.length;t++){
      m=table[t];if(!aJoker(m))continue;
      for(a=0;a<h.length;a++){
        q=indexJoker(m,h[a]);if(q<0)continue;
        carte=h[a];jk=m.items[q].c;
        vN=valider(cartesDe(m).map(function(z){return z===jk?carte:z;}));if(!vN)continue;
        vN.o=m.o;tmp=table.slice();tmp[t]=vN;
        for(u=0;u<tmp.length;u++){
          vJ=valider(cartesDe(tmp[u]).concat([jk]));
          if(vJ){vJ.o=tmp[u].o;return {t:t,a:a,carte:carte,jk:jk,vN:vN,u:u,vJ:vJ};}
        }
      }
    }
    return null;
  }
  function echangerJoker(mi){
    if(G.phase!=="jeu")return;
    var m=G.table[mi],cs=selCartes();
    if(!G.j[0].ouvert){non("Tu ne peux récupérer un joker qu’après avoir ouvert avec "+SEUIL+" points.");return;}
    if(cs.length!==1){non("Pour récupérer ce joker, sélectionne d’abord la carte qu’il remplace : "+quelleCarte(m)+".");return;}
    var q=indexJoker(m,cs[0]);
    if(q<0){non("Cette carte ne remplace pas ce joker : il vaut "+quelleCarte(m)+".");return;}
    empiler();sansIndice();
    var jk=m.items[q].c,v=valider(cartesDe(m).map(function(z){return z===jk?cs[0]:z;}));
    v.o=m.o;G.table[mi]=v;retirer(cs);
    G.j[0].main.push(jk);G.jokerRecup=(G.jokerRecup||[]).concat([jk.id]);G.neuve=jk.id;
    rangerMain();sauver();render();son("joker");
    msg("Joker récupéré ! Pose-le avant de défausser (nouveau jeu ou complément), ou annule l’échange.");
  }
  /* Annulation : on mémorise l’état de la main et de la table avant chaque action du tour (jusqu’à 12). */
  function empiler(){
    if(!G.annul)G.annul=[];
    G.annul.push(clone({main:G.j[0].main,ouvert:G.j[0].ouvert,table:G.table,stage:G.stage,jr:G.jokerRecup||[]}));
    if(G.annul.length>12)G.annul.shift();
  }
  function annuler(){
    if(!G||G.phase!=="jeu"||!G.annul||!G.annul.length)return;
    var e=G.annul.pop();
    G.j[0].main=e.main;G.j[0].ouvert=e.ouvert;G.table=e.table;G.stage=e.stage;G.jokerRecup=e.jr;
    SEL={};sansIndice();sauver();render();son("glisse");
    msg("Dernière action annulée.");
  }
  function indice(){
    if(!G||occupe)return;
    var h=G.j[0].main,ouv=G.j[0].ouvert,i,t;
    function viser(cs,txt,meld){
      SEL={};cs.forEach(function(c){SEL[c.id]=true;});
      hintPile=null;hintMeld=meld==null?null:meld;
      msg("Indice : "+txt);render();son("tic");
    }
    function dire2(txt){SEL={};hintPile=null;hintMeld=null;msg("Indice : "+txt);render();son("tic");}
    if(G.phase==="pioche"){
      var top=G.def[G.def.length-1],pourquoi=null;
      if(top){
        var base=partition(h,false).pts,avec=partition(h.concat([top]),false).pts;
        if(avec-base>=3)pourquoi="elle te permet de former un nouveau jeu";
        else if(ouv&&peutPoser(top,G.table))pourquoi="tu pourras la poser sur la table";
        else if(!ouv&&partition(h,true).pts<SEUIL&&partition(h.concat([top]),true).pts>=SEUIL)pourquoi="elle te donne l’ouverture à "+SEUIL+" points";
      }
      hintMeld=null;hintPile=pourquoi?"def":"stock";
      msg(pourquoi?"Indice : prends la défausse ("+libelle(top)+"), "+pourquoi+". Tu ne pourras pas la rejeter ce tour-ci.":"Indice : la défausse ne t’apporte rien, pioche.");
      render();son("tic");return;
    }
    if(G.phase!=="jeu")return;
    /* carte à défausser : la moins utile, jamais un joker, jamais la carte prise dans la défausse ni un joker récupéré */
    function conseilDefausse(){
      if(G.stage.length)return null;
      var pp=partition(h,false),ut=pp.mask,best=null,bs=1e9,sc;
      for(var x=0;x<h.length;x++){
        if(h[x].j||h[x].id===G.prise||(G.jokerRecup||[]).indexOf(h[x].id)>=0)continue;
        sc=garde(h[x],h)+((ut>>x)&1?30:0);
        if(sc<bs){bs=sc;best=h[x];}
      }
      return best;
    }
    function finDeTour(prefixe){
      var d=conseilDefausse();
      if(d)viser([d],prefixe+"défausse ce "+libelle(d)+".");
      else dire2(prefixe+"tu ne peux pas défausser tant que ton ouverture n’est pas validée ou annulée.");
    }
    if(ouv){
      var e=essaiEchange(G.table,h);
      if(e){viser([e.carte],"tu peux récupérer un joker : avec ce "+libelle(e.carte)+", touche le joker du jeu en surbrillance. Tu pourras le reposer aussitôt.",e.t);return;}
      for(i=0;i<h.length;i++){
        if(h[i].j)continue;
        for(t=0;t<G.table.length;t++){
          if(valider(cartesDe(G.table[t]).concat([h[i]]))){viser([h[i]],"ce "+libelle(h[i])+" complète le jeu en surbrillance : sélectionne-le puis touche ce jeu.",t);return;}
        }
      }
      var pm=partition(h,false);
      if(pm.list.length){
        var mm=pm.list.slice().sort(function(a,b){return b.m.pts-a.m.pts;})[0].m;
        viser(cartesDe(mm),"pose ce jeu ("+decrireMeld(mm)+", "+mm.pts+" pts) avec « Poser ».");return;
      }
      finDeTour("plus rien à poser : ");return;
    }
    var S=totalStage(),F=G.stage.some(function(m){return m.franche;});
    if(S>=SEUIL&&F){dire2("tu as déjà "+S+" points avec un jeu franc (tierce ou brelan sans joker) : touche « Ouvrir ».");return;}
    var po=partition(h,!F);
    if(po.pts>=0&&po.list.length&&S+po.pts>=SEUIL){
      var l=po.list.slice().sort(function(a,b){return (b.m.franche?1:0)-(a.m.franche?1:0)||b.m.pts-a.m.pts;}),ms=l[0].m;
      viser(cartesDe(ms),"tu peux ouvrir (jusqu’à "+(S+po.pts)+"/"+SEUIL+" pts). Commence par ce jeu ("+decrireMeld(ms)+", "+ms.pts+" pts) avec « Poser ».");return;
    }
    var p0=partition(h,false).pts;
    if(G.stage.length){dire2("tu n’atteins pas "+SEUIL+" points avec une tierce franche ou un brelan. Touche ↶ pour reprendre tes cartes.");return;}
    finDeTour("pas encore de quoi ouvrir ("+Math.max(0,p0)+" pts de jeux ; il en faut "+SEUIL+", dont une tierce franche ou un brelan sans joker). Pour l’instant, ");
  }

  /* ---------- Tri par glisser-déposer dans la main ---------- */
  function dragCible(x,y){
    var cs=[].slice.call(zMain.querySelectorAll(".rm-carte")).filter(function(c){return c!==drag.el;});
    if(!cs.length)return;
    var best=null,bd=1e9;
    cs.forEach(function(c){
      var r=c.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,d=Math.abs(x-cx)+Math.abs(y-cy)*2.2;
      if(d<bd){bd=d;best={c:c,avant:x<cx};}
    });
    var ref=best.avant?best.c:best.c.nextSibling;
    if(ref===drag.el||drag.el.nextSibling===ref)return;
    zMain.insertBefore(drag.el,ref);
  }
  zMain.addEventListener("pointerdown",function(e){
    if(!G||(e.pointerType==="mouse"&&e.button!==0))return;
    var c=e.target.closest?e.target.closest(".rm-carte"):null;
    if(!c||c.parentNode!==zMain)return;
    drag={el:c,pid:e.pointerId,x0:e.clientX,y0:e.clientY,on:false,gh:null,ox:0,oy:0};
  });
  zMain.addEventListener("pointermove",function(e){
    if(!drag||e.pointerId!==drag.pid)return;
    if(!drag.on){
      if(Math.abs(e.clientX-drag.x0)+Math.abs(e.clientY-drag.y0)<10)return;
      var r=drag.el.getBoundingClientRect();
      drag.on=true;drag.ox=e.clientX-r.left;drag.oy=e.clientY-r.top;
      try{zMain.setPointerCapture(e.pointerId);}catch(x){}
      var g=drag.el.cloneNode(true);
      g.classList.remove("sel","neuve");g.classList.add("rm-vol","rm-ghost");
      g.style.setProperty("--cw",r.width+"px");g.style.width=r.width+"px";g.style.height=r.height+"px";
      document.body.appendChild(g);drag.gh=g;
      drag.el.classList.add("rm-ph");zMain.classList.add("glisse");
    }
    drag.gh.style.left=(e.clientX-drag.ox)+"px";drag.gh.style.top=(e.clientY-drag.oy)+"px";
    dragCible(e.clientX,e.clientY);
    e.preventDefault();
  });
  function finDrag(e){
    if(!drag||e.pointerId!==drag.pid)return;
    var d=drag;drag=null;
    if(!d.on)return;
    clicBloque=Date.now();
    if(d.gh&&d.gh.parentNode)d.gh.parentNode.removeChild(d.gh);
    zMain.classList.remove("glisse");
    try{zMain.releasePointerCapture(e.pointerId);}catch(x){}
    if(!G)return;
    var ordre=[].map.call(zMain.querySelectorAll(".rm-carte"),function(c){return Number(c.getAttribute("data-id"));});
    var avant=G.j[0].main.map(function(c){return c.id;}).join(","),apres=ordre.join(",");
    if(avant!==apres&&ordre.length===G.j[0].main.length){
      G.j[0].main.sort(function(a,b){return ordre.indexOf(a.id)-ordre.indexOf(b.id);});
      G.tri="perso";sauver();son("tic");
    }
    render();
  }
  zMain.addEventListener("pointerup",finDrag);
  zMain.addEventListener("pointercancel",finDrag);

  /* ---------- Tour des adversaires ---------- */
  /* Pendant le tour des robots, l’écran montre une copie de la partie : le tri fait à la main (glisser, bouton Trier)
     est reporté sur l’état d’arrivée, sinon il serait perdu quand le tour se termine. */
  function reporterTri(src,dst){
    var o=src.j[0].main.map(function(c){return c.id;});
    dst.j[0].main.sort(function(a,b){return o.indexOf(a.id)-o.indexOf(b.id);});
    dst.tri=src.tri;
  }
  function attendre(mon,ms,fn){
    setTimeout(function(){if(mon!==jeton)return;fn();},Math.max(30,ms*vitesse));
  }
  /* Applique une étape à l’état affiché (même résultat que celui calculé par jouerBot). */
  function retirerIds(p,idl){p.main=p.main.filter(function(z){return idl.indexOf(z.id)<0;});}
  function appliquer(i,s){
    var p=G.j[i];
    if(s.k==="prend"){if(s.src==="def")G.def.pop();else if(G.stock.length)G.stock.pop();p.main.push(s.c);}
    else if(s.k==="pose"){retirerIds(p,s.ids);G.table.push(s.m);if(s.open)p.ouvert=true;}
    else if(s.k==="complete"){retirerIds(p,[s.c.id]);G.table[s.t]=s.m;}
    else if(s.k==="swap"){retirerIds(p,[s.c.id]);G.table[s.t]=s.m;p.main.push(s.j);}
    else if(s.k==="defausse"){retirerIds(p,[s.c.id]);G.def.push(s.c);}
  }
  function etape(i,s,mon,fin){
    function ok(f){return function(){if(mon!==jeton)return;f();};}
    var av=rectAvatar(i),dep=av?petit(av,26):null,D=520*vitesse,a,b,node,e2;
    if(s.k==="prend"){
      var src=s.src==="def"?zDef.querySelector(".rm-carte"):zStock.querySelector(".rm-pile-dos .rm-carte");
      a=src?src.getBoundingClientRect():null;node=src?src.cloneNode(true):null;
      son("glisse");appliquer(i,s);render();
      voler(node,a,dep,D,{vers:0.2},ok(fin));
    }else if(s.k==="pose"){
      appliquer(i,s);render();
      son(s.ouvre?"ouvre":"pose");if(s.joker)setTimeout(function(){son("joker");},220);
      e2=zTable.querySelector('[data-ix="'+(G.table.length-1)+'"]');
      if(!e2){fin();return;}
      voirDansTable(e2);
      b=e2.getBoundingClientRect();node=e2.cloneNode(true);e2.style.visibility="hidden";
      voler(node,dep,b,D+150,{de:0.3},ok(function(){e2.style.visibility="";pulse(e2);fin();}));
    }else if(s.k==="complete"||s.k==="swap"){
      appliquer(i,s);render();
      if(s.k==="swap")son("joker");
      else{son("pose");if(s.c.j)setTimeout(function(){son("joker");},220);}
      e2=zTable.querySelector('[data-ix="'+s.t+'"]');
      if(!e2){fin();return;}
      voirDansTable(e2);
      var q=-1;s.m.items.forEach(function(x,n){if(x.c.id===s.c.id)q=n;});
      var ce=e2.children[q+1];
      if(!ce){pulse(e2);fin();return;}
      b=ce.getBoundingClientRect();node=ce.cloneNode(true);ce.style.visibility="hidden";
      voler(node,dep,b,D,{de:0.3},ok(function(){ce.style.visibility="";pulse(e2);fin();}));
    }else if(s.k==="defausse"){
      appliquer(i,s);render();
      son("pose");
      var t=zDef.querySelector(".rm-carte");
      if(!t){fin();return;}
      b=t.getBoundingClientRect();node=t.cloneNode(true);t.style.visibility="hidden";
      voler(node,dep,b,D,{de:0.4},ok(function(){t.style.visibility="";fin();}));
    }else{fin();}
  }
  function texteEtape(i,s){
    var n=JOUEURS[i].nom;
    if(s.k==="prend")return n+(s.src==="def"?" prend la carte de la défausse.":" pioche.");
    if(s.k==="pose")return n+(s.ouvre?" ouvre.":" pose un jeu.");
    if(s.k==="complete")return n+" complète un jeu.";
    if(s.k==="swap")return n+" récupère un joker.";
    if(s.k==="defausse")return n+" défausse.";
    return "";
  }
  function rejouer(i,r,k,mon,fini){
    if(mon!==jeton)return;
    if(k>=r.steps.length){attendre(mon,500,fini);return;}
    var s=r.steps[k];
    if(s.dit){dits[i]=s.dit;parler(i,s.dit);}
    else{var tx=texteEtape(i,s);if(tx)msg(tx);}
    etape(i,s,mon,function(){attendre(mon,s.k==="parle"?900:600,function(){rejouer(i,r,k+1,mon,fini);});});
  }
  function tourBots(){
    if(!G||G.phase!=="bots")return;
    var mon=++jeton;occupe=true;nettoyerVols();
    var i=G.tour;msg(JOUEURS[i].nom+" réfléchit…");
    /* 1) on calcule tout le tour sur l’état réel, 2) on revient à l’état de départ, 3) on rejoue étape par étape */
    var depart=clone(G),r=jouerBot(i),arrivee=G;
    G=depart;render();
    attendre(mon,900,function(){
      rejouer(i,r,0,mon,function(){
        reporterTri(G,arrivee);G=arrivee;occupe=false;
        if(r.fin!==undefined){finir(r.fin);return;}
        if(G.tour===0){G.nt=(G.nt||1)+1;G.phase="pioche";sauver();parole=null;render();son("toi");msg("À toi : pioche une carte ou prends la défausse.");}
        else{sauver();render();tourBots();}
      });
    });
  }
  /* Calcule le tour complet d’un adversaire et renvoie la liste de ses étapes ; ne touche ni à l’écran ni à la sauvegarde. */
  function jouerBot(i){
    var p=G.j[i],h=p.main,steps=[],top=G.def[G.def.length-1];
    var prendre=false;
    if(top){
      var base=partition(h,false).pts,avec=partition(h.concat([top]),false).pts;
      if(avec-base>=3)prendre=true;
      else if(p.ouvert&&peutPoser(top,G.table))prendre=true;
      else if(!p.ouvert&&partition(h,true).pts<SEUIL&&partition(h.concat([top]),true).pts>=SEUIL)prendre=true;
      else if(!p.ouvert&&garde(top,h)>4&&Math.random()<0.25)prendre=true;
    }
    var c;
    if(prendre){c=G.def.pop();}else{c=piocher();}
    if(!c){G.tour=0;return {steps:steps,fin:null};}
    steps.push({k:"prend",src:prendre?"def":"stock",c:c,dit:prendre?dire(i,"prend"):""});
    h.push(c);
    var nbPoses=0,jokerPose=false,complete=false,ouvreMaintenant=false,premierOuvre=true;
    function poserListe(list,ouv){
      list.forEach(function(x){
        var m=x.m;m.o=i;G.table.push(m);nbPoses++;
        var cs=cartesDe(m),aj=cs.some(function(z){return z.j;});
        if(aj)jokerPose=true;
        steps.push({k:"pose",m:m,ids:cs.map(function(z){return z.id;}),open:!!ouv,ouvre:!!ouv&&premierOuvre,joker:aj});
        if(ouv)premierOuvre=false;
      });
      var ids2=[];list.forEach(function(x){cartesDe(x.m).forEach(function(z){ids2.push(z.id);});});
      p.main=h=h.filter(function(z){return ids2.indexOf(z.id)<0;});
    }
    if(!p.ouvert){
      var o=partition(h,true);
      if(o.pts>=SEUIL){poserListe(o.list,true);p.ouvert=true;ouvreMaintenant=true;}
    }
    var echange=false;
    if(p.ouvert){
      /* un joker de la table peut être récupéré s’il est reposé aussitôt */
      var ec=essaiEchange(G.table,h);
      if(ec){
        h.splice(ec.a,1);G.table[ec.t]=ec.vN;
        steps.push({k:"swap",t:ec.t,m:ec.vN,c:ec.carte,j:ec.jk,dit:dire(i,"recup")});
        G.table[ec.u]=ec.vJ;
        steps.push({k:"complete",t:ec.u,m:ec.vJ,c:ec.jk});
        complete=true;echange=true;
      }
      var o2=partition(h,false);if(o2.list.length)poserListe(o2.list,false);
      var bouge=true;
      while(bouge&&h.length){
        bouge=false;
        for(var a=0;a<h.length&&!bouge;a++){
          var cc=h[a];
          if(cc.j&&h.length>2)continue;
          for(var t=0;t<G.table.length;t++){
            var v=valider(cartesDe(G.table[t]).concat([cc]));
            if(v){v.o=G.table[t].o;G.table[t]=v;h.splice(a,1);complete=true;bouge=true;steps.push({k:"complete",t:t,m:v,c:cc});break;}
          }
        }
      }
    }
    /* répliques : prise, ouverture / pose, complétion */
    var iP=-1,iC=-1,k,aDit=!!steps[0].dit;
    for(k=0;k<steps.length;k++){if(steps[k].k==="pose"&&iP<0)iP=k;if(steps[k].k==="complete"&&iC<0)iC=k;}
    if(ouvreMaintenant&&iP>=0){steps[iP].dit=dire(i,"ouvre");aDit=true;}
    else if(nbPoses&&iP>=0){steps[iP].dit=dire(i,jokerPose?"joker":"pose");aDit=true;}
    if(complete&&!nbPoses&&!echange&&iC>=0){steps[iC].dit=dire(i,"complete");aDit=true;}
    if(echange)aDit=true;
    if(!h.length){G.tour=i;steps.push({k:"parle",dit:dire(i,"gagne")});return {steps:steps,fin:i};}
    /* défausse : la carte la moins utile (jamais un joker, jamais celle qui sert à un jeu) */
    var pp=partition(h,false),utiles=pp.mask,choix=-1,meilleur=1e9,idx;
    for(idx=0;idx<h.length;idx++){
      if(prendre&&h[idx].id===c.id&&h.length>1)continue;
      var sc=garde(h[idx],h)+((utiles>>idx)&1?30:0);
      if(sc<meilleur){meilleur=sc;choix=idx;}
    }
    var d=h.splice(choix,1)[0];G.def.push(d);
    steps.push({k:"defausse",c:d,dit:(Math.random()<0.3&&!aDit)?dire(i,"defausse"):""});
    if(!h.length){G.tour=i;steps.push({k:"parle",dit:dire(i,"gagne")});return {steps:steps,fin:i};}
    G.tour=(i+1)%JOUEURS.length;
    return {steps:steps};
  }

  /* ---------- Fin de manche ---------- */
  function finir(g){
    var sc=JOUEURS.map(function(){return 0;});
    G.stage.forEach(function(m){cartesDe(m).forEach(function(c){G.j[0].main.push(c);});});
    G.stage=[];
    for(var i=0;i<JOUEURS.length;i++){
      if(g===i)sc[i]=0;
      else if(!G.j[i].ouvert)sc[i]=100;
      else sc[i]=G.j[i].main.reduce(function(t,c){return t+pen(c);},0);
    }
    var pts=pointsManche(g,sc);
    G.phase="fin";G.fin={g:g,sc:sc,pts:pts};
    if(D){
      if(G.mode==="infini")G.cumul=G.cumul.map(function(t,k){return t+(g===k?sc.reduce(function(a,b){return a+b;},0):g==null?0:-sc[k]);});
      if(!D.pas)D.pas={s:0,steps:differences()};
      envoyer();if(!occupe)afficherFin();return;
    }
    if(G.mode==="infini"){var cu=cumul();cu.pts+=pts;cu.manches+=1;if(g===0)cu.vict+=1;ecrire(CLE_CUMUL,cu);envoyerManche(pts,g===0);}
    if(g===0){if(!libre())ecrire(CLE_SURP,true);}
    else if(g!=null){ecrire(CLE_DEF,lire(CLE_DEF,0)+1);}
    sauver();
    if(!occupe)afficherFin();
  }
  function afficherFin(){
    var F=G.fin;parole=null;render();
    if(F.g!=null)son(F.g===0?"gagne":"perd");
    zFin.hidden=false;zFin.textContent="";
    if(D){finDuo();return;}
    var g=F.g,def=lire(CLE_DEF,0);
    zFin.appendChild(el("h3",null,g===0?"Tu as gagné, Inès !":g==null?"Plus de cartes : match nul.":JOUEURS[g].nom+" a gagné cette manche."));
    var ul=el("p","rm-scores");
    ul.textContent=JOUEURS.map(function(j,i){return j.nom+" : "+F.sc[i]+" pt"+(F.sc[i]>1?"s":"");}).join("  ·  ");
    zFin.appendChild(ul);
    zFin.appendChild(el("p",null,"Les points sont des points de pénalité : moins on en a, mieux c’est. Qui n’a pas ouvert en prend 100."));
    if(G.mode==="infini"){
      var cu=cumul();
      zFin.appendChild(el("p","rm-cumul","Cette manche : "+signe(F.pts||0)+" · Ton total : "+pluriel(cu.pts,"point")+" en "+pluriel(cu.manches,"manche")+" ("+pluriel(cu.vict,"victoire")+")."));
    }
    var debloque=!libre()&&lire(CLE_SURP,false);
    if(g===0)zFin.appendChild(el("p",null,au(DIT.perd[JOUEURS[1].nom])+" "+au(DIT.perd[JOUEURS[2].nom])));
    else if(g>0)zFin.appendChild(el("p",null,au(DIT.gagne[JOUEURS[g].nom])));
    if(!libre()&&!debloque&&def>=DEFAITES_POUR_ATTENDRIR){
      ecrire(CLE_SURP,true);debloque=true;
      zFin.appendChild(el("p",null,"Vous vous êtes concertés, tous les trois, et vous avez décidé que cette surprise était à toi de toute façon."));
    }
    if(debloque)zFin.appendChild(carteSurprise());
    var bw=el("div","rm-fin-btns"),inf=G.mode==="infini";
    var b=el("button","sn-btn",inf?"Manche suivante":"Rejouer une manche");b.type="button";b.addEventListener("click",function(){nouvelle();});
    bw.appendChild(b);
    var b2=el("button","sd-btn","Retour au menu");b2.type="button";b2.addEventListener("click",retourMenu);
    bw.appendChild(b2);
    zFin.appendChild(bw);
    rendreSurpriseHaut();
  }
  function carteSurprise(){
    var c=el("div","yz-surprise");
    c.appendChild(el("h3",null,"🎁 "+SURPRISE.titre));
    c.appendChild(el("p",null,SURPRISE.texte));
    if(SURPRISE.lien){var a=el("a","sn-btn yz-lien",SURPRISE.lienTexte||"Ouvrir ma surprise");a.href=SURPRISE.lien;c.appendChild(a);}
    return c;
  }
  function rendreSurpriseHaut(){
    zSurHaut.textContent="";
    if(libre()||!lire(CLE_SURP,false))return;
    var d=el("details","yz-surprise-d"),s=el("summary",null,"🎁 Ta surprise");
    d.appendChild(s);d.appendChild(carteSurprise());zSurHaut.appendChild(d);
  }

  /* ---------- Affichage ---------- */
  function carteEl(c,mode){
    var mini=mode==="mini",plein=mode==="plein";
    var b=el(mini||plein?"span":"button","rm-carte"+(c.j?" joker":(c.s===1||c.s===2?" rouge":""))+(mini?" mini":""));
    if(!mini&&!plein)b.type="button";
    if(c.j){var im=document.createElement("img");im.src="ABEILLE_TRANSPARENTE.png";im.alt="";im.width=44;im.height=34;b.appendChild(im);}
    else{b.appendChild(el("b",null,NOMS[c.r]));b.appendChild(el("i",null,SUITS[c.s]));}
    b.setAttribute("aria-label",libelle(c));
    return b;
  }
  /* Carte d’un jeu posé. Un joker affiche la valeur (et la couleur, dans une suite) de la carte qu’il remplace. */
  function carteJeu(x,m){
    var e=carteEl(x.c,"mini");
    if(x.c.j){
      var suit=null,k,premier=e.firstChild;
      if(m&&m.type==="suite")for(k=0;k<m.items.length;k++)if(!m.items[k].c.j){suit=m.items[k].c.s;break;}
      e.insertBefore(el("b",null,nomPos(x.v)),premier);
      if(suit!=null){e.insertBefore(el("i",null,SUITS[suit]),premier);if(suit===1||suit===2)e.classList.add("rouge");}
      e.setAttribute("aria-label","joker valant "+nomPos(x.v)+(suit!=null?" de "+SUITS[suit]:""));
    }
    return e;
  }
  function plein(){document.documentElement.classList.toggle("rm-plein",!!G&&actif()&&!zJeu.hidden);}
  function afficherVue(){$("rm-entree").hidden=!!G;zAccueil.hidden=!!G;zJeu.hidden=!G;if(!G){zFin.hidden=true;majMenu();lirePseudo();chargerClassement();}plein();}
  function parler(i,t){
    zMsg.textContent="";
    zMsg.appendChild(el("span","n bzz",JOUEURS[i].nom.toUpperCase()));
    zMsg.appendChild(document.createTextNode(" "+nommer(t)));
  }
  function pile(btn,carte,txt,nb){
    btn.textContent="";
    btn.appendChild(carte);btn.appendChild(el("small",null,txt+" · "+nb));
    btn.setAttribute("aria-label",txt+", "+nb+" carte"+(nb>1?"s":""));
  }
  function render(){
    if(!G)return;
    var i,BAGUE=["barbie","rose","miel","aile"];
    zAdv.textContent="";
    for(i=1;i<JOUEURS.length;i++){
      var j=JOUEURS[i],p=G.j[i];
      var a=el("div","rm-adv-c rm-"+BAGUE[i]+(G.phase==="bots"&&G.tour===i?" actif":"")+(G.fin&&G.fin.g===i?" gagne":""));
      var w=el("div","rm-photo-w"),im=el("div","rm-photo");
      var img=document.createElement("img");img.alt="";img.src=j.img;img.width=64;img.height=64;
      img.addEventListener("error",function(ev){var d=ev.target.parentNode;d.textContent=d.getAttribute("data-i");});
      im.setAttribute("data-i",j.nom.charAt(0));im.appendChild(img);w.appendChild(im);
      var cnt=el("span","rm-cnt",String(p.main.length));cnt.setAttribute("aria-label",p.main.length+" carte"+(p.main.length>1?"s":""));w.appendChild(cnt);
      var tx=el("div","rm-adv-t"),tete=el("p","rm-adv-nom");
      tete.appendChild(el("span","n bzz",j.nom.toUpperCase()));
      tete.appendChild(el("small",null,p.ouvert?"a ouvert":"pas ouvert"));
      tx.appendChild(tete);
      var pr=el("p","msg rm-parole");if(dits[i])pr.textContent=nommer(dits[i]);
      tx.appendChild(pr);
      a.appendChild(w);a.appendChild(tx);zAdv.appendChild(a);
    }
    var txt="Tour "+(G.nt||1)+" · ";
    if(G.phase==="bots")txt+=JOUEURS[G.tour].nom+" joue…";
    else if(G.phase==="fin")txt="Manche terminée";
    else txt+="À toi";
    if(G.mode==="infini"){var tp=D?G.cumul[0]:cumul().pts;txt+=" · "+tp+" pt"+(Math.abs(tp)>1?"s":"");}
    zTour.textContent=txt;
    var sw=el("span","rm-pile-dos");sw.appendChild(el("span","rm-carte rm-dos"));
    pile(zStock,sw,"Pioche",G.stock.length);
    zStock.disabled=G.phase!=="pioche"||occupe;
    var top=G.def[G.def.length-1];
    pile(zDef,top?carteEl(top,"plein"):el("span","rm-carte rm-vide-c"),"Défausse",G.def.length);
    zDef.disabled=G.phase!=="pioche"||occupe||!top;
    zStock.classList.toggle("actif",!zStock.disabled);zDef.classList.toggle("actif",!zDef.disabled);
    zStock.classList.toggle("indice",hintPile==="stock");zDef.classList.toggle("indice",hintPile==="def");
    if(btnInd)btnInd.disabled=occupe||!(G.phase==="pioche"||G.phase==="jeu");
    zTable.textContent="";
    if(!G.table.length)zTable.appendChild(el("p","rm-vide","Aucun jeu posé pour l’instant. Les jeux de tous les joueurs apparaîtront ici."));
    for(i=0;i<JOUEURS.length;i++){
      G.table.forEach(function(m,ix){
        if(m.o!==i)return;
        var bt=el("button","rm-pose");bt.type="button";
        bt.appendChild(el("span","rm-ob rm-"+BAGUE[m.o],JOUEURS[m.o].nom.charAt(0)));
        bt.setAttribute("data-ix",String(ix));
        m.items.forEach(function(x){bt.appendChild(carteJeu(x,m));});
        bt.setAttribute("aria-label","Jeu de "+JOUEURS[m.o].nom+" ("+m.pts+" points) : compléter avec la sélection");
        bt.disabled=G.phase!=="jeu";
        if(hintMeld===ix)bt.classList.add("rm-indice");
        bt.addEventListener("click",function(ev){
          /* toucher le joker lui-même = tenter de le récupérer ; ailleurs sur le jeu = le compléter */
          var jk=ev.target&&ev.target.closest?ev.target.closest(".rm-carte.joker"):null;
          var sc=selCartes();
          if(jk&&sc.length===0)echangerJoker(ix);
          else if(jk&&sc.length===1&&indexJoker(G.table[ix],sc[0])>=0)echangerJoker(ix);
          else completer(ix);
        });
        zTable.appendChild(bt);
      });
    }
    zStage.hidden=!G.stage.length;zStage.textContent="";
    if(G.stage.length){
      zStage.appendChild(el("span","n moi","OUVERTURE "+totalStage()+"/"+SEUIL));
      G.stage.forEach(function(m){var d=el("div","rm-pose");m.items.forEach(function(x){d.appendChild(carteJeu(x,m));});zStage.appendChild(d);});
    }
    if(!(drag&&drag.on)){
      zMain.textContent="";
      var nb=G.j[0].main.length;
      zMain.style.setProperty("--n",String(Math.max(1,nb)));
      zMain.style.setProperty("--per2",String(Math.max(1,nb<=8?nb:Math.ceil(nb/2))));
      var peutJouer=G.phase==="jeu";
      G.j[0].main.forEach(function(c){
        var b=carteEl(c);
        b.setAttribute("data-id",String(c.id));
        if(SEL[c.id])b.classList.add("sel");
        if(G.neuve===c.id&&G.phase==="jeu")b.classList.add("neuve");
        b.setAttribute("aria-pressed",SEL[c.id]?"true":"false");
        if(!peutJouer)b.setAttribute("aria-disabled","true");
        b.addEventListener("click",function(){
          if(Date.now()-clicBloque<400)return;
          if(!G||G.phase!=="jeu")return;
          SEL[c.id]=!SEL[c.id];son("tic");render();
        });
        zMain.appendChild(b);
      });
      var tot=totalMain(),tt=el("span","rm-total","Ta main : "+tot+" pt"+(tot>1?"s":""));
      tt.setAttribute("aria-label","Total des points de ta main : "+tot);
      tt.title=G.j[0].ouvert?"Points de pénalité si un adversaire gagne maintenant":"Points de ta main ; si un adversaire gagne avant ton ouverture, tu en prends 100";
      zMain.appendChild(tt);
    }
    zAct.textContent="";
    var n=ids().length,jeu=G.phase==="jeu";
    function bouton(txt,cls,fn,off){var b=el("button",cls,txt);b.type="button";b.disabled=!!off;b.addEventListener("click",fn);zAct.appendChild(b);return b;}
    bouton("Poser","sn-btn",poser,!jeu||n<3);
    if(G.stage.length)bouton("Ouvrir "+totalStage()+" pts","sn-btn rm-ouvrir",ouvrir,!jeu);
    else bouton("Défausser","sn-btn",defausser,!jeu||n!==1);
    bouton("Trier","sd-btn",function(){G.tri=G.tri==="couleur"?"valeur":"couleur";trier(G.tri);sauver();son("glisse");render();});
    var ba=bouton("↶","sd-btn rm-annuler",annuler,!jeu||!(G.annul&&G.annul.length));
    ba.setAttribute("aria-label","Annuler la dernière action");ba.title="Annuler la dernière action";
  }

  /* ---------- Entrée / sortie de la page ---------- */
  function charger(){
    var g=lire(CLE_PARTIE,null);
    if(!g||g.v!==1||!g.j||g.j.length!==4)return null;
    if(!g.tri)g.tri="couleur";
    if(!g.mode)g.mode="manche";
    if(!g.annul)g.annul=[];
    if(!g.jokerRecup)g.jokerRecup=[];
    return g;
  }
  function demarrer(){
    var sd=lire(CLE_DUO,null);
    if(sd&&sd.code){reprendre(sd);return;}
    quitterDuo();
    jeton++;occupe=false;SEL={};parole=null;dits={};nettoyerVols();drag=null;sansIndice();
    chkJok.checked=lire(CLE_JOK,true);
    G=charger();
    lirePseudo();
    afficherVue();rendreSurpriseHaut();
    if(!G)return;
    render();
    if(G.phase==="fin"){afficherFin();return;}
    zFin.hidden=true;
    if(G.phase==="bots"){tourBots();return;}
    msg(G.phase==="pioche"?"On reprend : pioche une carte ou prends la défausse.":"On reprend là où tu t’étais arrêtée.");
  }
  function entrer(){
    plein();
    if(!actif()){jeton++;occupe=false;nettoyerVols();if(chat)chat.maj();return;}
    if(!window.caseOuverte){demarrer();return;}
    window.caseOuverte(NUMERO_CASE).then(function(o){
      if(!actif())return;
      if(!o){location.hash="#a-venir";return;}
      demarrer();
    });
  }
  btnStart.addEventListener("click",function(){nouvelle(modeChoisi());});
  [].forEach.call(sec.querySelectorAll('input[name="rm-mode"]'),function(r){r.addEventListener("change",function(){ecrire(CLE_MODE,modeChoisi());});});
  zStock.addEventListener("click",prendreStock);
  zDef.addEventListener("click",prendreDef);
  var rp=$("rm-regles-p"),rl=$("rm-regles-l"),src=sec.querySelector(".yz-regles ul");
  if(rl&&src)rl.innerHTML=src.innerHTML;
  var rb=$("rm-regles"),rx=$("rm-regles-x");
  if(rb&&rp)rb.addEventListener("click",function(){rp.hidden=!rp.hidden;});
  if(rx&&rp)rx.addEventListener("click",function(){rp.hidden=true;});
  var nv=$("rm-nouveau"),conf=0;
  if(nv)nv.addEventListener("click",function(){
    if(conf){clearTimeout(conf);conf=0;nv.textContent="↻";nv.classList.remove("conf");jeton++;occupe=false;nouvelle();return;}
    nv.textContent="Sûre ?";nv.classList.add("conf");
    conf=setTimeout(function(){conf=0;nv.textContent="↻";nv.classList.remove("conf");},3500);
  });
  var vt=$("rm-vite");
  if(vt)vt.addEventListener("click",function(){
    vitesse=vitesse===1?0.35:1;vt.setAttribute("aria-pressed",vitesse===1?"false":"true");
    vt.title=vitesse===1?"Accélérer les adversaires":"Vitesse normale";
  });
  if(btnSon)btnSon.addEventListener("click",function(){sonOn=!sonOn;ecrire(CLE_SON,sonOn);majSon();if(sonOn)son("tic");});
  sec.addEventListener("pointerdown",function(){audio();},{passive:true});
  majSon();
  if(btnInd)btnInd.addEventListener("click",indice);
  window.addEventListener("hashchange",entrer);
  window.addEventListener("pagehide",function(){document.documentElement.classList.remove("rm-plein");});
  document.addEventListener("visibilitychange",function(){
    if(!actif()||!G)return;
    if(D){if(!document.hidden)charger2();else if(occupe){jeton++;occupe=false;nettoyerVols();D.base=null;D.version=-1;}return;}
    if(document.hidden){jeton++;occupe=false;nettoyerVols();}
    else if(G.phase==="bots"&&!occupe){var g=charger();if(g)G=g;render();tourBots();}
  });
  /* ---------- Partie à distance ----------
     La partie partagée est dans l’ordre des sièges. Chaque appareil la « fait tourner » pour que son joueur soit le n° 0 :
     tout le reste du jeu fonctionne alors comme contre les robots. Les poses ne partent qu’à la défausse. */
  var D=null,chat=null,CLE_DUO="rami-duo",SOLO=JOUEURS.slice(),lobby=el("div","yz-accueil"),lobbyMsg="";
  var RPC="https://tsdilkupupyrmihbaqgm.supabase.co/rest/v1/rpc/";
  function appel(fn,args){
    return fetch(RPC+fn,{method:"POST",headers:{apikey:SB_CLE,"Content-Type":"application/json"},body:JSON.stringify(args),cache:"no-store"})
      .then(function(r){if(!r.ok)throw new Error(r.status);return r.json();});
  }
  function nommer(t){return D&&t?t.replace(/Inès/g,JOUEURS[0].nom):t;}
  function pivot(S,k){
    var x=clone(S),n=x.sieges.length;
    function ix(v){return (v-k+n)%n;}
    function rot(a){return a.slice(k).concat(a.slice(0,k));}
    x.sieges=rot(x.sieges);x.j=rot(x.j);x.cumul=rot(x.cumul);x.tour=ix(x.tour);
    x.table.forEach(function(m){m.o=ix(m.o);});
    if(x.fin){x.fin.sc=rot(x.fin.sc);if(x.fin.g!=null)x.fin.g=ix(x.fin.g);}
    x.log.forEach(function(l){l.s=ix(l.s);l.steps.forEach(function(p){if(p.m)p.m.o=ix(p.m.o);});});
    return x;
  }
  function monSiege(S,moi){for(var i=0;i<S.sieges.length;i++)if(S.sieges[i].h===moi)return i;return 0;}
  function installer(sieges){
    JOUEURS=sieges.map(function(p){
      if(p.r)return SOLO[p.r];
      var bee=document.querySelector("#transition .bee");
      return {nom:p.nom||"En attente",img:bee?bee.getAttribute("src"):""};
    });
  }
  function local(S){
    D.decal=monSiege(S,D.moi);var v=pivot(S,D.decal);installer(v.sieges);D.noms=[];
    v.sieges.forEach(function(p){if(!p.r)D.noms[p.h]=p.nom||"Invité";});
    v.phase=v.fin?"fin":(v.tour===0&&v.sieges.every(function(p){return p.r||p.nom;})?"pioche":"bots");
    v.v=1;v.prise=null;v.neuve=null;v.tri=(G&&G.tri)||"couleur";v.annul=[];v.jokerRecup=[];v.stage=[];
    return v;
  }
  function partage(){
    var x=clone(G),p=D.pas;
    delete x.annul;delete x.jokerRecup;delete x.stage;delete x.prise;delete x.neuve;delete x.tri;delete x.phase;
    x.n=(x.n||0)+1;if(p&&!x.fin&&(G.tour+D.decal)%x.sieges.length===0){x.nt=(x.nt||1)+1;G.nt=x.nt;}if(p)x.log=x.log.concat([{n:x.n,s:p.s,steps:p.steps}]).slice(-4);
    G.n=x.n;G.log=clone(x.log);
    return pivot(x,(x.sieges.length-D.decal)%x.sieges.length);
  }
  function differences(){
    var a=D.base,st=[];if(!a)return st;
    function idsDe(l){return l.map(function(c){return c.id;});}
    var depuisDef=a.def.length&&G.def.every(function(c){return c.id!==a.def[a.def.length-1].id;});
    st.push({k:"prend",src:depuisDef?"def":"stock",c:depuisDef?a.def[a.def.length-1]:{id:-1,r:1,s:0,j:false}});
    G.table.forEach(function(m,t){
      var vieux=a.table[t];
      if(!vieux){st.push({k:"pose",m:m,ids:idsDe(cartesDe(m)),open:true,ouvre:!a.j[0].ouvert&&t===a.table.length,joker:aJoker(m)});return;}
      var deja=idsDe(cartesDe(vieux));
      cartesDe(m).forEach(function(c){if(deja.indexOf(c.id)<0)st.push({k:"complete",t:t,m:m,c:c});});
    });
    var top=G.def[G.def.length-1];if(top&&a.def.every(function(c){return c.id!==top.id;}))st.push({k:"defausse",c:top});
    return st;
  }
  function envoyer(){
    if(!D||D.envoi)return;
    if(!D.paquet){D.paquet=partage();D.pas=null;}
    D.envoi=true;sauver();
    var d=D;
    appel("rami_maj",{p_code:d.code,p_version:d.version,p_etat:d.paquet}).then(function(l){
      if(D!==d)return;d.envoi=false;d.paquet=null;
      if(!l.length){d.version=-1;d.base=null;charger2();return;}
      d.version=l[0].version;d.depuis=Date.now();d.base=local(l[0].etat);
      if(!occupe){G.phase=d.base.phase;sauver();render();tourSuivant();}
    }).catch(function(){if(D!==d)return;d.envoi=false;msg("Envoi impossible. Vérifie internet : nouvel essai automatique.");});
  }
  function recevoir(l){
    var v=local(l.etat),vu=G&&D.base?(D.base.n||0):null,neufs=vu===null?[]:v.log.filter(function(x){return x.n>vu&&x.s!==0;});
    D.version=l.version;D.depuis=Date.now();
    function arriver(){
      if(G&&D.base&&G.manche===v.manche)reporterTri(G,v);else{G=v;rangerMain();}
      G=v;D.base=clone(v);occupe=false;rangerMain();sauver();afficherDuo();
      if(v.fin){afficherFin();return;}
      zFin.hidden=true;
      if(v.phase==="pioche"){son("toi");msg("À toi : pioche une carte ou prends la défausse.");}
      else msg(v.sieges.every(function(p){return p.r||p.nom;})?"Au tour de "+JOUEURS[v.tour].nom+".":"Envoie ce code à l’autre joueur : "+D.code);
      tourSuivant();
    }
    if(!neufs.length||!G||G.manche!==v.manche){arriver();return;}
    var mon=++jeton,k=0;occupe=true;G=clone(D.base);render();
    (function tour(){
      if(k>=neufs.length){arriver();return;}
      var x=neufs[k++];G.tour=x.s;render();rejouer(x.s,x,0,mon,tour);
    })();
  }
  /* Robot : joué par le joueur humain placé juste avant lui ; l’autre prend le relais après 20 s. */
  function tourSuivant(){
    if(!D||occupe||D.envoi||D.paquet||!G||G.fin||!actif()||document.hidden)return;
    var p=JOUEURS.length,i=G.tour,k=i;
    if(!D.base||!D.base.sieges[i].r||!D.base.sieges.every(function(q){return q.r||q.nom;}))return;
    do{k=(k+p-1)%p;}while(D.base.sieges[k].r);
    if(k!==0&&Date.now()-D.depuis<20000)return;
    var mon=++jeton;occupe=true;msg(JOUEURS[i].nom+" réfléchit…");
    var depart=clone(G),r=jouerBot(i),arrivee=G;G=depart;render();
    attendre(mon,900,function(){
      rejouer(i,r,0,mon,function(){
        reporterTri(G,arrivee);G=arrivee;occupe=false;D.pas={s:i,steps:r.steps};
        if(r.fin!==undefined){finir(r.fin);return;}
        G.phase="bots";render();envoyer();
      });
    });
  }
  function charger2(){
    if(!D||D.lecture)return;D.lecture=true;var d=D;
    appel("rami_lire",{p_code:d.code}).then(function(l){
      d.lecture=false;if(D!==d||occupe)return;
      if(!l.length){ecrire(CLE_DUO,null);quitterDuo();demarrer();return;}
      if(l[0].version!==d.version){
        var sv=d.sauve;d.sauve=null;
        if(sv&&sv.version===l[0].version&&sv.G&&sv.G.tour===0){d.version=sv.version;d.base=local(l[0].etat);G=sv.G;afficherDuo();if(G.fin)afficherFin();else msg("On reprend ta partie.");}
        else recevoir(l[0]);
      }else tourSuivant();
    }).catch(function(){d.lecture=false;if(!G){lobbyMsg="Connexion impossible.";ouvrirLobby();}});
  }
  function afficherDuo(){
    lobby.hidden=true;$("rm-entree").hidden=true;zAccueil.hidden=true;zJeu.hidden=false;
    if($("rm-nouveau"))$("rm-nouveau").hidden=true;
    plein();render();if(chat)chat.maj();
  }
  function quitterDuo(){
    D=null;JOUEURS=SOLO;lobby.hidden=true;if($("rm-nouveau"))$("rm-nouveau").hidden=false;if(chat)chat.maj();
  }
  function reprendre(sd){
    jeton++;occupe=false;SEL={};dits={};nettoyerVols();sansIndice();G=null;
    D={code:sd.code,moi:sd.moi,version:-1,sauve:sd,depuis:Date.now(),noms:[]};
    if(!chat&&window.creerChatRami)chat=window.creerChatRami({appel:appel,code:function(){return D?D.code:"";},moi:function(){return D?D.moi:0;},noms:function(){return D?D.noms:[];}});
    zFin.hidden=true;zJeu.hidden=true;zAccueil.hidden=true;$("rm-entree").hidden=true;plein();charger2();
  }
  function distribuer(sieges,jok,mode,cumulAvant,manche){
    var S={sieges:sieges,jok:jok,mode:mode,j:sieges.map(function(){return {main:[],ouvert:false};}),stock:melanger(paquet(jok)),def:[],table:[],tour:(manche-1)%sieges.length,nt:1,fin:null,log:[],n:0,manche:manche,cumul:cumulAvant||sieges.map(function(){return 0;})};
    for(var k=0;k<13;k++)S.j.forEach(function(p){p.main.push(S.stock.pop());});
    S.def.push(S.stock.pop());return S;
  }
  function finDuo(){
    var F=G.fin,g=F.g;
    zFin.appendChild(el("h3",null,g===0?"Tu as gagné !":g==null?"Plus de cartes : match nul.":JOUEURS[g].nom+" a gagné cette manche."));
    zFin.appendChild(el("p","rm-scores",JOUEURS.map(function(j,i){return j.nom+" : "+F.sc[i]+" pt"+(F.sc[i]>1?"s":"");}).join("  ·  ")));
    if(G.mode==="infini")zFin.appendChild(el("p","rm-cumul","Totaux : "+JOUEURS.map(function(j,i){return j.nom+" "+signe(G.cumul[i]);}).join("  ·  ")));
    var bw=el("div","rm-fin-btns");
    function b(t,cls,fn){var x=el("button",cls,t);x.type="button";x.onclick=fn;bw.appendChild(x);}
    b("Manche suivante","sn-btn",function(){
      if(D.envoi||D.paquet)return;
      var n=G.sieges.length,inv=(n-D.decal)%n;
      var vue=pivot({sieges:G.sieges,j:G.j,cumul:G.cumul,tour:0,table:[],fin:null,log:[]},inv);
      var S=distribuer(vue.sieges,G.jok,G.mode,vue.cumul,(G.manche||1)+1),d=D;d.envoi=true;
      appel("rami_maj",{p_code:d.code,p_version:d.version,p_etat:S}).then(function(l){d.envoi=false;if(l.length){zFin.hidden=true;G=null;d.base=null;recevoir(l[0]);}else charger2();}).catch(function(){d.envoi=false;});
    });
    b("Quitter la partie","sd-btn",function(){ecrire(CLE_DUO,null);quitterDuo();G=null;demarrer();});
    zFin.appendChild(bw);
  }
  function ouvrirLobby(){
    jeton++;occupe=false;nettoyerVols();
    lobby.textContent="";lobby.hidden=false;zJeu.hidden=true;zAccueil.hidden=true;$("rm-entree").hidden=true;zFin.hidden=true;plein();
    function champ(t,v,max){var d=el("div","sn-pseudo"),l=el("label",null,t),x=el("input");x.value=v;x.maxLength=max;l.appendChild(x);d.appendChild(l);lobby.appendChild(d);return x;}
    function coche(t,on){var l=el("label","sn-texte"),x=el("input");x.type="checkbox";x.checked=!!on;l.append(x," "+t);lobby.appendChild(l);return x;}
    function b(t,fn,cls){var x=el("button",cls||"sn-btn",t);x.type="button";x.onclick=fn;lobby.appendChild(x);}
    lobby.appendChild(el("p","sn-titre","Rami à distance"));
    var nom=champ("Pseudo ",pseudo(),16);
    lobby.appendChild(el("p","sn-texte","Robots à ajouter (2 maximum)"));
    var rob=[1,2,3].map(function(r){return coche(SOLO[r].nom);});
    rob.forEach(function(x){x.onchange=function(){if(rob.filter(function(y){return y.checked;}).length>2)x.checked=false;};});
    var jok=coche("Avec jokers",true),inf=coche("Sans limites (points cumulés)",false);
    function entrerCode(c,moi){ecrire(CLE_DUO,{code:c,moi:moi});lobbyMsg="";lobby.hidden=true;reprendre({code:c,moi:moi});}
    function echec(t){lobbyMsg=t||"Connexion impossible.";ouvrirLobby();}
    b("Créer une partie",function(){
      var a="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",c="",i;for(i=0;i<6;i++)c+=au(a);
      var r=[];rob.forEach(function(x,k){if(x.checked)r.push({r:k+1});});
      var sieges=[{h:0,nom:nettoyer(nom.value)||"Abeille"}];
      if(r.length===2)sieges.push(r[0],{h:1,nom:null},r[1]);else sieges=sieges.concat([{h:1,nom:null}],r);
      appel("rami_creer",{p_code:c,p_etat:distribuer(sieges,jok.checked,inf.checked?"infini":"manche",null,1)}).then(function(){entrerCode(c,0);}).catch(function(){echec();});
    });
    var code=champ("Code reçu ","",6);code.autocapitalize="characters";
    b("Rejoindre",function(){
      var c=code.value.trim().toUpperCase();
      appel("rami_lire",{p_code:c}).then(function(l){
        if(!l.length)return echec("Aucune partie avec ce code.");
        var S=l[0].etat,p=S.sieges.filter(function(q){return q.h===1;})[0];
        if(p.nom)return echec("Cette partie a déjà deux joueurs.");
        p.nom=nettoyer(nom.value)||"Abeille";
        return appel("rami_maj",{p_code:c,p_version:l[0].version,p_etat:S}).then(function(x){if(x.length)entrerCode(c,1);else echec("Réessaie.");});
      }).catch(function(){echec();});
    });
    b("Retour",function(){lobbyMsg="";quitterDuo();demarrer();},"sd-btn");
    lobby.appendChild(el("p","sn-texte",lobbyMsg));
  }
  lobby.hidden=true;$("rm-entree").before(lobby);
  var cssDuo=document.createElement("style");
  cssDuo.textContent="#rami .rm-ib[hidden]{display:none}@media (max-width:420px){#rami .rm-ib{width:2.2rem;min-width:2.2rem;height:2.2rem;min-height:2.2rem}}";
  document.head.appendChild(cssDuo);
  (function(){
    var a=el("button","sd-btn","Jouer à deux à distance");a.type="button";a.onclick=ouvrirLobby;zAccueil.prepend(a);
    var nv=$("rm-nouveau");if(!nv)return;
    var q=el("button",nv.className,"⇄");q.type="button";q.title="Jouer à distance / quitter la partie à distance";q.setAttribute("aria-label",q.title);
    var conf=0;
    q.onclick=function(){
      if(!D){ouvrirLobby();return;}
      if(conf){clearTimeout(conf);conf=0;q.textContent="⇄";ecrire(CLE_DUO,null);quitterDuo();G=null;demarrer();return;}
      q.textContent="Quitter ?";conf=setTimeout(function(){conf=0;q.textContent="⇄";},3500);
    };
    nv.after(q);
  })();
  setInterval(function(){
    if(!D||!actif()||document.hidden||occupe)return;
    if(chat){chat.maj();chat.charger();}
    if(D.paquet){envoyer();return;}
    if(D.envoi||(G&&G.phase!=="bots"&&G.phase!=="fin"))return;
    charger2();
  },2500);
  entrer();
})();
