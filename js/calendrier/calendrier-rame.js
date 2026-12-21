/* Case 22 : « En voiture pour Legami City » (quatre énigmes) */
(function(){
  var sec=document.getElementById("rame");if(!sec)return;
  var q=function(s){return sec.querySelector(s);},scene=q(".en-scene"),decor=q(".en-decor"),zone=q(".ra-zone"),txt=q(".en-texte"),qui=q(".en-qui"),suite=q(".en-suite"),vh=q(".en-vh"),btnSon=q(".en-son"),CLE="enquete-22",S={e:0,h:0},file=[],apres=null,ac=null,amb=null,son=true,pret=false,cours=null;
  try{S=JSON.parse(localStorage.getItem(CLE))||S;son=localStorage.getItem("enquete-21-son")!=="0";}catch(e){}
  function sauver(){try{localStorage.setItem(CLE,JSON.stringify(S));}catch(e){}}
  function el(tag,cls,par,html){var e=document.createElement(tag);e.className=cls;if(html)e.innerHTML=html;(par||zone).appendChild(e);return e;}
  function bouton(t,f,par){var b=el("button","sd-btn",par,t);b.type="button";b.addEventListener("click",f);return b;}
  function audio(){
    try{if(!son&&!ac)return;ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(son&&ac.state==="suspended")ac.resume();
      if(!amb){var n=ac.sampleRate*2,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0),l=0,i;for(i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5;}
        var s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=b;s.loop=true;f.type="lowpass";f.frequency.value=220;amb=ac.createGain();s.connect(f);f.connect(amb);amb.connect(ac.destination);s.start();}
      amb.gain.value=son&&location.hash==="#rame"?(S.e===1?.09:.04):0;}catch(e){}
  }
  function majSon(){btnSon.textContent="Son : "+(son?"oui":"non");btnSon.setAttribute("aria-pressed",son);}
  btnSon.addEventListener("click",function(){son=!son;majSon();audio();try{localStorage.setItem("enquete-21-son",son?"1":"0");}catch(e){}});
  /* ----- dialogues animés, comme à la case 21 : texte lettre par lettre, bip de voix, secousse, carillon de métro ----- */
  var reduit=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),
      VOIX={"Bzzz":560},dia=q(".en-dialogue"),bzzz=q(".en-bzzz"),tape=false,tim=null,plein="",pos=0,quiCourant="";
  function bip(a){
    if(!son||!VOIX[a])return;
    try{
      ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume();
      var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
      o.type="square";o.frequency.value=VOIX[a]*(0.94+Math.random()*0.12);
      g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.0001,t+.07);
      o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.08);
    }catch(e){}
  }
  function carillon(){
    if(!son)return;
    try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume();
      [659,523].forEach(function(fr,k){var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+k*.45;o.frequency.value=fr;g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+.6);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.65);});}catch(e){}
  }
  function relancer(e,c){e.classList.remove(c);void e.offsetWidth;e.classList.add(c);}
  function effet(fx){
    if(!fx)return;
    if(fx.indexOf("ding")>=0)carillon();
    if(fx.indexOf("secoue")>=0&&!reduit)relancer(scene,"secoue");
  }
  function parler(on){bzzz.classList.toggle("parle",on&&quiCourant==="Bzzz");}
  function fini(){clearTimeout(tim);tape=false;txt.textContent=plein;parler(false);}
  function ecrire(a,t,fx){
    audio();clearTimeout(tim);quiCourant=a;plein=t;pos=0;tape=true;
    qui.textContent=a;dia.setAttribute("data-qui",a);vh.textContent=t;effet(fx);
    if(reduit){fini();return;}
    txt.textContent="";parler(true);
    (function pas(){
      if(pos>=plein.length){fini();return;}
      var c=plein.charAt(pos++);
      txt.textContent=plein.slice(0,pos);
      if(c!==" "&&pos%2===0)bip(a);
      tim=setTimeout(pas,/[.!?…]/.test(c)?200:/[,;:]/.test(c)?100:28);
    })();
  }
  /* une réplique : ["Bzzz","texte","effets"] (effets : "ding", "secoue") ; une simple chaîne est dite par Bzzz */
  function dire(l,cb){
    if(!suite.hidden)return;                 /* un dialogue avec bouton « Suite » est déjà en cours */
    file=l.map(function(x){return typeof x==="string"?["Bzzz",x]:x;});apres=cb||null;suivant();
  }
  function suivant(){
    if(tape){fini();return;}                 /* un clic pendant l’écriture affiche tout le texte */
    var l=file.shift();
    if(!l){var f=apres;apres=null;suite.hidden=true;zone.hidden=false;if(f)f();return;}
    var dernier=!file.length&&!apres;        /* dernière réplique sans suite : le jeu reste jouable */
    suite.hidden=dernier;suite.textContent=file.length?"Suite":"OK";zone.hidden=!dernier;
    ecrire(l[0],l[1],l[2]);
    if(!dernier){try{suite.focus({preventScroll:true});}catch(e){}}
  }
  suite.addEventListener("click",suivant);
  dia.addEventListener("click",function(e){if(!suite.hidden&&!e.target.closest("button"))suivant();});

  var E=[
   {t:"La rame ne bouge pas ! Le corbeau a verrouillé la cabine et laissé une suite de nombres. Inès, trouve le suivant : 2, 3, 5, 9, 17, ?",
    h:["Regarde ce qu’on ajoute pour passer d’un nombre au suivant.","On ajoute 1, puis 2, puis 4, puis 8…","Ce qu’on ajoute double à chaque fois. Le prochain ajout est 16."],
    ok:"33 ! La rame démarre. Accroche-toi, direction Legami City !",jeu:suiteN},
   {t:"Le corbeau a piégé le parcours ! Pars des flèches en haut à gauche et rejoins le drapeau vert, case par case (horizontalement ou verticalement). Interdit d’aller dans le sens d’une flèche de la case où tu es, ou de passer deux fois par la même case.",
    h:["La seule case qui mène au drapeau vert est celle située au-dessus, que tu peux atteindre depuis la case située immédiatement à sa gauche. Cette dernière n’étant accessible ni par la case du dessus, ni par celle du dessous, on ne peut l’atteindre que par la case située à sa gauche. Il est parfois utile de prendre un problème à l’envers.",
      "Voici les cinq premières étapes de ton parcours : en partant de la case en haut à gauche, va en bas, à droite, à droite, en bas et encore en bas.",
      "À partir du point de départ, suis les instructions du deuxième indice : bas, droite, droite, bas et bas. Les directions à suivre après cela sont : gauche, gauche, bas et bas. Tu auras alors atteint le coin inférieur gauche et tu auras effectué plus de la moitié du parcours. Sache enfin que le parcours recherché ne passe pas par les cases situées dans la partie supérieure droite."],
    ok:"Drapeau atteint ! La rame file vers Legami City.",jeu:labyrinthe},
   {t:"Un aiguillage bloque la voie. Il s’ouvre si on actionne le levier exactement 9 minutes après le signal. Nous n’avons que deux sabliers, un de 4 minutes et un de 7. Comment mesurer 9 minutes ? (Ici, une minute dure dix secondes.)",
    h:["Lance les deux en même temps.","Retourne chaque sablier dès qu’il se vide, et surveille ce qu’il reste dans l’autre.","À 8 minutes, le sablier de 4 se vide. Celui de 7 a coulé 1 minute depuis son retournement : retourne-le."],
    ok:"Clac, la voie est libre. Legami City, nous voilà !",jeu:sabliers},
   {t:"La porte est fermée par un code à cinq chiffres. Le corbeau a joué une partie de Yams et ce sont ses dés qui ouvrent la serrure. 1. Ses cinq dés affichent tous une valeur différente. 2. Dans la case « Chance », ils lui rapporteraient 19 points. Trouve les cinq faces et range-les dans l’ordre croaaaa-ssant.",
    h:["Un dé a six faces, et il n’a que cinq dés. Une valeur manque.","Les six faces additionnées font 21.","Ce n’est pas une grande suite."],
    ok:"La porte s’ouvre ! Bienvenue à Legami City, Inès.",jeu:des}];

  /* Dialogues d’introduction (jouées une seule fois, avant l’énoncé) et de transition (après la réussite d’une énigme). */
  var TITRES=["La suite de nombres","Le labyrinthe de flèches","Les sabliers","Les dés du Yams"];
  var INTRO=[
   [["Narrateur","Station Villiers. Bzzz et Inès montent dans la rame, les portes se referment… et plus rien. Le métro ne démarre pas."],
    ["Bzzz","Bzzz ? Pourquoi on ne bouge pas ? Inès, la cabine du conducteur est verrouillée de l’intérieur !"],
    ["Bzzz","Et il y a une plume noire collée sur la serrure. Le corbeau est passé avant nous, et il nous a laissé un message.","secoue"]],
   [["Bzzz","Il paraît qu’une seule route mène au drapeau vert, la sortie du tunnel. À toi de la trouver, Inès : je te guide… du bout des ailes !"]],
   [["Bzzz","On est arrêtées juste avant la gare ! Un aiguillage bloque la voie, et le corbeau a bricolé le levier."],
    ["Bzzz","Dans la cabine, je ne trouve que deux vieux sabliers. Un peu de patience, Inès… et beaucoup de calcul."]],
   [["Bzzz","Il adore jouer, ce corbeau. Il a griffonné sa dernière partie de Yams sur un ticket, et ses dés sont la clé de la serrure."],
    ["Bzzz","Allez Inès, on lui rafle la partie !"]]];
  var TRANS=[
   [["Narrateur","Clic. La serrure cède, et la rame file dans le tunnel. Le panneau lumineux s’allume : « Arrivée dans 10 min ».","ding secoue"],
    ["Bzzz","Dix minutes ! On va enfin pouvoir souffler…"],
    ["Bzzz","Oh non, regarde le plan du métro : le corbeau l’a barbouillé de flèches noires !"]],
   [["Narrateur","La rame jaillit du tunnel. Par les fenêtres, des fleurs, des toits et un kiosque à musique : Legami City est tout près.","ding"],
    ["Narrateur","Soudain, un grincement terrible. Les freins hurlent et la rame s’immobilise.","secoue"],
    ["Bzzz","Bzzz ! Qu’est-ce qui se passe encore ?"]],
   [["Narrateur","Le levier bascule. La rame glisse le long du quai de Legami City, les portes s’ouvrent… et se bloquent aussitôt.","ding"],
    ["Bzzz","Un digicode ! Ce corbeau n’a vraiment pas fini de nous embêter.","secoue"]],
   [["Narrateur","Un bip, un déclic : la porte coulisse.","ding secoue"],
    ["Bzzz","Inès… regarde ! Un jardin fleuri à perte de vue. Ici, on dirait que tout recommence."],
    ["Bzzz","Le corbeau est quelque part dans cette ville. Mais cette fois, c’est nous qui avons une longueur d’avance."]]];

  function image(){decor.src="img/rame/"+(Math.min(S.e,3)+1)+".jpg";}
  /* réussite : phrase de victoire, puis on passe à l’énigme suivante (le décor change au début de la transition) */
  function gagner(){
    var k=S.e;
    dire([E[k].ok],function(){
      S.e=k+1;S.h=0;sauver();clearInterval(cours);zone.innerHTML="";image();majIndices();
      dire(TRANS[k],function(){charger(true);});
    });
  }
  function charger(garde){
    clearInterval(cours);zone.innerHTML="";
    var f=q(".en-final");if(f)f.remove();
    image();majIndices();
    if(S.e>=4){
      el("div","en-final on",scene,'<p class="en-f1">Les portes s’ouvrent sur un grand jardin fleuri… Bzzz et Inès arrivent à Legami City.</p><p class="en-f2">La suite de l’enquête à Legami City arrive ce soir.</p><a class="sd-btn" href="#a-venir">Retour au calendrier</a>');
      suite.hidden=true;zone.hidden=false;
      if(!garde){clearTimeout(tim);tape=false;qui.textContent="Bzzz";dia.setAttribute("data-qui","Bzzz");txt.textContent=vh.textContent="Bienvenue à Legami City, Inès.";}
      bouton("Rejouer",function(){S={e:0,h:0,H:[0,0,0,0],i:0};sauver();charger();});return;}
    E[S.e].jeu();
    var l=[];if((S.i||0)<=S.e){l=INTRO[S.e];S.i=S.e+1;sauver();}
    dire(l.concat([["Bzzz",E[S.e].t]]));
  }

  function suiteN(){
    var i=el("input","en-code");i.inputMode="numeric";i.maxLength=3;i.setAttribute("aria-label","Nombre suivant");
    bouton("Valider",function(){if(i.value.trim()==="33")gagner();else dire(["La cabine reste fermée. Regarde bien les écarts."]);});
  }

  function labyrinthe(){
    var G="UL UD UD U U UR L L L L U R LD UDR R L U R L UR UD LD D RD L ULD RD D L LR LD UD UD LD UDR F".split(" "),
      F={U:0,R:90,D:180,L:270},V={"-6":"U","6":"D","-1":"L","1":"R"},p=[0],g=el("div","ra-grille"),actif=false;
    var C=G.map(function(d,k){var c=el("div","ra-c",g,d==="F"?"🚩":'<svg viewBox="-20 -20 40 40" fill="currentColor"><rect x="-4" y="-4" width="8" height="8"/>'+d.split("").map(function(x){return '<path transform="rotate('+F[x]+')" d="M-2 0V-10H-7L0-18L7-10H2V0Z"/>';}).join("")+'</svg>');
      c.dataset.k=k;c.setAttribute("aria-label","Ligne "+(Math.floor(k/6)+1)+", colonne "+(k%6+1)+(d==="F"?", drapeau":", interdit : "+d));c.tabIndex=0;c.setAttribute("role","button");
      c.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();aller(k,true);}});return c;});
    function peint(){C.forEach(function(c,k){c.classList.toggle("on",p.indexOf(k)>=0);});}
    function aller(k,touche){
      if(zone.hidden)return;
      var i=p.indexOf(k),a=p[p.length-1],d=k-a;
      if(i>=0){if(touche||i===p.length-2){p.length=i+1;peint();}return;}
      var v=V[d];if(!v||(Math.abs(d)===1&&Math.floor(a/6)!==Math.floor(k/6)))return;
      if(G[a].indexOf(v)>=0){if(touche)dire(["Stop ! Une flèche interdit ce sens."]);return;}
      p.push(k);peint();if(k===35){actif=false;gagner();}
    }
    g.addEventListener("pointerdown",function(e){var k=e.target.dataset.k;if(k===undefined)return;actif=true;if(e.target.hasPointerCapture&&e.target.hasPointerCapture(e.pointerId))e.target.releasePointerCapture(e.pointerId);aller(+k,true);});
    g.addEventListener("pointermove",function(e){if(!actif)return;var c=document.elementFromPoint(e.clientX,e.clientY);if(c&&c.parentNode===g)aller(+c.dataset.k);});
    ["pointerup","pointercancel","pointerleave"].forEach(function(n){g.addEventListener(n,function(){actif=false;});});
    el("div","ra-ligne");bouton("Annuler",function(){if(p.length>1){p.pop();peint();}});bouton("Recommencer",function(){p=[0];peint();});peint();
  }

  function dessinSablier(n){
    var V="M18 16H62C62 38 45 50 43 62C45 74 62 86 62 108H18C18 86 35 74 37 62C35 50 18 38 18 16Z",c="ra-verre"+n;
    return '<svg viewBox="0 0 80 124" aria-hidden="true"><defs><clipPath id="'+c+'"><path d="'+V+'"/></clipPath></defs>'+
      '<path class="ra-fond" d="'+V+'"/>'+
      '<g clip-path="url(#'+c+')"><path class="ra-haut ra-sable"/><path class="ra-filet" d="M40 60V108"/><path class="ra-bas ra-sable"/></g>'+
      '<path class="ra-contour" d="'+V+'"/>'+
      '<path class="ra-reflet" d="M24 22C25 36 30 43 34 49M24 102C25 92 29 85 33 81"/>'+
      '<path class="ra-pied" d="M12 14V110M68 14V110"/>'+
      '<g class="ra-bois"><rect x="6" y="4" width="68" height="12" rx="5"/><rect x="6" y="108" width="68" height="12" rx="5"/></g>'+
      '<path class="ra-veine" d="M13 8H67M13 112H67"/></svg><span></span>';
  }

  function sabliers(){
    var cap=[40,70],r=[0,0],t=0,bs=[],vues=[],info,coule=false;
    cap.forEach(function(c,n){vues.push(el("div","ra-sab",null,dessinSablier(n)));});
    info=el("p","ra-ligne");
    function peint(){
      vues.forEach(function(v,n){
        var k=r[n]/cap[n],y=60-38*k,z=108-36*(1-k);
        v.querySelector(".ra-haut").setAttribute("d",k>0?"M0 "+y+"Q40 "+(y+7*Math.min(1,k*4))+" 80 "+y+"V62H0Z":"");
        v.querySelector(".ra-bas").setAttribute("d",k<1?"M0 108V"+(z+5)+"Q18 "+(z+4)+" 40 "+(z-5)+"Q62 "+(z+4)+" 80 "+(z+5)+"V108Z":"");
        v.classList.toggle("coule",coule&&r[n]>0);
        v.querySelector("span").innerHTML="Sablier de "+cap[n]/10+"<br>reste "+(r[n]/10).toFixed(1)+" min";
      });
      info.textContent="Depuis le signal : "+(t/10).toFixed(1)+" min";
    }
    function bloque(x){bs.forEach(function(b){b.disabled=x;});}
    function zero(){coule=false;t=0;r=[0,0];peint();}
    [0,1].forEach(function(n){bs.push(bouton("Retourner le "+cap[n]/10,function(){r[n]=cap[n]-r[n];peint();
      var s=vues[n].querySelector("svg");if(!reduit&&s.animate)s.animate([{transform:"rotate(-180deg)"},{transform:"none"}],{duration:500,easing:"ease-in-out"});}));});
    bs.push(bouton("Laisser couler jusqu’au prochain sablier vide",function(){
      var actifs=r.filter(function(x){return x>0;});if(!actifs.length)return dire(["Retourne d’abord un sablier !"]);
      var d=Math.min.apply(null,actifs),r0=r.slice(),t0=t,debut=Date.now();bloque(true);
      cours=setInterval(function(){var x=Math.min(d,(Date.now()-debut)/1000);t=t0+x;r=r0.map(function(v){return Math.max(0,v-x);});coule=x<d;
        if(x>=d){clearInterval(cours);bloque(false);t=t0+d;}
        peint();
        if(t>90){clearInterval(cours);bloque(false);zero();dire(["Trop tard ! On remet les sabliers à zéro."]);}
        else if(x>=d&&t===90){bloque(true);gagner();}
      },100);
    }));
    bouton("Remettre à zéro",function(){clearInterval(cours);bloque(false);zero();});peint();
  }

  function des(){
    var M=[[4],[2,6],[2,4,6],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]],v=[1,1,1,1,1];
    v.forEach(function(x,n){
      var b=el("button","yz-de");b.type="button";for(var j=0;j<9;j++)el("i","",b);
      function peint(){Array.prototype.forEach.call(b.children,function(p,j){p.className=M[v[n]-1].indexOf(j)>=0?"on":"";});b.setAttribute("aria-label","Dé "+(n+1)+" : "+v[n]);}
      b.addEventListener("click",function(){v[n]=v[n]%6+1;peint();});peint();
    });
    el("div","ra-ligne");bouton("Ouvrir la porte",function(){if(v.join("")==="13456")gagner();else dire(["Bip ! Vérifie tes dés et leur ordre."]);});
  }

  /* Indices : on les garde par énigme (S.H) pour pouvoir les revoir à tout moment, même ceux des énigmes déjà résolues. */
  if(!Array.isArray(S.H)){S.H=[0,0,0,0];if(S.e<4)S.H[S.e]=S.h||0;}
  if(typeof S.i!=="number")S.i=S.e>0?S.e:0;
  var barre=q(".en-barre"),panneau=el("div","ra-indices",null,""),btnRev=el("button","sd-btn en-revoir",barre,"Revoir les indices");
  sec.insertBefore(panneau,barre.nextSibling);panneau.hidden=true;panneau.id="ra-indices";
  btnRev.type="button";btnRev.setAttribute("aria-expanded","false");btnRev.setAttribute("aria-controls","ra-indices");
  function majIndices(){
    var h="",k,i,n,max=Math.min(S.e,3);
    for(k=0;k<=max;k++){
      n=S.H[k]||0;
      h+="<h3>Énigme "+(k+1)+" : "+TITRES[k]+(k<S.e?" (résolue)":"")+"</h3>";
      if(!n)h+="<p>Aucun indice demandé pour cette énigme.</p>";
      else{h+="<ol>";for(i=0;i<n;i++)h+="<li>"+E[k].h[i]+"</li>";h+="</ol>";}
    }
    panneau.innerHTML=h;
  }
  btnRev.addEventListener("click",function(){
    var ouvre=panneau.hidden;panneau.hidden=!ouvre;btnRev.setAttribute("aria-expanded",ouvre);btnRev.textContent=ouvre?"Masquer les indices":"Revoir les indices";
    if(ouvre)majIndices();
  });
  q(".en-indice").addEventListener("click",function(){
    if(S.e>=4)return;
    var h=E[S.e].h,n=Math.min(S.H[S.e]||0,2);S.H[S.e]=Math.max(S.H[S.e]||0,n+1);sauver();majIndices();
    dire(["Indice "+(n+1)+" : "+h[n]]);
  });
  var car=el("button","sd-btn en-carnet",barre,"Carnet");car.type="button";
  car.addEventListener("click",function(){if(S.e<4)dire(["Carnet. Énigmes résolues : "+S.e+" sur 4. En cours : "+E[S.e].t]);});
  function verifier(){
    if(location.hash!=="#rame"){audio();return;}
    if(!window.caseOuverte)return;
    window.caseOuverte(22).then(function(o){if(!o){location.hash="#a-venir";return;}if(!pret){pret=true;charger();if(window.abeilleSucces)abeilleSucces("avent",{n:22});}else audio();});
  }
  majSon();window.addEventListener("hashchange",verifier);verifier();
})();
