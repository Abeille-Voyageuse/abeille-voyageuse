/* Livres audio du calendrier de l’Avent : case 4 « Trévor et la salade de fruits », case 11 « Bzz et Bzztiret à Legami City », case 14 musique « Cœur », case 19 « La lumière des lucioles » (data-fin = message de fin).
   Chaque <section class="la-page"> d’index.html a son propre lecteur : l’abeille marque l’avancée dans l’enregistrement et le miel remplit la durée déjà écoutée.
   Commandes : lecture / pause, −10 s, +10 s, vitesses ×0,5 / ×1 / ×2.
   Le fichier audio est dans pj/ (attribut src de l’<audio class="la-audio"> de chaque section).
   data-titre : titre affiché par le téléphone (écran verrouillé, casque).
   data-case : si présent, la page renvoie au calendrier tant que cette case n’est pas ouverte.
   L’ouverture de la case (date, clic) est gérée par js/jeux/miel-fleche.js, comme pour les autres cases. */
(function(){
 [].forEach.call(document.querySelectorAll("section.la-page"),function(sec){
  var $=function(c){return sec.querySelector("."+c);};
  var audio=$("la-audio"),piste=$("la-piste"),seek=$("la-seek"),abeille=$("la-abeille"),
      cur=$("la-cur"),dur=$("la-dur"),play=$("la-play"),moins=$("la-moins"),plus=$("la-plus"),st=$("la-statut"),
      vit=sec.querySelectorAll(".la-vitesse .sd-btn"),
      HASH="#"+sec.id,TITRE=sec.getAttribute("data-titre")||"",CASE=+sec.getAttribute("data-case")||0;
  if(!audio||!piste||!seek||!play||!cur||!dur||!st)return;
  var PAS=10,raf=0,glisse=false,dernierTexte=-1,vuMeta=false;

  function duree(){var d=audio.duration;return isFinite(d)&&d>0?d:0;}
  function fmt(s){s=Math.max(0,Math.floor(s||0));var m=Math.floor(s/60),r=s%60;return m+":"+(r<10?"0":"")+r;}
  function dit(s){s=Math.max(0,Math.floor(s||0));var m=Math.floor(s/60),r=s%60;return (m?m+" min ":"")+r+" s";}
  function statut(t){st.textContent=t||"";}

  /* L’abeille suit la même image que celle du site (elle change avec le mode « coccinelle ») */
  function image(){
    var src="",b=document.querySelector("#transition .bee");
    if(b)src=b.getAttribute("src")||"";
    if(!src&&window.POLLEN)src=POLLEN.orig||"";
    if(src&&abeille.getAttribute("src")!==src)abeille.setAttribute("src",src);
  }

  function dessiner(){
    var d=duree(),t=audio.currentTime||0,p=d?Math.min(1,t/d):0;
    piste.style.setProperty("--p",p.toFixed(5));
    cur.textContent=fmt(t);
    if(!glisse)seek.value=Math.round(p*1000);
    var s=Math.floor(t);
    if(s!==dernierTexte){
      dernierTexte=s;
      seek.setAttribute("aria-valuetext",d?dit(t)+" sur "+dit(d):dit(t));
    }
  }
  function boucle(){dessiner();if(!audio.paused&&!audio.ended)raf=requestAnimationFrame(boucle);else raf=0;}
  function demarrer(){if(!raf)raf=requestAnimationFrame(boucle);}

  function etatLecture(){
    var joue=!audio.paused&&!audio.ended;
    piste.classList.toggle("joue",joue);
    play.setAttribute("aria-pressed",joue?"true":"false");
    play.textContent=joue?"Pause":(audio.ended?"Réécouter":(audio.currentTime>1?"Reprendre":"Écouter"));
  }

  function lire(){
    var p;
    try{p=audio.play();}catch(e){p=null;}
    if(p&&p.catch)p.catch(function(e){
      var nom=e&&e.name?e.name:"";
      if(nom==="AbortError")return;
      if(nom==="NotAllowedError")statut("La lecture n’a pas pu démarrer. Touche « Écouter » pour réessayer.");
      else{
        /* fichier introuvable ou illisible : le navigateur refuse alors de lancer le son */
        var code=audio.error?audio.error.code:"";
        statut("L’enregistrement n’a pas pu être chargé (fichier introuvable ou illisible"+(code?", code "+code:nom?", "+nom:"")+"). Recharge la page.");
      }
    });
  }
  function basculer(){if(audio.paused||audio.ended){statut("");lire();}else audio.pause();}
  function sauter(delta){
    var d=duree(),t=(audio.currentTime||0)+delta;
    if(d)t=Math.min(t,Math.max(0,d-0.05));
    audio.currentTime=Math.max(0,t);
    dessiner();
  }
  function vitesse(v){
    audio.playbackRate=v;
    try{audio.preservesPitch=true;}catch(e){}
    try{audio.webkitPreservesPitch=true;}catch(e){}
    [].forEach.call(vit,function(b){b.setAttribute("aria-pressed",+b.getAttribute("data-v")===v?"true":"false");});
  }

  play.addEventListener("click",basculer);
  moins.addEventListener("click",function(){sauter(-PAS);});
  plus.addEventListener("click",function(){sauter(PAS);});
  [].forEach.call(vit,function(b){b.addEventListener("click",function(){vitesse(+b.getAttribute("data-v"));});});

  /* Barre de progression : le curseur invisible reçoit les clics, les glissements et le clavier */
  seek.addEventListener("pointerdown",function(){glisse=true;});
  ["pointerup","pointercancel","change","blur"].forEach(function(n){seek.addEventListener(n,function(){glisse=false;});});
  seek.addEventListener("input",function(){
    var d=duree();if(!d)return;
    audio.currentTime=(seek.value/1000)*d;
    dessiner();
  });
  seek.addEventListener("keydown",function(e){
    if(e.key==="ArrowLeft"||e.key==="ArrowDown"){e.preventDefault();sauter(-PAS);}
    else if(e.key==="ArrowRight"||e.key==="ArrowUp"){e.preventDefault();sauter(PAS);}
    else if(e.key===" "||e.key==="Spacebar"){e.preventDefault();basculer();}
  });

  audio.addEventListener("loadedmetadata",function(){
    vuMeta=true;
    dur.textContent=fmt(duree());
    seek.disabled=false;
    statut("");
    dessiner();
  });
  audio.addEventListener("durationchange",function(){if(duree()){dur.textContent=fmt(duree());seek.disabled=false;}});
  audio.addEventListener("play",function(){etatLecture();demarrer();});
  audio.addEventListener("playing",function(){statut("");});
  audio.addEventListener("pause",function(){etatLecture();dessiner();});
  audio.addEventListener("ended",function(){etatLecture();dessiner();statut(sec.getAttribute("data-fin")||"Fin de l’histoire.");});
  audio.addEventListener("seeked",dessiner);
  audio.addEventListener("waiting",function(){statut("Chargement…");});
  audio.addEventListener("canplay",function(){if(st.textContent==="Chargement…")statut("");});
  audio.addEventListener("error",function(){
    seek.disabled=true;
    statut(vuMeta?"La lecture s’est interrompue. Recharge la page puis réessaie."
      :"L’enregistrement n’a pas pu être chargé. Recharge la page ; s’il reste muet, préviens-moi.");
    etatLecture();
  });

  /* Écran verrouillé / casque : commandes système, rattachées à l’histoire qui joue */
  function session(){
    try{
      if(!("mediaSession" in navigator))return;
      navigator.mediaSession.metadata=new MediaMetadata({title:TITRE,artist:"Loik",album:"L’abeille voyageuse · Avent"});
      navigator.mediaSession.setActionHandler("play",function(){lire();});
      navigator.mediaSession.setActionHandler("pause",function(){audio.pause();});
      navigator.mediaSession.setActionHandler("seekbackward",function(){sauter(-PAS);});
      navigator.mediaSession.setActionHandler("seekforward",function(){sauter(PAS);});
    }catch(e){}
  }
  audio.addEventListener("play",session);

  /* On quitte la page du livre audio : l’enregistrement se met en pause (on reprend là où on s’est arrêté) */
  function actif(){return (location.hash||"")===HASH;}
  /* case datée : tant qu’elle n’est pas ouverte, retour au calendrier */
  function verifier(){
    if(!CASE||!window.caseOuverte)return;
    window.caseOuverte(CASE).then(function(o){if(!o&&actif())location.hash="#a-venir";});
  }
  window.addEventListener("hashchange",function(){
    if(!actif()){if(!audio.paused)audio.pause();}
    else{image();verifier();}
  });
  if(actif())verifier();

  image();
  vitesse(1);
  etatLecture();
  dessiner();
 });
})();/* Livres audio du calendrier de l’Avent : case 4 « Trévor et la salade de fruits », case 11 « Bzz et Bzztiret à Legami City », case 14 musique « Cœur » (data-fin = message de fin).
   Chaque <section class="la-page"> d’index.html a son propre lecteur : l’abeille marque l’avancée dans l’enregistrement et le miel remplit la durée déjà écoutée.
   Commandes : lecture / pause, −10 s, +10 s, vitesses ×0,5 / ×1 / ×2.
   Le fichier audio est dans pj/ (attribut src de l’<audio class="la-audio"> de chaque section).
   data-titre : titre affiché par le téléphone (écran verrouillé, casque).
   data-case : si présent, la page renvoie au calendrier tant que cette case n’est pas ouverte.
   L’ouverture de la case (date, clic) est gérée par js/jeux/miel-fleche.js, comme pour les autres cases. */
