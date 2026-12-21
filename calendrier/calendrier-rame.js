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
  function dire(l,cb){if(apres)return;file=l.slice();apres=cb||null;suivant();}
  function suivant(){
    var t=file.shift();if(t===undefined)return;
    qui.textContent="Bzzz";txt.textContent=vh.textContent=t;audio();
    suite.hidden=!(file.length||apres);zone.hidden=!suite.hidden;
  }
  suite.addEventListener("click",function(){if(file.length)return suivant();var f=apres;apres=null;suite.hidden=true;zone.hidden=false;if(f)f();});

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

  function gagner(){dire([E[S.e].ok],function(){S.e++;S.h=0;sauver();charger();});}
  function charger(){
    clearInterval(cours);zone.innerHTML="";
    var f=q(".en-final");if(f)f.remove();
    decor.src="img/rame/"+(Math.min(S.e,3)+1)+".jpg";
    if(S.e>=4){
      el("div","en-final on",scene,'<p class="en-f1">Les portes s’ouvrent sur un grand jardin fleuri… Bzzz et Inès arrivent à Legami City.</p><p class="en-f2">La suite de l’enquête à Legami City arrive ce soir.</p><a class="sd-btn" href="#a-venir">Retour au calendrier</a>');
      qui.textContent="Bzzz";txt.textContent="Bienvenue à Legami City, Inès.";suite.hidden=true;bouton("Rejouer",function(){S={e:0,h:0};sauver();charger();});return;}
    E[S.e].jeu();dire([E[S.e].t]);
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

  function sabliers(){
    var cap=[40,70],r=[0,0],t=0,bs=[],vues=[],info;
    cap.forEach(function(c,n){vues.push(el("div","ra-sab"));});
    info=el("p","ra-ligne");
    function peint(){
      vues.forEach(function(v,n){var h=r[n]/cap[n]*30,b=30-h;
        v.innerHTML='<svg viewBox="0 0 50 76"><path d="M5 4H45L27 38L45 72H5L23 38Z" fill="none" stroke="currentColor" stroke-width="3"/><rect x="'+(25-h/2)+'" y="'+(37-h)+'" width="'+h+'" height="'+h+'" fill="#f7c531"/><rect x="11" y="'+(70-b*.7)+'" width="28" height="'+b*.7+'" fill="#f7c531"/></svg>Sablier de '+cap[n]/10+'<br>reste '+(r[n]/10).toFixed(1)+' min';});
      info.textContent="Depuis le signal : "+(t/10).toFixed(1)+" min";
    }
    function bloque(x){bs.forEach(function(b){b.disabled=x;});}
    function zero(){t=0;r=[0,0];peint();}
    [0,1].forEach(function(n){bs.push(bouton("Retourner le "+cap[n]/10,function(){r[n]=cap[n]-r[n];peint();}));});
    bs.push(bouton("Laisser couler jusqu’au prochain sablier vide",function(){
      var actifs=r.filter(function(x){return x>0;});if(!actifs.length)return dire(["Retourne d’abord un sablier !"]);
      var d=Math.min.apply(null,actifs),r0=r.slice(),t0=t,debut=Date.now();bloque(true);
      cours=setInterval(function(){var x=Math.min(d,(Date.now()-debut)/1000);t=t0+x;r=r0.map(function(v){return Math.max(0,v-x);});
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

  q(".en-indice").addEventListener("click",function(){if(S.e>=4)return;var h=E[S.e].h,n=Math.min(S.h||0,2);S.h=n+1;sauver();dire(["Indice "+(n+1)+" : "+h[n]]);});
  var car=el("button","sd-btn en-carnet",q(".en-barre"),"Carnet");car.type="button";
  car.addEventListener("click",function(){if(S.e<4)dire(["Carnet. Énigmes résolues : "+S.e+" sur 4. En cours : "+E[S.e].t]);});
  function verifier(){
    if(location.hash!=="#rame"){audio();return;}
    if(!window.caseOuverte)return;
    window.caseOuverte(22).then(function(o){if(!o){location.hash="#a-venir";return;}if(!pret){pret=true;charger();if(window.abeilleSucces)abeilleSucces("avent",{n:22});}else audio();});
  }
  majSon();window.addEventListener("hashchange",verifier);verifier();
})();
