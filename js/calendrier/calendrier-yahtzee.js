/* Case 6 du calendrier de l’Avent : « Yahtzee contre Bzzz ».
   Règles officielles (13 cases, 3 lancers, bonus du haut à 63, Yahtzee 50, Yahtzee bonus +100 avec règle du joker).
   Au lancement de chaque partie, le script simule plusieurs parties de Bzzz et en garde une qui finit entre
   CIBLE_MIN et CIBLE_MAX points ; elle est ensuite rejouée tour par tour, avec animation.
   Si Inès bat Bzzz, la surprise est débloquée. Après DEFAITES_POUR_ATTENDRIR défaites, Bzzz s’attendrit et la lui offre quand même.
   L’ouverture de la case (date, clic) est gérée par js/jeux/miel-fleche.js, comme pour les autres cases.
   Sauvegarde sur l’appareil : partie en cours, bilan des parties, surprise débloquée. */
(function(){
  var sec=document.getElementById("yahtzee");if(!sec)return;

  /* ===================== RÉGLAGES ===================== */
  var NUMERO_CASE=6;
  var CIBLE_MIN=190,CIBLE_MAX=240;   /* fourchette de score de Bzzz à chaque partie */
  var DEFAITES_POUR_ATTENDRIR=3;      /* nombre de défaites après lequel Bzzz offre la surprise quand même */
  /* La surprise : à REMPLACER par la vraie. « lien » est facultatif (ex. "pj/surprise.pdf" ou une adresse web). */
  var SURPRISE={
    titre:"Ta surprise",
    texte:["Bzzz a mis quelque chose de côté pour toi, dans un coin de la ruche.","Dis à Loik que tu l’as débloquée : il saura quoi faire."],
    lien:"",
    lienTexte:"Ouvrir ma surprise"
  };

  /* ============================================================
     MOTEUR (aucun accès à la page) : règles, bot, génération de partie
     ============================================================ */
  var CATS=[
    {nom:"As",aide:"somme des 1"},{nom:"Deux",aide:"somme des 2"},{nom:"Trois",aide:"somme des 3"},
    {nom:"Quatre",aide:"somme des 4"},{nom:"Cinq",aide:"somme des 5"},{nom:"Six",aide:"somme des 6"},
    {nom:"Brelan",aide:"3 identiques · somme des dés"},{nom:"Carré",aide:"4 identiques · somme des dés"},
    {nom:"Full",aide:"3 + 2 identiques · 25"},{nom:"Petite suite",aide:"4 qui se suivent · 30"},
    {nom:"Grande suite",aide:"5 qui se suivent · 40"},{nom:"Yahtzee",aide:"5 identiques · 50"},
    {nom:"Chance",aide:"somme des dés"}
  ];
  var I_YAHTZEE=11;
  /* Espérance de gain habituelle de chaque case : le bot préfère la case où le score dépasse le plus cette moyenne */
  var BASE=[2.1,5.3,8.6,12.1,15.7,19.2,21.7,13.1,22.6,29.5,32.7,16.9,22.0];
  var POIDS_HAUT=1.0; /* poids du bonus de 35 points (les cases du haut valent un peu plus quand elles visent 63) */

  function compter(d){var c=[0,0,0,0,0,0],i;for(i=0;i<d.length;i++)c[d[i]-1]++;return c;}
  function somme(d){var s=0,i;for(i=0;i<d.length;i++)s+=d[i];return s;}
  function plusGrand(c){var m=0,i;for(i=0;i<6;i++)if(c[i]>m)m=c[i];return m;}
  function suite(c,n){var run=0,best=0,i;for(i=0;i<6;i++){if(c[i]>0){run++;if(run>best)best=run;}else run=0;}return best>=n;}
  function score(cat,c,s){
    if(cat<6)return c[cat]*(cat+1);
    var m=plusGrand(c);
    switch(cat){
      case 6:return m>=3?s:0;
      case 7:return m>=4?s:0;
      case 8:return(c.indexOf(3)>=0&&c.indexOf(2)>=0)?25:0;
      case 9:return suite(c,4)?30:0;
      case 10:return suite(c,5)?40:0;
      case 11:return m===5?50:0;
      default:return s;
    }
  }
  function pointsJoker(cat,s){return cat===8?25:cat===9?30:cat===10?40:s;}

  function nouvelleFeuille(){return{s:[null,null,null,null,null,null,null,null,null,null,null,null,null],yb:0};}

  /* Cases permises pour ces dés, avec les points (règles officielles, y compris Yahtzee bonus et joker) */
  function options(d,feuille){
    var c=compter(d),s=somme(d),res=[],i;
    if(plusGrand(c)===5&&feuille.s[I_YAHTZEE]!==null){
      var f=d[0],bonus=feuille.s[I_YAHTZEE]===50?100:0;
      if(feuille.s[f-1]===null)return[{cat:f-1,pts:5*f,bonus:bonus}];
      for(i=6;i<13;i++)if(i!==I_YAHTZEE&&feuille.s[i]===null)res.push({cat:i,pts:pointsJoker(i,s),bonus:bonus});
      if(res.length)return res;
      for(i=0;i<6;i++)if(feuille.s[i]===null)res.push({cat:i,pts:0,bonus:bonus});
      return res;
    }
    for(i=0;i<13;i++)if(feuille.s[i]===null)res.push({cat:i,pts:score(i,c,s),bonus:0});
    return res;
  }
  function inscrire(feuille,o){feuille.s[o.cat]=o.pts;if(o.bonus)feuille.yb++;}
  function totaux(feuille){
    var haut=0,bas=0,i;
    for(i=0;i<6;i++)if(feuille.s[i]!==null)haut+=feuille.s[i];
    for(i=6;i<13;i++)if(feuille.s[i]!==null)bas+=feuille.s[i];
    var bonus=haut>=63?35:0,yb=feuille.yb*100;
    return{haut:haut,bonus:bonus,bas:bas,yb:yb,total:haut+bonus+bas+yb};
  }

  /* ---------- Tables : toutes les mains (multi-ensembles de dés) et leur espérance ---------- */
  var H=null,HK=null,DID=null,SUB=null;
  function fact(n){return n<2?1:n*fact(n-1);}
  function generer(total){
    var out=[];
    (function rec(i,reste,cur){
      if(i===5){cur.push(reste);out.push(cur.slice());cur.pop();return;}
      for(var k=0;k<=reste;k++){cur.push(k);rec(i+1,reste-k,cur);cur.pop();}
    })(0,total,[]);
    return out;
  }
  function enDes(c){var d=[],i,k;for(i=0;i<6;i++)for(k=0;k<c[i];k++)d.push(i+1);return d;}
  function construire(){
    if(H)return;
    H=[];HK={};DID=[];SUB=[];
    var n,i,j,k;
    for(n=0;n<=5;n++)generer(n).forEach(function(c){HK[c.join("")]=H.length;H.push({c:c,n:n,out:[],pr:[],arr:enDes(c)});});
    for(i=0;i<H.length;i++){
      var h=H[i],m=5-h.n;
      if(m===0){DID.push(i);continue;}
      generer(m).forEach(function(r){
        var p=fact(m),f=[],q;
        for(q=0;q<6;q++){p/=fact(r[q]);f.push(h.c[q]+r[q]);}
        h.out.push(HK[f.join("")]);h.pr.push(p/Math.pow(6,m));
      });
    }
    for(i=0;i<H.length;i++){
      if(H[i].n!==5)continue;
      var c=H[i].c,subs=[];
      (function rec(f,cur){
        if(f===6){subs.push(HK[cur.join("")]);return;}
        for(var k2=0;k2<=c[f];k2++){cur.push(k2);rec(f+1,cur);cur.pop();}
      })(0,[]);
      SUB[i]=subs;
    }
  }
  function valeurOption(o){
    var v=o.pts-BASE[o.cat]+o.bonus;
    if(o.cat<6)v+=POIDS_HAUT*(o.pts-3*(o.cat+1));
    return v;
  }
  function meilleureOption(d,feuille){
    var opts=options(d,feuille),best=null,bv=-1e9,i,v;
    for(i=0;i<opts.length;i++){v=valeurOption(opts[i]);if(v>bv){bv=v;best=opts[i];}}
    return best;
  }
  function evaluer(feuille){
    construire();
    var N=H.length,V0=new Array(N),V1=new Array(N),V2=new Array(N),E1=new Array(N),E2=new Array(N);
    DID.forEach(function(di){V0[di]=valeurOption(meilleureOption(H[di].arr,feuille));});
    function etage(Vp,E,V){
      var i,j;
      for(i=0;i<N;i++){
        var h=H[i];
        if(h.n===5){E[i]=V0[i];continue;}
        var e=0;for(j=0;j<h.out.length;j++)e+=h.pr[j]*Vp[h.out[j]];
        E[i]=e;
      }
      DID.forEach(function(di){var b=-1e9,s=SUB[di],j2;for(j2=0;j2<s.length;j2++)if(E[s[j2]]>b)b=E[s[j2]];V[di]=b;});
    }
    etage(V0,E1,V1);etage(V1,E2,V2);
    return{E:[null,E1,E2]};
  }
  /* Quels dés garder (masque de 5 bits) quand il reste r relances ; 31 = tout garder */
  function choisirTenus(dice,r,T){
    var best=-1e9,bm=0,nb=-1,m,k;
    for(m=0;m<32;m++){
      var c=[0,0,0,0,0,0],n=0;
      for(k=0;k<5;k++)if(m&(1<<k)){c[dice[k]-1]++;n++;}
      var e=T.E[r][HK[c.join("")]];
      if(e>best+1e-9||(Math.abs(e-best)<=1e-9&&n>nb)){best=e;bm=m;nb=n;}
    }
    return bm;
  }
  function de(){return 1+Math.floor(Math.random()*6);}
  function tourBot(feuille){
    var T=evaluer(feuille),dice=[de(),de(),de(),de(),de()],rolls=[dice.slice()],holds=[],r=2,k;
    while(r>0){
      var m=choisirTenus(dice,r,T);
      if(m===31)break;
      var tenus=[];
      for(k=0;k<5;k++){tenus.push(!!(m&(1<<k)));if(!(m&(1<<k)))dice[k]=de();}
      holds.push(tenus);rolls.push(dice.slice());r--;
    }
    var o=meilleureOption(dice,feuille);
    inscrire(feuille,o);
    return{rolls:rolls,holds:holds,cat:o.cat,pts:o.pts,bonus:o.bonus};
  }
  function simulerPartie(){
    var f=nouvelleFeuille(),tours=[],i;
    for(i=0;i<13;i++)tours.push(tourBot(f));
    return{tours:tours,total:totaux(f).total};
  }
  /* Simule plusieurs parties et garde une qui tombe dans la fourchette voulue */
  function genererPartieBot(){
    var proche=null,i,g;
    for(i=0;i<5000;i++){
      g=simulerPartie();
      if(g.total>=CIBLE_MIN&&g.total<=CIBLE_MAX){g.essais=i+1;return g;}
      if(!proche||distanceCible(g.total)<distanceCible(proche.total))proche=g;
    }
    proche.essais=5000;return proche; /* secours quasi impossible : la partie la plus proche de la fourchette */
  }
  function distanceCible(t){return t<CIBLE_MIN?CIBLE_MIN-t:t>CIBLE_MAX?t-CIBLE_MAX:0;}

  window.YZ_REGLES={CATS:CATS,options:options,inscrire:inscrire,totaux:totaux,nouvelleFeuille:nouvelleFeuille};

  /* ============================================================
     INTERFACE
     ============================================================ */
  var $=function(i){return document.getElementById(i);};
  var CLE_PARTIE="yahtzee-partie",CLE_BILAN="yahtzee-bilan",CLE_SURPRISE="yahtzee-surprise";
  var reduit=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var zAccueil=$("yz-accueil"),zJeu=$("yz-jeu"),zFin=$("yz-fin"),zDes=$("yz-des"),zTour=$("yz-tour"),zTexte=$("yz-texte"),
      zAbeille=$("yz-abeille"),zCorps=$("yz-corps"),btnCommencer=$("yz-commencer"),btnLancer=$("yz-lancer"),btnVite=$("yz-vite"),
      btnNouveau=$("yz-nouveau"),btnSon=$("yz-son"),btnRejouer=$("yz-rejouer"),zBilan=$("yz-bilan"),zSurHaut=$("yz-surprise-haut");
  if(!zDes||!zCorps||!btnLancer||!zTexte||!btnSon)return;

  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
  function lire(cle,def){try{var v=JSON.parse(localStorage.getItem(cle));return v==null?def:v;}catch(e){return def;}}
  function ecrire(cle,val){try{localStorage.setItem(cle,JSON.stringify(val));}catch(e){}}
  function actif(){return location.hash==="#yahtzee";}
  /* Venue de l’onglet Jeux : pas de surprise (ni affichée, ni débloquée). */
  function libre(){return !!(window.origineJeu&&window.origineJeu());}
  function pluriel(n,mot){return n+" "+mot+(n>1?"s":"");}
  function au(t){return t[Math.floor(Math.random()*t.length)];}

  var P=null;                       /* partie en cours (sauvegardée sur l’appareil) */
  var V={des:null,tenus:[false,false,false,false,false]}; /* ce qui est affiché sur la table */
  var jeton=0,occupe=false,vite=false;

  /* ---------- Textes de Bzzz ---------- */
  var T_DEBUT_MOI=["À toi, Inès. Lance les dés !","C’est ton tour. Les dés t’attendent.","Je te laisse les dés. Bzzz…"];
  var T_DEBUT_BOT=["À moi ! Bzzz bzzz…","Mon tour. Je fais chauffer mes ailes.","Voyons ce que les dés me réservent."];
  var T_BIEN=["Bien joué.","Noté !","Hmm, pas mal du tout.","Je note ça dans un coin de ma tête."];
  var T_ZERO=["Un zéro en {c}… ça arrive aux meilleures.","Aïe. Parfois, sacrifier une case, c’est de la stratégie.","Zéro en {c}. Je ne dirai rien. Bzzz."];

  /* ---------- Image de l’abeille : la même que sur le reste du site ---------- */
  function image(){
    var src="",b=document.querySelector("#transition .bee");
    if(b)src=b.getAttribute("src")||"";
    if(!src&&window.POLLEN)src=POLLEN.orig||"";
    if(src&&zAbeille&&zAbeille.getAttribute("src")!==src)zAbeille.setAttribute("src",src);
  }

  /* ---------- Sauvegarde ---------- */
  function sauver(){
    if(!P)return;
    ecrire(CLE_PARTIE,{v:1,bot:P.bot,moi:P.moi,botN:P.botN,ronde:P.ronde,phase:P.phase,des:P.des,lancers:P.lancers,tenus:P.tenus,resultat:P.resultat||null,debloque:P.debloque||null});
  }
  function feuilleValide(f){return f&&Array.isArray(f.s)&&f.s.length===13&&typeof f.yb==="number"&&f.s.every(function(x){return x===null||typeof x==="number";});}
  function charger(){
    var s=lire(CLE_PARTIE,null);
    if(!s||s.v!==1||!s.bot||!Array.isArray(s.bot.tours)||s.bot.tours.length!==13||!feuilleValide(s.moi))return null;
    if(typeof s.ronde!=="number"||s.ronde<0||s.ronde>13||typeof s.botN!=="number"||s.botN<0||s.botN>13)return null;
    if(["moi","bot","fin"].indexOf(s.phase)<0)return null;
    var ok=s.bot.tours.every(function(t){return t&&Array.isArray(t.rolls)&&t.rolls.length>=1&&t.rolls.length<=3&&Array.isArray(t.holds)&&typeof t.cat==="number"&&typeof t.pts==="number";});
    if(!ok)return null;
    var p={bot:s.bot,moi:s.moi,botN:s.botN,ronde:s.ronde,phase:s.phase,des:Array.isArray(s.des)&&s.des.length===5?s.des:null,
      lancers:typeof s.lancers==="number"?s.lancers:3,tenus:Array.isArray(s.tenus)&&s.tenus.length===5?s.tenus:[false,false,false,false,false],
      resultat:s.resultat,debloque:s.debloque,botF:nouvelleFeuille()};
    for(var i=0;i<p.botN;i++)inscrire(p.botF,{cat:p.bot.tours[i].cat,pts:p.bot.tours[i].pts,bonus:p.bot.tours[i].bonus});
    return p;
  }
  function bilan(){var b=lire(CLE_BILAN,{v:0,d:0,n:0});return{v:+b.v||0,d:+b.d||0,n:+b.n||0};}

  /* ---------- Temps ---------- */
  function vit(){return reduit?.12:(vite?.2:1);}
  function att(ms,tk){return new Promise(function(ok){setTimeout(function(){ok(tk===jeton);},ms*vit());});}
  function dire(t){zTexte.textContent=t;}

  /* ---------- Sons (synthétisés, aucun fichier audio) ---------- */
  var CLE_SON="yahtzee-son";
  var sonActif=lire(CLE_SON,true)!==false,AC=null,MAITRE=null,BRUIT=null;
  function audio(){
    if(!sonActif)return null;
    if(!AC){
      try{
        var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
        AC=new C();MAITRE=AC.createGain();MAITRE.gain.value=.55;MAITRE.connect(AC.destination);
        BRUIT=AC.createBuffer(1,AC.sampleRate*.2,AC.sampleRate);
        var d=BRUIT.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      }catch(e){AC=null;return null;}
    }
    if(AC.state==="suspended"&&AC.resume)AC.resume().catch(function(){});
    return AC;
  }
  /* une note : fréquence (Hz), départ (s), durée (s), forme d’onde, volume, fréquence d’arrivée facultative */
  function note(f,dep,dur,type,vol,f2){
    var c=audio();if(!c)return;
    var t=c.currentTime+dep,o=c.createOscillator(),g=c.createGain();
    o.type=type||"sine";o.frequency.setValueAtTime(f,t);
    if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||.2,t+.012);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g);g.connect(MAITRE);o.start(t);o.stop(t+dur+.03);
  }
  function clac(dep,vol,freq){
    var c=audio();if(!c)return;
    var t=c.currentTime+dep,s2=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
    s2.buffer=BRUIT;f.type="bandpass";f.frequency.value=freq||2200+Math.random()*1800;f.Q.value=1.4;
    g.gain.setValueAtTime(vol||.35,t);g.gain.exponentialRampToValueAtTime(0.0001,t+.035);
    s2.connect(f);f.connect(g);g.connect(MAITRE);s2.start(t,Math.random()*.1);s2.stop(t+.05);
  }
  function sonRoule(){
    var t=0,gap=.03,i=0;
    while(t<.6){clac(t,.22+Math.random()*.2);t+=gap;gap*=1.09+Math.random()*.05;i++;}
  }
  function sonPose(){note(190,0,.09,"triangle",.16,120);clac(0,.22,1500);}
  function sonTenir(on){note(on?560:420,0,.07,"triangle",.14,on?700:340);}
  /* Même bourdonnement que celui de Bzzz sur le marché de Noël (case 5) : mêmes réglages, durée fixe d’environ 0,4 s. */
  function sonBzzz(){
    var c=audio();if(!c)return;
    var t=c.currentTime,o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter(),l=c.createOscillator(),lg=c.createGain();
    o.type="sawtooth";o.frequency.setValueAtTime(190,t);o.frequency.linearRampToValueAtTime(235,t+.18);o.frequency.linearRampToValueAtTime(170,t+.36);
    f.type="lowpass";f.frequency.value=900;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045,t+.04);g.gain.setValueAtTime(.045,t+.28);g.gain.linearRampToValueAtTime(0,t+.4);
    l.frequency.value=34;lg.gain.value=.025;l.connect(lg);lg.connect(g.gain);
    o.connect(f);f.connect(g);g.connect(MAITRE);o.start(t);l.start(t);o.stop(t+.45);l.stop(t+.45);
  }
  function sonCase(pts){
    if(pts===0){note(247,0,.16,"triangle",.17,185);note(185,.14,.26,"triangle",.17,140);return;}
    note(659,0,.12,"triangle",.2);note(784,.08,.18,"triangle",.2);
    if(pts>=25){note(988,.17,.26,"triangle",.2);}
  }
  function sonYahtzee(){
    [523,659,784,1047,1319,1568].forEach(function(f,i){note(f,i*.075,.2,"triangle",.2);});
    [523,659,784,1047].forEach(function(f){note(f,.5,.7,"sine",.12);});
  }
  function sonVictoire(){
    [523,659,784,1047].forEach(function(f,i){note(f,i*.14,.3,"triangle",.2);});
    [523,659,784,1047].forEach(function(f){note(f,.6,.9,"sine",.12);});
  }
  function sonAttendri(){
    [[659,0],[784,.28],[1047,.56],[988,.9],[784,1.2],[1047,1.55]].forEach(function(n){note(n[0],n[1],.6,"sine",.16);});
    [523,659,784].forEach(function(f){note(f,1.55,1.4,"sine",.09);});
  }
  function sonDefaite(){note(392,0,.3,"triangle",.15);note(330,.28,.3,"triangle",.15);note(262,.56,.5,"triangle",.15);}

  window.YZ_SONS={roule:sonRoule,pose:sonPose,tenir:sonTenir,"case":sonCase,yahtzee:sonYahtzee,victoire:sonVictoire};

  /* ---------- Dés ---------- */
  var MOTIFS=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
  var boutons=[];
  (function(){
    for(var k=0;k<5;k++)(function(k){
      var b=el("button","yz-de vide");b.type="button";
      for(var j=0;j<9;j++)b.appendChild(document.createElement("i"));
      b.addEventListener("click",function(){basculerTenu(k);});
      zDes.appendChild(b);boutons.push(b);
    })(k);
  })();
  function poser(k,v){
    var b=boutons[k];if(b._v===v)return;b._v=v;
    var pts=b.children,j;
    for(j=0;j<9;j++)pts[j].className=MOTIFS[v].indexOf(j)>=0?"on":"";
    b.classList.toggle("vide",!v);
  }
  function peutTenir(){return !!P&&P.phase==="moi"&&!occupe&&P.lancers>=1&&P.lancers<=2;}
  function rendreDes(){
    for(var k=0;k<5;k++){
      var v=V.des?V.des[k]:0,g=!!V.tenus[k]&&v>0,b=boutons[k];
      if(!b.classList.contains("roule"))poser(k,v);
      b.classList.toggle("garde",g);
      b.disabled=!peutTenir();
      b.setAttribute("aria-pressed",g?"true":"false");
      b.setAttribute("aria-label",v?"Dé "+(k+1)+" : "+v+(g?", gardé":""):"Dé "+(k+1)+" : pas encore lancé");
    }
  }
  function animerDes(idx,vals,cible,tk){
    return new Promise(function(fin){
      if(reduit||vite){clac(0,.3);idx.forEach(function(k){cible[k]=vals[k];});rendreDes();fin(tk===jeton);return;}
      sonRoule();
      var t0=performance.now(),duree=620*vit(),fini={};
      idx.forEach(function(k){boutons[k].classList.add("roule");poser(k,de());});
      var iv=setInterval(function(){
        if(tk!==jeton){clearInterval(iv);idx.forEach(function(k){boutons[k].classList.remove("roule");});fin(false);return;}
        var t=performance.now()-t0,reste=0;
        idx.forEach(function(k,n){
          if(fini[k])return;
          if(t>=duree+n*110){fini[k]=1;boutons[k].classList.remove("roule");poser(k,vals[k]);cible[k]=vals[k];sonPose();}
          else{poser(k,de());reste++;}
        });
        if(!reste){clearInterval(iv);rendreDes();fin(true);}
      },75);
    });
  }
  function basculerTenu(k){
    if(!peutTenir())return;
    P.tenus[k]=!P.tenus[k];V.tenus=P.tenus;sonTenir(P.tenus[k]);
    sauver();rendreDes();
  }

  /* ---------- Feuille de score ---------- */
  var corps=zCorps,lignes=[],L_SOUS,L_BONUS,L_YB,L_TOTAL;
  function ligne(cls,titre,aide){
    var tr=el("tr",cls),th=el("th",null,titre);th.scope="row";
    if(aide)th.appendChild(el("small",null,aide));
    var a=el("td","moi"),b=el("td","bzzz");
    tr.appendChild(th);tr.appendChild(a);tr.appendChild(b);corps.appendChild(tr);
    return{tr:tr,a:a,b:b};
  }
  (function(){
    var i;
    for(i=0;i<6;i++)lignes[i]=ligne("",CATS[i].nom,CATS[i].aide);
    L_SOUS=ligne("sous","Sous-total","63 ou plus : bonus de 35");
    L_BONUS=ligne("sous","Bonus du haut","+35");
    for(i=6;i<13;i++)lignes[i]=ligne("",CATS[i].nom,CATS[i].aide);
    L_YB=ligne("sous","Yahtzee bonus","+100 par Yahtzee en plus");
    L_TOTAL=ligne("total","Total","");
  })();
  function peutChoisir(){return !!P&&P.phase==="moi"&&!occupe&&!!P.des&&P.lancers<3;}
  function poserCell(td,txt){td.textContent=txt==null?"":String(txt);td.classList.remove("nouveau");}
  function rendreFeuille(){
    if(!P)return;
    var tM=totaux(P.moi),tB=totaux(P.botF),choix=peutChoisir()?options(P.des,P.moi):[],i,k;
    for(i=0;i<13;i++){
      var L=lignes[i];
      L.tr.classList.remove("choix");
      poserCell(L.b,P.botF.s[i]);
      if(P.moi.s[i]!==null){poserCell(L.a,P.moi.s[i]);continue;}
      poserCell(L.a,"");
      for(k=0;k<choix.length;k++)if(choix[k].cat===i){
        var o=choix[k],bt=el("button","yz-opt"+(o.pts===0?" zero":""),String(o.pts));
        bt.type="button";bt.setAttribute("data-cat",String(i));
        bt.setAttribute("aria-label",CATS[i].nom+" : inscrire "+pluriel(o.pts,"point"));
        L.a.appendChild(bt);
      }
    }
    function haut(t){return t.haut+" / 63";}
    poserCell(L_SOUS.a,haut(tM));poserCell(L_SOUS.b,haut(tB));
    function bon(f,t){var plein=true,j;for(j=0;j<6;j++)if(f.s[j]===null)plein=false;return t.bonus?"+35":(plein?"0":"");}
    poserCell(L_BONUS.a,bon(P.moi,tM));poserCell(L_BONUS.b,bon(P.botF,tB));
    poserCell(L_YB.a,tM.yb?"+"+tM.yb:"");poserCell(L_YB.b,tB.yb?"+"+tB.yb:"");
    poserCell(L_TOTAL.a,tM.total);poserCell(L_TOTAL.b,tB.total);
  }
  corps.addEventListener("click",function(e){
    var bt=e.target.closest&&e.target.closest(".yz-opt");
    if(bt)choisirCase(+bt.getAttribute("data-cat"));
  });

  function rendreTour(){
    if(!P)return;
    var t="";
    if(P.phase==="fin")t="Partie terminée";
    else{
      t="Tour "+Math.min(13,P.ronde+1)+" sur 13 · ";
      if(P.phase==="bot")t+="Tour de Bzzz";
      else t+="À toi de jouer"+(P.lancers<3?" · "+(P.lancers>0?pluriel(P.lancers,"lancer")+" restant"+(P.lancers>1?"s":""):"plus de lancer"):"");
    }
    zTour.textContent=t;
    zJeu.classList.toggle("tour-bot",P.phase==="bot");
  }
  function rendreBoutons(){
    if(!P)return;
    var moi=P.phase==="moi";
    btnLancer.hidden=!moi;
    if(moi){
      btnLancer.disabled=occupe||P.lancers<1;
      btnLancer.textContent=P.lancers===3?"Lancer les dés":P.lancers>0?"Relancer les dés non gardés":"Choisis une case dans ta colonne";
    }
  }
  function rendreBilan(){
    var b=bilan();
    zBilan.textContent="";
    var a=el("span",null,"Victoires d’Inès : "),x=el("b",null,String(b.v));a.appendChild(x);
    var c=el("span",null,"Victoires de Bzzz : "),y=el("b",null,String(b.d));c.appendChild(y);
    zBilan.appendChild(a);zBilan.appendChild(c);
    if(b.n){var n=el("span",null,"Égalités : "),z=el("b",null,String(b.n));n.appendChild(z);zBilan.appendChild(n);}
    zBilan.hidden=!(b.v||b.d||b.n);
  }
  function rendreTout(){rendreDes();rendreFeuille();rendreTour();rendreBoutons();rendreBilan();}
  function synchroniserVue(){
    if(!P)return;
    V.des=P.des;V.tenus=P.tenus;
  }
  function afficher(){
    zAccueil.hidden=!!P;zJeu.hidden=!P;
    zFin.hidden=!(P&&P.phase==="fin");
    if(!P)return;
    rendreTout();
  }

  /* ---------- Surprise ---------- */
  function carteSurprise(){
    var c=el("div","yz-surprise");
    c.appendChild(el("h3",null,"🎁 "+SURPRISE.titre));
    SURPRISE.texte.forEach(function(t){c.appendChild(el("p",null,t));});
    if(SURPRISE.lien){
      var a=el("a","sn-btn yz-lien",SURPRISE.lienTexte||"Ouvrir ma surprise");
      a.href=SURPRISE.lien;a.target="_blank";a.rel="noopener";c.appendChild(a);
    }
    return c;
  }
  function rendreSurpriseHaut(){
    zSurHaut.textContent="";
    var debloquee=lire(CLE_SURPRISE,null);
    if(libre()||!debloquee)return;
    if(P&&P.phase==="fin"&&P.debloque)return; /* elle est déjà affichée dans le bilan de la partie */
    var d=el("details","yz-surprise-d"),s=el("summary",null,"🎁 Ta surprise");
    d.appendChild(s);d.appendChild(carteSurprise());zSurHaut.appendChild(d);
  }

  /* ---------- Déroulement ---------- */
  function nouvellePartie(){
    jeton++;occupe=false;
    P={bot:genererPartieBot(),moi:nouvelleFeuille(),botF:nouvelleFeuille(),botN:0,ronde:0,phase:"moi",des:null,lancers:3,tenus:[false,false,false,false,false],resultat:null,debloque:null};
    synchroniserVue();sauver();
    rendreSurpriseHaut();afficher();
    dire("Bonne chance, Inès. Je joue sérieusement, je te préviens.");
    btnLancer.focus({preventScroll:true});
  }

  async function lancerMoi(){
    if(occupe||!P||P.phase!=="moi"||P.lancers<1)return;
    var premier=P.lancers===3,idx=[],k,tk=jeton;
    if(premier){P.tenus=[false,false,false,false,false];P.des=[0,0,0,0,0];idx=[0,1,2,3,4];}
    else for(k=0;k<5;k++)if(!P.tenus[k])idx.push(k);
    if(!idx.length){dire("Tu gardes tous les dés : choisis une case dans ta colonne.");return;}
    var tenusAvant=P.tenus.slice();
    for(k=0;k<idx.length;k++)P.des[idx[k]]=de();
    P.lancers--;
    if(P.lancers===0)P.tenus=[false,false,false,false,false];
    sauver(); /* le résultat est noté avant l’animation : quitter la page ne permet pas de relancer */
    occupe=true;V.des=P.des;V.tenus=tenusAvant;
    rendreBoutons();rendreDes();rendreFeuille();rendreTour();
    var ok=await animerDes(idx,P.des,V.des,tk);
    occupe=false;
    if(!ok)return;
    V.tenus=P.tenus;
    rendreTout();
    var c=compter(P.des);
    if(plusGrand(c)===5){sonYahtzee();dire("Cinq dés identiques ! Inès, tu tiens un Yahtzee !"+(P.moi.s[I_YAHTZEE]!==null?" Règle du joker : seules certaines cases sont permises.":""));}
    else if(P.lancers===0)dire("Dernier lancer. Choisis une case dans ta colonne.");
    else if(premier)dire("Touche les dés à garder, puis relance. Ou inscris déjà tes points dans ta colonne.");
    else dire("Tu peux encore garder des dés et relancer, ou choisir une case.");
  }

  async function choisirCase(cat){
    if(!peutChoisir())return;
    var o=options(P.des,P.moi).filter(function(x){return x.cat===cat;})[0];
    if(!o)return;
    var tk=++jeton;
    inscrire(P.moi,o);
    if(cat===I_YAHTZEE&&o.pts===50)sonYahtzee();else sonCase(o.pts);
    P.phase="bot";P.tenus=[false,false,false,false,false];
    sauver();
    V.tenus=P.tenus;
    rendreTout();
    lignes[cat].a.classList.add("nouveau");
    var nom=CATS[cat].nom.toLowerCase(),t;
    if(o.bonus)t="Un Yahtzee de plus : +100 points ! Je vais finir par me méfier.";
    else if(cat===I_YAHTZEE&&o.pts===50)t="YAHTZEE ! Bravo Inès, j’en bourdonne de joie.";
    else if(cat===10&&o.pts===40)t="Une grande suite ! Joli.";
    else if(o.pts===0)t=au(T_ZERO).replace("{c}",nom);
    else t=Math.random()<.5?au(T_BIEN):"";
    if(t){dire(t);if(!await att(1500,tk))return;}
    else if(!await att(500,tk))return;
    tourBzzz();
  }

  function phraseGarde(tenus,dice){
    var v=[];
    tenus.forEach(function(t,k){if(t)v.push(dice[k]);});
    v.sort();
    if(!v.length)return "Je relance tout !";
    if(v.length===1)return "Je garde le "+v[0]+" et je relance le reste.";
    return "Je garde les "+v.slice(0,-1).join(", ")+" et "+v[v.length-1]+", et je relance le reste.";
  }
  function phraseCase(t){
    var nom=CATS[t.cat].nom.toLowerCase();
    if(t.bonus)return "Un Yahtzee de plus ! +100 points, et "+pluriel(t.pts,"point")+" en "+nom+" !";
    if(t.cat===I_YAHTZEE&&t.pts===50)return "YAHTZEE ! Bzzzzz ! 50 points !";
    if(t.pts===0)return "Zéro en "+nom+"… on va faire comme si c’était voulu.";
    return "J’inscris "+pluriel(t.pts,"point")+" en "+nom+".";
  }

  /* Bzzz rejoue, tour par tour, la partie tirée au lancement */
  async function tourBzzz(){
    var tk=++jeton,i=P.ronde,t=P.bot.tours[i],n,k;
    P.phase="bot";sauver();
    occupe=true;
    V.des=[0,0,0,0,0];V.tenus=[false,false,false,false,false];
    rendreTout();
    dire(au(T_DEBUT_BOT));sonBzzz();
    if(!await att(900,tk))return;
    for(n=0;n<t.rolls.length;n++){
      var idx=[];
      for(k=0;k<5;k++)if(n===0||!t.holds[n-1][k])idx.push(k);
      if(n>0)dire("Je relance…");
      if(!await animerDes(idx,t.rolls[n],V.des,tk))return;
      if(plusGrand(compter(t.rolls[n]))===5&&n<2)dire("Cinq dés identiques ?! Bzzz !");
      if(!await att(750,tk))return;
      if(n<t.holds.length){
        V.tenus=t.holds[n].slice();rendreDes();
        dire(phraseGarde(t.holds[n],t.rolls[n]));
        if(!await att(1300,tk))return;
      }
    }
    V.tenus=[false,false,false,false,false];rendreDes();
    if(t.rolls.length<3&&t.rolls.length-1===t.holds.length){dire("Je garde tout, ça me va très bien.");if(!await att(900,tk))return;}
    lignes[t.cat].tr.classList.add("choix");
    dire(phraseCase(t));
    if(t.cat===I_YAHTZEE&&t.pts===50)sonYahtzee();else{sonCase(t.pts);if(t.bonus)sonYahtzee();}
    if(!await att(1200,tk))return;
    inscrire(P.botF,{cat:t.cat,pts:t.pts,bonus:t.bonus});
    P.botN++;P.ronde++;occupe=false;
    if(P.ronde>=13){terminer();return;}
    P.phase="moi";P.lancers=3;P.des=null;P.tenus=[false,false,false,false,false];
    sauver();synchroniserVue();
    rendreTout();
    lignes[t.cat].b.classList.add("nouveau");
    dire(au(T_DEBUT_MOI));
    if(document.activeElement===document.body||sec.contains(document.activeElement))btnLancer.focus({preventScroll:true});
  }

  /* ---------- Fin de partie ---------- */
  function terminer(){
    var a=totaux(P.moi).total,b=totaux(P.botF).total;
    P.resultat=a>b?"gagne":a<b?"perdu":"egalite";
    P.phase="fin";
    var dernier=P.bot.tours[12].rolls;P.des=dernier[dernier.length-1].slice(); /* la table garde les derniers dés de Bzzz */
    var B=bilan(),deja=lire(CLE_SURPRISE,null);
    if(P.resultat==="gagne")B.v++;else if(P.resultat==="perdu")B.d++;else B.n++;
    if(!deja&&!libre()){
      if(P.resultat==="gagne"){ecrire(CLE_SURPRISE,"gagne");P.debloque="gagne";}
      else if(P.resultat==="perdu"&&B.d>=DEFAITES_POUR_ATTENDRIR){ecrire(CLE_SURPRISE,"attendri");P.debloque="attendri";}
    }
    ecrire(CLE_BILAN,B);
    sauver();
    synchroniserVue();
    rendreSurpriseHaut();afficher();afficherFin(true);
  }
  function afficherFin(neuf){
    if(!P||P.phase!=="fin")return;
    var a=totaux(P.moi).total,b=totaux(P.botF).total,B=bilan(),deja=!!lire(CLE_SURPRISE,null);
    var titre,paras=[],deb=libre()?null:P.debloque;
    if(P.resultat==="gagne"){
      if(deb==="gagne"){
        titre="Inès a battu Bzzz !";
        paras=["Je n’y crois pas… Tu m’as battu, et proprement.","Une promesse est une promesse : voici ta surprise."];
      }else{titre="Encore une victoire !";paras=["Tu continues de me battre. Et moi, je continue d’être ravi."];}
    }else if(P.resultat==="perdu"){
      if(deb==="attendri"){
        titre="Bzzz s’attendrit";
        paras=["Trois défaites, et tu as chaque fois relancé les dés avec le sourire.",
               "J’ai fini par comprendre que je n’avais pas envie de gagner contre toi. Cette surprise est à toi, de toute façon. Elle l’a toujours été."];
      }else if(deja){titre="Bzzz gagne cette fois";paras=["Tu auras ta revanche quand tu voudras."];}
      else if(B.d<=1){titre="Bzzz gagne cette partie";paras=["Les dés m’ont bien aimé. Une revanche ?"];}
      else{titre="Bzzz gagne encore";paras=["Les dés m’aiment bien aujourd’hui, mais tu t’en approches. Une revanche ?"];}
    }else{
      titre="Égalité !";paras=["Au point près… je n’avais jamais vu ça dans la ruche. Une revanche, pour nous départager ?"];
    }
    $("yz-fin-titre").textContent=titre;
    $("yz-fin-scores").textContent="Inès : "+pluriel(a,"point")+" · Bzzz : "+pluriel(b,"point");
    var zt=$("yz-fin-texte");zt.textContent="";
    paras.forEach(function(p){zt.appendChild(el("p",null,p));});
    var zs=$("yz-fin-surprise");zs.textContent="";
    if(deb)zs.appendChild(carteSurprise());
    btnRejouer.textContent=deja||deb?"Rejouer pour le plaisir":"Rejouer";
    zFin.hidden=false;
    dire(P.resultat==="gagne"?"Bravo, Inès !":P.resultat==="perdu"?"Bien joué, Inès.":"Égalité parfaite !");
    if(neuf){
      if(P.debloque&&window.abeilleReussite)abeilleReussite();
      if(P.resultat==="gagne")sonVictoire();else if(P.debloque==="attendri")sonAttendri();else if(P.resultat==="perdu")sonDefaite();else sonCase(30);
      zFin.scrollIntoView({behavior:reduit?"auto":"smooth",block:"start"});
    }
  }

  /* ---------- Entrée / sortie de la page ---------- */
  function demarrer(){
    occupe=false;jeton++;
    image();
    P=charger();
    synchroniserVue();
    rendreSurpriseHaut();rendreBilan();
    afficher();
    if(!P)return;
    if(P.phase==="bot"){
      V.des=P.des; /* le tour de Bzzz repart du début */
      tourBzzz();
    }else if(P.phase==="fin"){
      afficherFin(false);
    }else{
      dire(P.lancers===3?"On reprend ? À toi de lancer les dés, Inès.":"On reprend là où tu t’étais arrêtée.");
    }
  }
  function entrer(){
    if(!actif()){jeton++;occupe=false;return;}
    if(!window.caseOuverte){demarrer();return;}
    window.caseOuverte(NUMERO_CASE).then(function(o){
      if(!actif())return;
      if(!o){location.hash="#a-venir";return;}
      demarrer();
    });
  }

  btnCommencer.addEventListener("click",nouvellePartie);
  btnLancer.addEventListener("click",lancerMoi);
  btnRejouer.addEventListener("click",nouvellePartie);
  function rendreSon(){
    btnSon.setAttribute("aria-pressed",sonActif?"true":"false");
    btnSon.textContent=sonActif?"🔊 Son activé":"🔇 Son coupé";
  }
  btnSon.addEventListener("click",function(){
    sonActif=!sonActif;ecrire(CLE_SON,sonActif);rendreSon();
    if(sonActif){sonTenir(true);}
  });
  rendreSon();
  btnVite.addEventListener("click",function(){
    vite=!vite;btnVite.setAttribute("aria-pressed",vite?"true":"false");
    btnVite.textContent=vite?"Vitesse normale":"Accélérer Bzzz";
  });
  var confirmer=0;
  btnNouveau.addEventListener("click",function(){
    if(confirmer){clearTimeout(confirmer);confirmer=0;btnNouveau.textContent="Recommencer";nouvellePartie();return;}
    btnNouveau.textContent="Sûre ? Touche encore";
    confirmer=setTimeout(function(){confirmer=0;btnNouveau.textContent="Recommencer";},3500);
  });
  document.addEventListener("keydown",function(e){
    if(!actif()||zJeu.hidden||sec.classList.contains("mode-duo")||e.ctrlKey||e.metaKey||e.altKey)return;
    var t=e.target;if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))return;
    if(e.key>="1"&&e.key<="5")basculerTenu(+e.key-1);
    else if(e.key==="r"||e.key==="R")lancerMoi();
  });
  window.addEventListener("hashchange",entrer);
  document.addEventListener("visibilitychange",function(){
    /* page cachée pendant un tour de Bzzz : on le rejoue depuis le début au retour */
    if(!actif())return;
    if(document.hidden){if(P&&P.phase==="bot"){jeton++;occupe=false;}}
    else if(P&&P.phase==="bot"&&!occupe)demarrer();
  });
  entrer();
})();