(function(){
 [].forEach.call(document.querySelectorAll("section.la-page"),function(sec){
  var $=function(c){return sec.querySelector("."+c);};
  var audio=$("la-audio"),piste=$("la-piste"),seek=$("la-seek"),abeille=$("la-abeille"),
      cur=$("la-cur"),dur=$("la-dur"),play=$("la-play"),moins=$("la-moins"),plus=$("la-plus"),st=$("la-statut"),
      vit=sec.querySelectorAll(".la-vitesse .sd-btn"),
      HASH="#"+sec.id,TITRE=sec.getAttribute("data-titre")||"",CASE=+sec.getAttribute("data-case")||0;
  if(!audio||!piste||!seek||!play||!cur||!dur||!st)return;
  var PAS=10,raf=0,glisse=false,dernierTexte=-1,vuMeta=false;

  function duree(){var d=audio.duration;return isFinite(d)&&d>0?d:0;}
  function fmt(s){s=Math.max(0,Math.floor(s||0));var m=Math.floor(s/60),r=s%60;return m+":"+(r<10?"0":"")+r;}
  function dit(s){s=Math.max(0,Math.floor(s||0));var m=Math.floor(s/60),r=s%60;return (m?m+" min ":"")+r+" s";}
  function statut(t){st.textContent=t||"";}

  /* L’abeille suit la même image que celle du site (elle change avec le mode « coccinelle ») */
  function image(){
    var src="",b=document.querySelector("#transition .bee");
    if(b)src=b.getAttribute("src")||"";
    if(!src&&window.POLLEN)src=POLLEN.orig||"";
    if(src&&abeille.getAttribute("src")!==src)abeille.setAttribute("src",src);
  }

  function dessiner(){
    var d=duree(),t=audio.currentTime||0,p=d?Math.min(1,t/d):0;
    piste.style.setProperty("--p",p.toFixed(5));
    cur.textContent=fmt(t);
    if(!glisse)seek.value=Math.round(p*1000);
    var s=Math.floor(t);
    if(s!==dernierTexte){
      dernierTexte=s;
      seek.setAttribute("aria-valuetext",d?dit(t)+" sur "+dit(d):dit(t));
    }
  }
  function boucle(){dessiner();if(!audio.paused&&!audio.ended)raf=requestAnimationFrame(boucle);else raf=0;}
  function demarrer(){if(!raf)raf=requestAnimationFrame(boucle);}

  function etatLecture(){
    var joue=!audio.paused&&!audio.ended;
    piste.classList.toggle("joue",joue);
    play.setAttribute("aria-pressed",joue?"true":"false");
    play.textContent=joue?"Pause":(audio.ended?"Réécouter":(audio.currentTime>1?"Reprendre":"Écouter"));
  }

  function lire(){
    var p;
    try{p=audio.play();}catch(e){p=null;}
    if(p&&p.catch)p.catch(function(e){
      var nom=e&&e.name?e.name:"";
      if(nom==="AbortError")return;
      if(nom==="NotAllowedError")statut("La lecture n’a pas pu démarrer. Touche « Écouter » pour réessayer.");
      else{
        /* fichier introuvable ou illisible : le navigateur refuse alors de lancer le son */
        var code=audio.error?audio.error.code:"";
        statut("L’enregistrement n’a pas pu être chargé (fichier introuvable ou illisible"+(code?", code "+code:nom?", "+nom:"")+"). Recharge la page.");
      }
    });
  }
  function basculer(){if(audio.paused||audio.ended){statut("");lire();}else audio.pause();}
  function sauter(delta){
    var d=duree(),t=(audio.currentTime||0)+delta;
    if(d)t=Math.min(t,Math.max(0,d-0.05));
    audio.currentTime=Math.max(0,t);
    dessiner();
  }
  function vitesse(v){
    audio.playbackRate=v;
    try{audio.preservesPitch=true;}catch(e){}
    try{audio.webkitPreservesPitch=true;}catch(e){}
    [].forEach.call(vit,function(b){b.setAttribute("aria-pressed",+b.getAttribute("data-v")===v?"true":"false");});
  }

  play.addEventListener("click",basculer);
  moins.addEventListener("click",function(){sauter(-PAS);});
  plus.addEventListener("click",function(){sauter(PAS);});
  [].forEach.call(vit,function(b){b.addEventListener("click",function(){vitesse(+b.getAttribute("data-v"));});});

  /* Barre de progression : le curseur invisible reçoit les clics, les glissements et le clavier */
  seek.addEventListener("pointerdown",function(){glisse=true;});
  ["pointerup","pointercancel","change","blur"].forEach(function(n){seek.addEventListener(n,function(){glisse=false;});});
  seek.addEventListener("input",function(){
    var d=duree();if(!d)return;
    audio.currentTime=(seek.value/1000)*d;
    dessiner();
  });
  seek.addEventListener("keydown",function(e){
    if(e.key==="ArrowLeft"||e.key==="ArrowDown"){e.preventDefault();sauter(-PAS);}
    else if(e.key==="ArrowRight"||e.key==="ArrowUp"){e.preventDefault();sauter(PAS);}
    else if(e.key===" "||e.key==="Spacebar"){e.preventDefault();basculer();}
  });

  audio.addEventListener("loadedmetadata",function(){
    vuMeta=true;
    dur.textContent=fmt(duree());
    seek.disabled=false;
    statut("");
    dessiner();
  });
  audio.addEventListener("durationchange",function(){if(duree()){dur.textContent=fmt(duree());seek.disabled=false;}});
  audio.addEventListener("play",function(){etatLecture();demarrer();});
  audio.addEventListener("playing",function(){statut("");});
  audio.addEventListener("pause",function(){etatLecture();dessiner();});
  audio.addEventListener("ended",function(){etatLecture();dessiner();statut(sec.getAttribute("data-fin")||"Fin de l’histoire.");});
  audio.addEventListener("seeked",dessiner);
  audio.addEventListener("waiting",function(){statut("Chargement…");});
  audio.addEventListener("canplay",function(){if(st.textContent==="Chargement…")statut("");});
  audio.addEventListener("error",function(){
    seek.disabled=true;
    statut(vuMeta?"La lecture s’est interrompue. Recharge la page puis réessaie."
      :"L’enregistrement n’a pas pu être chargé. Recharge la page ; s’il reste muet, préviens-moi.");
    etatLecture();
  });

  /* Écran verrouillé / casque : commandes système, rattachées à l’histoire qui joue */
  function session(){
    try{
      if(!("mediaSession" in navigator))return;
      navigator.mediaSession.metadata=new MediaMetadata({title:TITRE,artist:"Loik",album:"L’abeille voyageuse · Avent"});
      navigator.mediaSession.setActionHandler("play",function(){lire();});
      navigator.mediaSession.setActionHandler("pause",function(){audio.pause();});
      navigator.mediaSession.setActionHandler("seekbackward",function(){sauter(-PAS);});
      navigator.mediaSession.setActionHandler("seekforward",function(){sauter(PAS);});
    }catch(e){}
  }
  audio.addEventListener("play",session);

  /* On quitte la page du livre audio : l’enregistrement se met en pause (on reprend là où on s’est arrêté) */
  function actif(){return (location.hash||"")===HASH;}
  /* case datée : tant qu’elle n’est pas ouverte, retour au calendrier */
  function verifier(){
    if(!CASE||!window.caseOuverte)return;
    window.caseOuverte(CASE).then(function(o){if(!o&&actif())location.hash="#a-venir";});
  }
  window.addEventListener("hashchange",function(){
    if(!actif()){if(!audio.paused)audio.pause();}
    else{image();verifier();}
  });
  if(actif())verifier();

  image();
  vitesse(1);
  etatLecture();
  dessiner();
 });
})();
