/* Scène 4 : « Le jardin de Legami City » */
(function(){
  var sec=document.getElementById("parc");if(!sec)return;
  var q=function(s){return sec.querySelector(s);},scene=q(".en-scene"),zone=q(".pc-zone"),txt=q(".en-texte"),qui=q(".en-qui"),suite=q(".en-suite"),btnSon=q(".en-son");
  var CLE="parc-scene-4",S={e:0,p:[]},son=true,ac=null,file=[],apres=null,saisie=[],ecoute=false,h=0;
  try{S=JSON.parse(localStorage.getItem(CLE))||S;}catch(e){}
  function sauver(){try{localStorage.setItem(CLE,JSON.stringify(S));}catch(e){}}
  var bzzz=q(".en-bzzz"),tim=null,plein="",VOIX={"Bzzz":560,"Augustin":200,"Côme":330,"La maman":260,"Narrateur":0,"Indice":0};
  /* petit son synthétique : fréquence, durée, volume, forme d’onde, départ différé */
  function son1(f,d,v,type,dans){
    if(!son||location.hash!=="#parc")return;
    try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();
      var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+(dans||0);o.type=type;o.frequency.value=f;
      g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d);}catch(e){}
  }
  function carillon(){son1(659,.5,.1,"sine");son1(880,.7,.1,"sine",.18);}
  function finTexte(){clearInterval(tim);tim=null;txt.textContent=plein;bzzz.classList.remove("parle");}
  function ecrire(q0){
    clearInterval(tim);var i=0;txt.textContent="";bzzz.classList.toggle("parle",q0==="Bzzz");
    if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return finTexte();
    tim=setInterval(function(){txt.textContent=plein.slice(0,++i);if(VOIX[q0]&&i%3===1)son1(VOIX[q0]*(.94+Math.random()*.12),.07,.035,"square");if(i>=plein.length)finTexte();},28);
  }
  function montre(){var l=file.shift();qui.textContent=l[0];plein=l[1];ecrire(l[0]);sec.querySelector(".en-dialogue").setAttribute("data-qui",l[0]);suite.hidden=!file.length&&!apres;}
  /* gazouillis d’oiseaux dans le parc */
  setInterval(function(){if(!ac||ecoute||S.e===1)return;var b=2200+Math.random()*900;son1(b,.12,.015,"sine");son1(b*1.25,.1,.015,"sine",.14);},6000);
  function dire(l,f){file=l.slice();apres=f||null;montre();}
  suite.addEventListener("click",function(){if(tim)return finTexte();if(file.length)montre();else{var f=apres;apres=null;suite.hidden=true;if(f)f();}});
  function bouton(t,f){var b=document.createElement("button");b.type="button";b.className="sd-btn";b.textContent=t;b.addEventListener("click",f);zone.appendChild(b);return b;}

  /* zones cliquables, en % du décor : gauche, haut, largeur, hauteur */
  var HS={};
  function zoneClic(id,nom,x,y,w,ht){var b=document.createElement("button");b.type="button";b.className="en-hs";b.setAttribute("aria-label",nom);b.style.cssText="left:"+x+"%;top:"+y+"%;width:"+w+"%;height:"+ht+"%";b.addEventListener("click",function(){clic(id);});scene.appendChild(b);HS[id]=b;}
  zoneClic("papi","Le monsieur sur le banc",56.5,45,11.5,15);
  zoneClic("chene","Le grand chêne",29.5,36,9,18);
  zoneClic("pont","Le pont",1,47,17,10);
  zoneClic("framboisier","Le framboisier",72,40,17.5,16.5);
  zoneClic("kiosque","Le kiosque",65,18,10.5,25);
  zoneClic("coquelicot","Le coquelicot",26,79.5,6,9);
  zoneClic("lavande","La lavande",83,63,8.5,14);
  zoneClic("hortensia","L’hortensia rose",88,78,11,13);
  zoneClic("marguerite","La marguerite",32,84,7,9);
  zoneClic("bleue","Les fleurs bleues",.5,89,11,10);

  /* la mélodie : Sol, Si bémol, Ré, Sol aigu, Sol aigu, Fa, Ré */
  var NOTES={coquelicot:392,lavande:466.16,hortensia:587.33,marguerite:783.99,bleue:698.46},
      AIR=["coquelicot","lavande","hortensia","marguerite","marguerite","bleue","hortensia"];
  function note(id,muet){
    if(!muet){var b=HS[id];b.classList.add("joue");setTimeout(function(){b.classList.remove("joue");},350);}
    if(!son)return;
    try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();
      var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type="triangle";o.frequency.value=NOTES[id];
      g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.6);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.6);}catch(e){}
  }
  function jouer(){if(ecoute)return;if(!son)return dire([["Augustin","Active le son pour entendre l’air."]]);ecoute=true;saisie=[];AIR.forEach(function(id,i){setTimeout(function(){note(id,true);if(i===AIR.length-1)ecoute=false;},i*550);});}

  var PLUMES={chene:"Au pied du chêne, une plume noire. Une grosse branche a été sciée, il y a longtemps.",pont:"Coincée sous le pont : une deuxième plume noire !",framboisier:"Des framboises picorées en V, et une troisième plume."};
  var INDICES=["Cherche les plumes près de l’arbre, de l’eau et des fruits rouges.","Touche chaque fleur pour découvrir sa note, puis écoute l’air et rejoue-le à l’oreille.","","Regarde la rotonde, en haut de la colline."];

  var OUVRE=new Date(2026,11,22,0,0,0).getTime(),attente=null;
  function preparer(){
    var n=q(".en-final");if(n)n.remove();
    /* la scène reste fermée jusqu’au 22 décembre 2026 à 00 h 00 (heure de l’appareil) */
    var ferme=Date.now()<OUVRE;sec.classList.toggle("ferme",ferme);
    if(ferme){zone.innerHTML="";lieu(false);
      var m=document.createElement("div");m.className="en-final on";m.setAttribute("role","status");
      m.innerHTML='<p class="en-f2">Rendez-vous le 22 décembre à minuit.</p><a class="sd-btn" href="#a-venir">Retour au calendrier</a>';
      scene.appendChild(m);clearTimeout(attente);attente=setTimeout(preparer,OUVRE-Date.now());return;}zone.innerHTML="";saisie=[];if(S.e===2)S.e=3;lieu(S.e>=4);
    if(S.e===0)dire([["Narrateur","Le jardin de Legami City. Le corbeau n’est pas loin."],["Bzzz","Inès, fouillons le parc. S’il est passé par ici, il a laissé des plumes."]]);
    else if(S.e===1){bouton("Écouter la mélodie",jouer);dire([["Augustin","Trois plumes ! Tu cherches le petit Côme."],["Augustin","Rejoue son air préféré avec les fleurs, et je te dirai où le trouver."]]);}
    else if(S.e===3)dire([["Augustin","Chaque soir, il monte à la rotonde avec ses fruits."],["Bzzz","Allons-y, Inès !"]]);
    else fin();
  }
  function passer(){carillon();S.e++;sauver();preparer();}
  /* la rotonde : introduction à la case du lendemain */
  var decor=q(".en-decor"),come=q(".pc-come"),voile=q(".pc-voile"),enRoute=false;
  function lieu(rotonde){
    sec.classList.toggle("rotonde",rotonde);come.hidden=!rotonde;
    decor.src="img/parc/"+(rotonde?"rotonde":"parc")+".jpg";
    decor.alt=rotonde?"Une rotonde fleurie sous une coupole de verre":"Un parc fleuri avec un grand chêne, un pont, un banc et un kiosque";
  }
  function monter(){
    if(enRoute)return;
    if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return passer();
    enRoute=true;finTexte();suite.hidden=true;scene.classList.add("monte");carillon();
    new Image().src="img/parc/rotonde.jpg";
    setTimeout(function(){scene.classList.remove("monte");scene.classList.add("arrive");S.e=4;sauver();lieu(true);
      setTimeout(function(){scene.classList.remove("arrive");enRoute=false;preparer();},1300);},1600);
  }
  function fin(){
    zone.innerHTML="";lieu(true);
    dire([["Narrateur","En haut de la colline, sous la coupole de verre, quelqu’un attend."],
      ["Côme","Vous avez mis le temps. Je savais qu’une abeille finirait par venir."],
      ["Bzzz","C’est toi qui as pris les fruits de Trévor !"],
      ["Côme","Oui. Et ce n’est qu’un début. Les abeilles vont payer."],
      ["Bzzz","Tu es Côme, n’est-ce pas ? Pourquoi en veux-tu aux abeilles ?"],
      ["Côme","Demande donc à ton père. Et reviens demain, si tu oses."]],function(){
        var n=document.createElement("div");n.className="en-final";n.setAttribute("role","status");
        n.innerHTML='<p class="en-f1">Sous la rotonde, Côme n’a pas encore tout dit…</p><p class="en-f2">La suite de l’enquête arrive demain.</p><a class="sd-btn" href="#a-venir">Retour au calendrier</a>';
        var r=document.createElement("button");r.type="button";r.className="sd-btn";r.textContent="Rejouer la scène";
        r.addEventListener("click",function(){S={e:0,p:[]};sauver();preparer();});n.appendChild(r);
        scene.appendChild(n);setTimeout(function(){n.classList.add("on");},50);
      });
  }
  function clic(id){
    if(enRoute)return;
    if(S.e===0){
      if(!PLUMES[id])return dire([["Bzzz",id==="papi"?"Ce monsieur nous observe… Cherchons d’abord des indices.":"Rien de noir ni de plumeux ici."]]);
      if(S.p.indexOf(id)<0){S.p.push(id);carillon();sauver();HS[id].classList.add("trouve");}
      if(S.p.length<3)dire([["Bzzz",PLUMES[id]+" ("+S.p.length+"/3)"]]);
      else dire([["Bzzz",PLUMES[id]]],function(){Object.keys(HS).forEach(function(k){HS[k].classList.remove("trouve");});passer();});
    }else if(S.e===1&&NOTES[id]){
      if(ecoute)return;note(id);saisie.push(id);
      if(AIR[saisie.length-1]!==id){saisie=[];dire([["Augustin","Presque ! Écoute encore et recommence."]]);}
      else if(saisie.length===AIR.length){zone.innerHTML="";saisie=[];dire([["Augustin","C’est bien son air !"]],passer);}
    }else if(S.e===3&&id==="kiosque")monter();
    else if(S.e===1&&id==="papi")dire([["Augustin","Écoute l’air, puis touche les fleurs."]]);
  }
  q(".en-indice").addEventListener("click",function(){if(S.e<4){apres=null;file=[];dire([["Indice",INDICES[S.e]]]);if(S.e===2)return;}});
  function majSon(){btnSon.textContent="Son : "+(son?"oui":"non");btnSon.setAttribute("aria-pressed",son);}
  btnSon.addEventListener("click",function(){son=!son;majSon();});
  S.p.forEach(function(k){if(S.e===0&&HS[k])HS[k].classList.add("trouve");});
  preparer();
  window.addEventListener("hashchange",function(){if(location.hash==="#parc")preparer();});
})();
