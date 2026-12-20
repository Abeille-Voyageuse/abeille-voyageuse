/* Case 21 du calendrier de l’Avent : « Le primeur dévalisé » (jeu Point & Click).
   Scène 1 : le cambriolage (boutique). Scène 2 : le quai de Villiers (billet de métro déchiré à reconstituer, Gérard le pigeon).
   Scène 2 : décor img/enquete/quai.jpg, Gérard img/enquete/gerard.webp, morceaux img/enquete/billet-1..6.webp, billet entier billet-complet.webp.
   On passe de la scène 1 à la scène 2 en touchant les sièges bleus à droite (une fois les 3 indices trouvés), et on revient par l’escalier.
   Décor : img/enquete/decor-boutique.jpg ; personnage : img/enquete/trevor.png.
   Les zones à toucher sont placées en pourcentages du décor (left, top, w, h), donc le jeu s’adapte à tous les écrans.
   Trois indices à trouver (empreinte, plume, pomme) ; la progression est gardée sur l’appareil (localStorage, clé ci-dessous).
   Pour ajouter une zone : ajouter une entrée dans ZONES (indice:true pour une preuve). L’ouverture de la case (date, clic) est gérée par js/jeux/miel-fleche.js. */
(function(){
  var sec=document.getElementById("enquete");if(!sec)return;
  var CLE="enquete-21-v2",NUM=21;
  var q=function(s){return sec.querySelector(s);};
  var scene=q(".en-scene"),inv=q(".en-inv"),dia=q(".en-dialogue"),qui=q(".en-qui"),txt=q(".en-texte"),
      suite=q(".en-suite"),fin=q(".en-fin"),btnInd=q(".en-indice"),btnTrev=q(".en-trevor"),
      bzzz=q(".en-bzzz"),flash=q(".en-flash"),vh=q(".en-vh"),btnSon=q(".en-son");
  /* si index.html est plus ancien que ce script, on crée les éléments manquants */
  function ens(sel,tag,cls,parent,html,avant){
    var e=q(sel);if(e)return e;
    e=document.createElement(tag);e.className=cls;if(html)e.innerHTML=html;
    if(avant&&avant.parentNode===parent)parent.insertBefore(e,avant);else parent.appendChild(e);
    return e;
  }
  var rideau=ens(".en-rideau","div","en-rideau",scene,"",btnTrev);rideau.setAttribute("aria-hidden","true");
  if(!bzzz){bzzz=document.createElement("img");bzzz.className="en-bzzz";bzzz.src="ABEILLE_TRANSPARENTE.png";bzzz.alt="";bzzz.setAttribute("aria-hidden","true");scene.appendChild(bzzz);}
  if(!flash){flash=document.createElement("div");flash.className="en-flash";flash.setAttribute("aria-hidden","true");flash.innerHTML="<span>Indice !</span>";scene.appendChild(flash);}
  if(!vh){vh=document.createElement("span");vh.className="en-vh";vh.setAttribute("role","status");vh.setAttribute("aria-live","polite");txt.setAttribute("aria-hidden","true");txt.parentNode.insertBefore(vh,txt.nextSibling);}
  if(!btnSon){btnSon=document.createElement("button");btnSon.type="button";btnSon.className="sd-btn en-son";btnSon.setAttribute("aria-pressed","true");btnInd.parentNode.appendChild(btnSon);}

  var PATTES='<svg viewBox="0 0 160 55" aria-hidden="true"><g stroke="#3b2f2f" stroke-width="3.5" stroke-linecap="round" fill="none"><path d="M0 0L-7 -12M0 0V-16M0 0L7 -12M0 0V6" transform="translate(30 30) rotate(90) scale(1.3)"/><path d="M0 0L-7 -12M0 0V-16M0 0L7 -12M0 0V6" transform="translate(80 20) rotate(90) scale(1.3)"/><path d="M0 0L-7 -12M0 0V-16M0 0L7 -12M0 0V6" transform="translate(130 30) rotate(90) scale(1.3)"/></g></svg>';
  var PLUME='<svg viewBox="0 0 90 60" aria-hidden="true"><path d="M8 50Q30 14 82 12Q60 44 14 54Z" fill="#1b1f2a" stroke="#0b1020" stroke-width="2"/><path d="M10 52L78 14" stroke="#2fa39a" stroke-width="3" fill="none"/></svg>';
  var ZONES=[
    {id:"empreinte",nom:"Traces de pattes",l:82,t:90,w:15,h:7,svg:PATTES,indice:true,
     txt:"Des traces de pattes sur le sol, devant la boutique : trois doigts devant, un derrière. Un oiseau est venu ici cette nuit !",
     hint:"Un animal a laissé des marques sur le sol, tout à droite, près de la sortie."},
    {id:"plume",nom:"Plume noire",l:61,t:91,w:9,h:6,svg:PLUME,indice:true,
     txt:"Une plume noire, brillante, aux reflets bleutés. Elle est bien plus grande que celle d’un moineau.",
     hint:"Regarde par terre, à côté de la caisse renversée."},
    {id:"pomme",nom:"Pomme tombée",l:34,t:85,w:5.5,h:11,indice:true,
     txt:"Une pomme oubliée sous le comptoir, avec une petite entaille en forme de V. Un coup de bec ?",
     hint:"Quelque chose de rouge traîne sur le sol, à gauche du comptoir."},
    {id:"caisses-g",nom:"Caisses de gauche",l:1,t:43,w:28,h:17,txt:"Pas une framboise, pas une pastèque… Le voleur a tout emporté !"},
    {id:"caisses-d",nom:"Caisses de droite",l:57,t:45,w:17,h:26,txt:"Même ces caisses-là sont vides. Il n’y a que quelques feuilles qui traînent."},
    {id:"balance",nom:"Balance",l:30.5,t:37,w:6.5,h:14,txt:"La balance est intacte. Le voleur ne voulait pas peser, il voulait emporter."},
    {id:"eiffel",nom:"Affiche de la tour Eiffel",l:64,t:27,w:8.5,h:18,txt:"Une affiche de la tour Eiffel ! Trois étages, dit la légende ! Un jour, je la visiterai. Mais pas maintenant, j’enquête."},
    {id:"ardoise",nom:"Ardoise du primeur",l:73.5,t:66,w:14,h:26,txt:"L’ardoise du jour : framboises 4, pommes 2, pastèques 7. Des fruits qui n’existent plus… Pauvre Trévor."},
    {id:"tournesols",nom:"Tournesols",l:0,t:61,w:12.5,h:18,txt:"Les tournesols sont toujours là. Le voleur n’aimait que les fruits."}
  ];
  /* scène 1 : les sièges bleus, tout à droite, mènent au quai une fois l’enquête de la boutique terminée */
  ZONES.push({id:"quai-sieges",nom:"Sièges bleus du quai",l:92,t:45.5,w:8,h:13,acces:"quai",
    txt:"Des sièges bleus, au bout du quai. Rien à y voir pour l’instant : je dois d’abord examiner la boutique."});
  /* scène 2 : « piece » = numéro du morceau de billet caché ici (1 à 6). Le morceau 5 (« Legami City ») est donné par Gérard. */
  var ZONES2=[
    {id:"q-sieges",nom:"Siège bleu 4",l:28.7,t:60,w:5.9,h:29,piece:"1",
     txt:"Sous ce siège bleu, un bout de papier beige est collé avec un vieux chewing-gum… Un morceau de billet de métro, avec un grand « M » !",
     hint:"Il y a cinq sièges bleus : teste-les un par un, le morceau est sous le quatrième en partant de la gauche.",deja:"J’ai déjà pris le morceau caché sous ce siège."},
    {id:"q-poubelle",nom:"Poubelle",l:40.5,t:60.5,w:6,h:18,piece:"4",taps:3,etapes:["Je soulève le couvercle… ça sent mauvais !","Je gratte tout au fond : des papiers froissés."],
     txt:"Beurk ! Je fouille la poubelle… Au milieu des papiers froissés, un autre bout de billet : « Destination : » et un numéro, 0214527.",
     hint:"Un papier a pu être jeté dans la poubelle verte.",deja:"La poubelle est fouillée de fond en comble. Plus rien d’intéressant."},
    {id:"q-affiche",nom:"Affiche de Paris",l:45,t:25,w:11,h:35,piece:"3",
     txt:"Le coin de l’affiche de Paris est décollé. Derrière, un morceau de billet avec la tour Eiffel dessinée dessus !",
     hint:"L’affiche de Paris a l’air un peu décollée.",deja:"Une belle affiche de Paris. Le morceau de billet est déjà dans ma poche."},
    {id:"q-plante",nom:"Grande plante",l:0,t:55,w:11,h:45,piece:"2",pot:1,
     txt:"Sous le pot de la grande plante, un bout de papier est coincé : on y voit les toits des immeubles de Paris.",
     hint:"Soulève le pot de la grande plante, tout à gauche.",deja:"J’ai déjà fouillé cette plante : il n’y avait qu’un morceau de billet."},
    {id:"q-train",nom:"Train",l:83.5,t:30,w:16.5,h:55,piece:"6",
     txt:"Au pied des portes ouvertes du train, coincé dans la rainure : un morceau de billet avec une flèche. Elle montre la direction du voyage !",
     hint:"Quelque chose est tombé au pied des portes du train, tout à droite.",deja:"Le train attend, portes ouvertes. Je ne monte pas sans mon billet."},
    {id:"q-escalier",nom:"Escalier vers la boutique",l:68,t:42,w:12,h:23,acces:"boutique",
     txt:"Cet escalier remonte vers la boutique de Trévor. Je retourne y jeter un œil."},
    {id:"q-villiers",nom:"Panneau Villiers",l:12,t:24,w:23.5,h:22,txt:"Le panneau « Villiers » : on est bien dans la bonne station."},
    {id:"q-plan",nom:"Plan du métro",l:0,t:21,w:9.8,h:34,txt:"Le plan du métro. Toutes ces lignes ! Moi, je préfère voler."},
    {id:"q-lampes",nom:"Lampes du quai",l:38,t:0,w:9,h:22,txt:"Les grosses lampes du quai grésillent doucement. Rien de suspect là-haut."},
    {id:"q-sortie",nom:"Panneau Sortie",l:62.5,t:17,w:17,h:10,txt:"Le panneau « Sortie » : ça monte vers la rue, et vers la boutique de Trévor."},
    {id:"q-alarme",nom:"Boîte rouge",l:62.8,t:46,w:3.5,h:12,txt:"Une boîte rouge, avec un bouton d’alarme. Mieux vaut ne pas y toucher !"}
  ];
  var SIEGES=["Rien sous ce siège, à part de la poussière.","Un vieux ticket de tram… mais pas le bon.","Une pièce de cinq centimes ! Mais pas de billet.","","Un chewing-gum sec comme du béton. Beurk !"];
  [0,1,2,4].forEach(function(i){ZONES2.push({id:"q-s"+i,nom:"Siège bleu "+(i+1),l:+(11+i*5.9).toFixed(1),t:60,w:5.9,h:29,txt:SIEGES[i]});});
  ZONES2.forEach(function(z){z.lieu="quai";});
  var TOUTES=ZONES.concat(ZONES2);
  /* Chaque réplique : [qui, texte, effet]. Effets : "secoue" (l’écran tremble), "indice" (tampon « Indice ! » + tremblement). */
  var INTRO=[
    ["Narrateur","Un matin, à la station de métro Villiers. Le primeur de Trévor est vide : tous ses fruits ont disparu pendant la nuit."],
    ["Trévor","Bzzz ! Regarde ma boutique… Plus de framboises, plus de pommes, plus de pastèques ! Je dois rouvrir dans une heure !","secoue"],
    ["Bzzz","Pas de panique, Trévor, je prends l’enquête en main !"]];
  var INTRO2=[["Bzzz","Inès, tu m’aides ? Touche ce qui te paraît suspect dans la boutique."]];
  var FIN=[
    ["Bzzz","Une plume noire, des traces de pattes, une pomme entaillée… Le voleur est un corbeau, j’en suis sûre !","secoue"],
    ["Trévor","Un corbeau ? Il y en a plein à Villiers… Mais Gérard le pigeon traîne sur le quai toute la journée. Il a peut-être vu quelque chose !"],
    ["Bzzz","Alors direction le quai, vers les sièges bleus, là-bas à droite ! Merci pour ton aide, Inès."]];
  var QUAI_INTRO=[
    ["Narrateur","Le quai de la station Villiers. Un train attend, portes ouvertes. Gérard le pigeon picore près du banc."],
    ["Gérard","Roucoule… Oh ! Bzzz ! Je ne t’avais pas vue !"],
    ["Bzzz","Bonjour Gérard. Trévor s’est fait dévaliser cette nuit. Tu as vu quelque chose ?"],
    ["Gérard","Moi ? Non, non, rien du tout ! Enfin… j’ai vu un grand oiseau noir passer en trombe, un billet de métro dans le bec.","secoue"],
    ["Gérard","Il s’est énervé, il l’a déchiré en mille morceaux et il les a jetés un peu partout sur le quai !"],
    ["Bzzz","Un billet déchiré… Inès, aide-moi à retrouver tous les morceaux ! Touche ce qui te paraît suspect sur le quai."],
    ["Gérard","Quand tu en auras trouvé cinq, reviens me voir : j’ai ramassé le dernier."],
    ["Gérard","Mais je ne le donne pas : j’ai faim ! Rapporte-moi une pomme de la boutique de Trévor, et on échange."]];
  var DON=[
    ["Gérard","Roucoule ! Une pomme ! Et ce coup de bec en V… c’est la marque du grand oiseau noir. Tiens, voilà le dernier morceau !","morceau"],
    ["Gérard","Il criait que les abeilles allaient payer pour ce que leur père avait fait… à une maman. Je n’ai pas compris."],
    ["Bzzz","« Destination : Legami City »… Le voleur a pris le métro pour Legami City !","secoue"],
    ["Gérard","Legami City ? Je n’y suis jamais allé… Soyez prudentes, toutes les deux !"],
    ["Bzzz","Merci Gérard. Inès, en route pour Legami City !"]];

  /* ----- progression sauvegardée ----- */
  var IDS=ZONES.filter(function(z){return z.indice;}).map(function(z){return z.id;});
  var S={intro:false,trouves:[],parle:0,fin:false,scene:"boutique",quaiVu:false,pieces:[],ticket:false,gdem:false,pomme:false,deduit:false,qs:[],caisse:false,puz:false,boite:false,parti:false};
  try{var j=JSON.parse(localStorage.getItem(CLE)||"null");
    if(j&&typeof j==="object"){S.intro=!!j.intro;S.fin=!!j.fin;S.parle=+j.parle||0;
      S.trouves=(Array.isArray(j.trouves)?j.trouves:[]).filter(function(i){return IDS.indexOf(i)>=0;});
      S.quaiVu=!!j.quaiVu;S.ticket=!!j.ticket;S.gdem=!!j.gdem;S.pomme=!!j.pomme;S.deduit=!!j.deduit;S.caisse=!!j.caisse;S.puz=!!j.puz;S.boite=!!j.boite;S.parti=!!j.parti;S.qs=Array.isArray(j.qs)?j.qs:[];
      S.pieces=(Array.isArray(j.pieces)?j.pieces:[]).filter(function(i){return ["1","2","3","4","5","6"].indexOf(i)>=0;});
      S.scene=(j.scene==="quai"&&S.intro&&S.fin)?"quai":"boutique";}}catch(e){}
  function sauver(){try{localStorage.setItem(CLE,JSON.stringify(S));}catch(e){}}

  /* ----- zones à toucher ----- */
  var btns={};
  TOUTES.forEach(function(z){
    var b=document.createElement("button");b.type="button";b.className="en-hs";b.setAttribute("aria-label",z.nom);b.setAttribute("data-lieu",z.lieu||"boutique");
    b.style.cssText="left:"+z.l+"%;top:"+z.t+"%;width:"+z.w+"%;height:"+z.h+"%";
    if(z.svg)b.innerHTML=z.svg;
    b.addEventListener("click",function(){examiner(z);});
    scene.appendChild(b);btns[z.id]=b;
  });

  /* ----- scène 2 : décor, Gérard, billet à reconstituer (créés par le script) ----- */
  var h2=sec.querySelector("h2"),decor=q(".en-decor");
  decor.setAttribute("data-lieu","boutique");btnTrev.setAttribute("data-lieu","boutique");
  var decor2=document.createElement("img");decor2.className="en-decor en-decor2";decor2.src="img/enquete/quai.jpg";decor2.width=1672;decor2.height=941;
  decor2.alt="Le quai de la station Villiers : des sièges bleus, une poubelle, une affiche de Paris, un escalier et un train aux portes ouvertes.";
  decor2.setAttribute("data-lieu","quai");decor.parentNode.insertBefore(decor2,decor.nextSibling);
  var btnGer=document.createElement("button");btnGer.type="button";btnGer.className="en-gerard";btnGer.setAttribute("data-lieu","quai");
  btnGer.setAttribute("aria-label","Gérard, le pigeon");btnGer.innerHTML='<img src="img/enquete/gerard.webp" width="614" height="640" alt="">';scene.appendChild(btnGer);
  var billet=document.createElement("div");billet.className="en-billet";billet.setAttribute("role","group");billet.hidden=true;
  var ORDRE=["1","2","3","4","5","6"],slots={};
  billet.innerHTML='<div class="en-bgrille"></div><img class="en-billet-complet" src="img/enquete/billet-complet.webp" width="900" height="533" alt="Le billet de métro reconstitué : Destination, Legami City.">';
  ORDRE.forEach(function(n){
    var s=document.createElement("span");s.className="en-bslot";s.innerHTML='<img src="img/enquete/billet-'+n+'.webp" alt="" width="300" height="250">';
    billet.firstChild.appendChild(s);slots[n]=s;
  });
  inv.parentNode.insertBefore(billet,inv.nextSibling);

  /* ----- dialogues animés (texte lettre par lettre, personnages qui parlent, effets) ----- */
  var reduit=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  var SON_CLE="enquete-21-son",son=true,ac=null;
  try{son=localStorage.getItem(SON_CLE)!=="0";}catch(e){}
  function majSon(){btnSon.textContent="Son : "+(son?"oui":"non");btnSon.setAttribute("aria-pressed",son?"true":"false");}
  btnSon.addEventListener("click",function(){son=!son;ambiance();try{localStorage.setItem(SON_CLE,son?"1":"0");}catch(e){}majSon();});
  majSon();
  var VOIX={"Trévor":140,"Bzzz":560,"Gérard":300};
  var amb=null;
  function ambiance(){
    try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume();
      if(amb){amb.gain.value=son?.05:0;return;}
      var n=ac.sampleRate*2,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0),l=0,i;
      for(i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5;}
      var src=ac.createBufferSource();src.buffer=b;src.loop=true;var f=ac.createBiquadFilter();f.type="lowpass";f.frequency.value=220;
      amb=ac.createGain();amb.gain.value=son?.05:0;src.connect(f);f.connect(amb);amb.connect(ac.destination);src.start();
    }catch(e){}
  }
  setInterval(function(){if(!son||!amb||location.hash!=="#enquete"||S.scene!=="quai")return;
    try{[659,523].forEach(function(fr,k){var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+k*.45;o.frequency.value=fr;g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+.6);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.65);});}catch(e){}},40000);
  function bip(qui){
    if(!son||!VOIX[qui])return;
    try{
      ac=ac||new (window.AudioContext||window.webkitAudioContext)();
      if(ac.state==="suspended")ac.resume();
      var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
      o.type="square";o.frequency.value=VOIX[qui]*(0.94+Math.random()*0.12);
      g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.0001,t+.07);
      o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.08);
    }catch(e){}
  }

  var file=[],apres=null,occupe=false,tape=false,tim=null,plein="",pos=0,quiCourant="";
  function relancer(el,cls){el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);}
  function effet(fx){
    if(!fx||reduit)return;
    if(fx==="indice"||fx==="morceau"){flash.firstChild.textContent=fx==="morceau"?"Morceau !":"Indice !";relancer(flash,"on");}
    relancer(scene,"secoue");
  }
  /* qui est visible, qui est dans l’ombre */
  function montrer(qui){
    var t=qui==="Trévor",b=qui==="Bzzz";
    if(t)btnTrev.classList.remove("cache");
    btnTrev.classList.toggle("sombre",!t);
    btnGer.classList.toggle("sombre",qui!=="Gérard");
    bzzz.classList.toggle("vu",b);
  }
  function parler(on){
    btnTrev.classList.toggle("parle",on&&quiCourant==="Trévor");
    bzzz.classList.toggle("parle",on&&quiCourant==="Bzzz");
    btnGer.classList.toggle("parle",on&&quiCourant==="Gérard");
  }
  function msg(a,t){
    clearTimeout(tim);tape=false;parler(false);quiCourant=a;
    qui.textContent=a;dia.setAttribute("data-qui",a);txt.textContent=t;vh.textContent=t;
  }
  function fini(){clearTimeout(tim);tape=false;txt.textContent=plein;parler(false);}
  function ecrire(a,t,fx){
    ambiance();clearTimeout(tim);quiCourant=a;plein=t;pos=0;tape=true;
    qui.textContent=a;dia.setAttribute("data-qui",a);vh.textContent=t;
    montrer(a);effet(fx);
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
  function dire(lignes,cb){file=lignes.slice();apres=cb||null;occupe=true;scene.classList.add("bloque");suivant();}
  function suivant(){
    if(tape){fini();return;}               /* un clic pendant l’écriture affiche tout le texte */
    if(!file.length){
      occupe=false;scene.classList.remove("bloque");suite.hidden=true;
      bzzz.classList.remove("vu");btnTrev.classList.remove("sombre");btnGer.classList.remove("sombre");
      var f=apres;apres=null;if(f)f();return;
    }
    var l=file.shift();
    suite.hidden=false;suite.textContent=file.length?"Suite":"OK";
    ecrire(l[0],l[1],l[2]);
    try{suite.focus({preventScroll:true});}catch(e){}
  }
  var ch=document.createElement("div");ch.className="en-choix";ch.hidden=true;dia.parentNode.insertBefore(ch,dia.nextSibling);
  function choix(opts){occupe=true;scene.classList.add("bloque");ch.innerHTML="";ch.hidden=false;
    opts.forEach(function(o){var b=document.createElement("button");b.type="button";b.className="sd-btn";b.textContent=o[0];
      b.addEventListener("click",function(){ch.hidden=true;occupe=false;scene.classList.remove("bloque");o[1]();});ch.appendChild(b);});}
  var OISEAUX=[["Le moineau","Un moineau est petit et brun : sa plume serait minuscule et son bec trop fin pour entailler une pomme."],
    ["Le pigeon","Un pigeon est gris, et son bec tendre sait seulement picorer. Notre plume est noire."],["Le corbeau",null]];
  function choisir(){choix(OISEAUX.map(function(o){return [o[0],function(){
    if(o[1]){dire([["Bzzz",o[1]+" Ce n’est pas lui. Réfléchissons encore."]],choisir);return;}
    dire([["Bzzz","Le corbeau ! Grande plume noire, bec puissant qui entaille en V : tout colle. Bravo, Inès !","secoue"]].concat(FIN),function(){S.deduit=true;S.fin=true;sauver();maj();pulser(btns["quai-sieges"]);});}];}));}
  function deduire(){dire([["Bzzz","Je sors mon carnet : une plume noire et grande, des traces à trois doigts, une pomme entaillée en V. Inès, quel oiseau est le voleur ?"]],choisir);}
  var QS=[["Que vendais-tu ?","Des framboises, des pommes, des pastèques… Les abeilles du quartier adoraient mes framboises !",0],
    ["Qui a les clés ?","Moi seul, et ma cousine Mireille qui a un double. Mais elle est en vacances à Nice !",0],
    ["Qui as-tu vu hier ?","Un homme au manteau gris qui achetait des poires, en fin d’après-midi.",1]];
  function menu(){choix(QS.map(function(x,i){return [x[0]+(S.qs.indexOf(i)>=0?" ✓":""),function(){
    if(S.qs.indexOf(i)<0){S.qs.push(i);sauver();}
    var l=[["Trévor",x[1]]];
    if(x[2])l.push(["Bzzz","Un client en plein jour ? Le voleur est venu de nuit, et les traces sont celles d’un oiseau. Fausse piste : je la raye du carnet."]);
    dire(l,menu);}];}).concat([["Merci, Trévor",function(){}]]));}
  suite.addEventListener("click",suivant);
  dia.addEventListener("click",function(e){if(occupe&&!e.target.closest("button"))suivant();});

  /* l’intro se joue sur fond noir ; le décor n’apparaît qu’ensuite */
  function reveler(cb){
    occupe=true;scene.classList.add("bloque");
    scene.classList.remove("avant");btnTrev.classList.remove("cache","sombre");
    setTimeout(function(){occupe=false;scene.classList.remove("bloque");if(cb)cb();},reduit?100:2000);
  }
  if(!S.intro){scene.classList.add("avant");btnTrev.classList.add("cache");}

  /* ----- passage d’une scène à l’autre (fondu au noir) ----- */
  function appliquerScene(){
    scene.setAttribute("data-lieu",S.scene);
    inv.hidden=S.scene!=="boutique";billet.hidden=S.scene!=="quai";
    h2.textContent=S.scene==="quai"?"Le quai de Villiers":"Le primeur dévalisé";
  }
  function aller(lieu,cb){
    occupe=true;scene.classList.add("bloque","sw","ferme");
    setTimeout(function(){
      S.scene=lieu;sauver();appliquerScene();maj();
      scene.classList.remove("ferme");
      setTimeout(function(){scene.classList.remove("sw","bloque");occupe=false;if(cb)cb();},reduit?60:520);
    },reduit?60:480);
  }
  function pulser(el){el.classList.add("indice");setTimeout(function(){el.classList.remove("indice");},3200);}
  function autres(){return S.pieces.filter(function(p){return p!=="5";});}
  function pop(n){var im=slots[n].firstChild;relancer(im,"pop");}

  function maj(){
    ZONES2.forEach(function(z){if(z.piece)btns[z.id].classList.toggle("trouve",S.pieces.indexOf(z.piece)>=0);});
    ORDRE.forEach(function(n){slots[n].classList.toggle("ok",S.pieces.indexOf(n)>=0);});
    billet.setAttribute("aria-label","Morceaux du billet trouvés : "+S.pieces.length+" sur 6");
    billet.classList.toggle("complet",S.puz);
    IDS.forEach(function(i){btns[i].classList.toggle("trouve",S.trouves.indexOf(i)>=0);});
    inv.setAttribute("aria-label","Preuves trouvées : "+S.trouves.length+" sur "+IDS.length);
    inv.innerHTML="";
    ZONES.filter(function(z){return z.indice;}).forEach(function(z){
      var s=document.createElement("span"),ok=S.trouves.indexOf(z.id)>=0;
      s.className="en-slot"+(ok?" ok":"");s.textContent=ok?z.nom:"?";inv.appendChild(s);
    });
    fin.textContent="La suite de l’enquête sera disponible dans la case 22 du calendrier.";
    fin.hidden=!S.boite;
  }

  function passage(z){
    if(z.acces==="quai"){
      if(!S.fin){dire([["Bzzz",z.txt]]);return;}
      dire([["Bzzz","Allons voir Gérard sur le quai !"]],function(){
        aller("quai",function(){
          if(!S.quaiVu){S.quaiVu=true;sauver();dire(QUAI_INTRO,function(){S.gdem=true;sauver();});}
          else msg("Bzzz","Retour sur le quai. Il reste des morceaux à retrouver !");
        });
      });
      return;
    }
    dire([["Bzzz",z.txt]],function(){aller("boutique",function(){msg("Bzzz","Retour à la boutique de Trévor.");});});
  }
  function morceau(z){
    if(S.pieces.indexOf(z.piece)>=0){dire([["Bzzz",z.deja]]);return;}
    if(z.taps){tp[z.id]=(tp[z.id]||0)+1;if(tp[z.id]<z.taps){dire([["Bzzz",z.etapes[tp[z.id]-1]]]);return;}}
    if(z.pot&&!tp.pot){dire([["Bzzz","La plante est grande. Où chercher ?"]],function(){choix([["Fouiller les feuilles",function(){dire([["Bzzz","Que des feuilles et de la terre. Pas là."]]);}],["Soulever le pot",function(){tp.pot=1;morceau(z);}]]);});return;}
    S.pieces.push(z.piece);sauver();maj();pop(z.piece);
    var suite5=autres().length===5&&S.pieces.indexOf("5")<0;
    dire([["Bzzz",z.txt,"morceau"]].concat(suite5?[["Bzzz","Il ne m’en manque qu’un seul… Gérard a dit qu’il avait gardé le dernier. Allons le voir !"]]:[]),function(){if(suite5)pulser(btnGer);});
  }
  btnGer.addEventListener("click",function(){
    if(occupe)return;
    if(S.ticket){dire([["Gérard","Bon voyage à Legami City ! Et méfie-toi des grands oiseaux noirs…"]]);return;}
    var n=autres().length;
    if(n>=5&&!S.pomme){dire([["Gérard","Roucoule ! Je ne donne mon morceau que contre une pomme de la boutique de Trévor. Remonte par l’escalier !"]]);return;}
    if(!S.quaiVu||n<5){
      var r=5-n;
      dire([["Gérard","Roucoule… Il te reste "+r+" morceau"+(r>1?"x":"")+" à trouver sur le quai. Quand tu les auras tous, reviens me voir : j’ai gardé le dernier."]]);return;
    }
    S.pieces.push("5");sauver();maj();pop("5");
    dire(DON,function(){S.ticket=true;sauver();maj();reconstituer();});
  });

  var tp={};
  function caisse(){
    if(S.caisse){dire([["Bzzz","La caisse est ouverte. La note : « Les abeilles paieront. – C. », avec une plume noire."]]);return;}
    dire([["Bzzz","Une caisse fermée par un cadenas à quatre chiffres. Un pense-bête y est collé : « Code = prix d’une pastèque, d’une framboise, d’une pomme, puis nombre d’étages de la tour Eiffel. »"]],function(){
      coder("7423",function(){S.caisse=true;sauver();dire([["Bzzz","Clic ! Dans la caisse, une note : « Les abeilles paieront. – C. », signée d’une plume noire. C’est le corbeau !","indice"]]);});});
  }
  function monter(){
    occupe=true;scene.classList.add("bloque");
    var f=sec.querySelector(".en-final");
    if(!f){f=document.createElement("div");f.className="en-final";f.setAttribute("role","status");
      f.innerHTML='<p class="en-f1">Les portes se ferment… Bzzz et Inès montent dans le métro, direction Legami City.</p><p class="en-f2">La suite de l’enquête sera disponible dans la case 22 du calendrier.</p><a class="sd-btn" href="#a-venir">Retour au calendrier</a>';scene.appendChild(f);}
    S.parti=true;sauver();
    requestAnimationFrame(function(){requestAnimationFrame(function(){f.classList.add("on");});});
  }
  function boite(){
    if(S.boite){dire([["Bzzz","La carte de Legami City est dans ma poche. Montons dans le train !"]],monter);return;}
    dire([["Bzzz","Une serrure à sept chiffres… Le numéro du billet !"]],function(){
      coder("0214527",function(){dire([["Bzzz","Clac ! Une carte froissée : Legami City entouré de rouge, et ces mots : « Là où l’on garde les pots, tout recommence. »","indice"],["Bzzz","Un nouvel indice ! Le train va partir : montons vite, Inès !"]],function(){S.boite=true;sauver();maj();if(window.abeilleSucces)abeilleSucces("avent",{n:21});monter();});});});
  }
  function reconstituer(){
    if(!S.ticket||S.puz||sec.querySelector(".en-puzzle"))return;
    occupe=true;scene.classList.add("bloque");
    var P=document.createElement("div");P.className="en-puzzle";billet.parentNode.insertBefore(P,billet);billet.hidden=true;
    var a=[0,1,2,3,4,5];do{a.sort(function(){return Math.random()-.5;});}while(a.every(function(v,i){return v===i;}));
    function draw(){P.innerHTML="";a.forEach(function(p,i){var c=document.createElement("div");c.className="en-pc"+(p===i?" ok":"");c.setAttribute("data-i",i);
      c.innerHTML='<img alt="" src="img/enquete/billet-'+(p+1)+'.webp">';if(p!==i)c.addEventListener("pointerdown",function(e){glisser(e,c,i);});P.appendChild(c);});}
    function glisser(e,c,i){e.preventDefault();var x0=e.clientX,y0=e.clientY;c.classList.add("drag");try{c.setPointerCapture(e.pointerId);}catch(x){}
      c.onpointermove=function(m){c.style.transform="translate("+(m.clientX-x0)+"px,"+(m.clientY-y0)+"px)";};
      c.onpointerup=function(u){c.onpointermove=c.onpointerup=null;c.style.visibility="hidden";var t=document.elementFromPoint(u.clientX,u.clientY);c.style.visibility="";t=t&&t.closest(".en-pc");
        if(t&&P.contains(t)){var j=+t.getAttribute("data-i");if(j!==i&&a[j]!==j){var z=a[i];a[i]=a[j];a[j]=z;}}
        draw();
        if(a.every(function(v,k){return v===k;})){P.remove();billet.hidden=false;S.puz=true;sauver();maj();occupe=false;scene.classList.remove("bloque");
          dire([["Bzzz","Le billet est reconstitué ! Le numéro 0214527… Cette boîte rouge sur le quai a une serrure à sept chiffres !","secoue"]],function(){pulser(btns["q-alarme"]);});}};}
    draw();msg("Bzzz","Glisse les morceaux pour reconstituer le billet : ils se verrouillent quand ils sont bien placés.");
  }
  function coder(bon,ok){occupe=true;scene.classList.add("bloque");ch.innerHTML="";ch.hidden=false;
    var i=document.createElement("input");i.type="text";i.inputMode="numeric";i.maxLength=bon.length;i.className="en-code";i.setAttribute("aria-label","Code à "+bon.length+" chiffres");
    var v=document.createElement("button"),a=document.createElement("button");v.type=a.type="button";v.className=a.className="sd-btn";v.textContent="Valider";a.textContent="Laisser";
    function fermer(){ch.hidden=true;occupe=false;scene.classList.remove("bloque");}
    v.addEventListener("click",function(){fermer();if(i.value.replace(/\D/g,"")===bon)ok();else dire([["Bzzz","Ce n’est pas le bon code. Relis bien les indices."]]);});
    a.addEventListener("click",fermer);ch.appendChild(i);ch.appendChild(v);ch.appendChild(a);i.focus();}
  var btnCar=document.createElement("button");btnCar.type="button";btnCar.className="sd-btn en-carnet";btnCar.textContent="Carnet";btnInd.parentNode.insertBefore(btnCar,btnInd.nextSibling);
  btnCar.addEventListener("click",function(){
    if(occupe)return;
    var nom=ZONES.filter(function(z){return S.trouves.indexOf(z.id)>=0;}).map(function(z){return z.nom;});
    var l=[["Bzzz","Carnet. Preuves : "+(nom.length?nom.join(", "):"aucune")+". Suspect : "+(S.deduit?"le corbeau.":"à déduire.")]];
    if(S.qs.length)l.push(["Bzzz","Trévor : "+S.qs.map(function(i){return ["il vend des fruits adorés des abeilles","clés : lui et sa cousine Mireille","client au manteau gris (fausse piste)"][i];}).join(" ; ")+"."]);
    if(S.caisse)l.push(["Bzzz","Note de la caisse : « Les abeilles paieront. – C. »"]);
    if(S.quaiVu)l.push(["Bzzz","Gérard a vu un grand oiseau noir déchirer un billet"+(S.gdem&&!S.pomme?" ; il veut une pomme de la boutique.":".")+(S.pieces.indexOf("5")>=0?" Le corbeau veut que les abeilles paient pour ce que leur père a fait.":"")]);
    if(S.quaiVu)l.push(["Bzzz","Morceaux du billet : "+S.pieces.length+" sur 6."+(S.boite?" Carte : Legami City, « là où l’on garde les pots ».":"")]);
    dire(l);
  });
  function examiner(z){
    if(occupe)return;
    if(z.acces){passage(z);return;}
    if(z.id==="caisses-d"){caisse();return;}
    if(z.id==="q-alarme"&&S.puz){boite();return;}
    if(z.id==="q-train"&&S.boite){monter();return;}
    if(z.piece){morceau(z);return;}
    if(z.id==="pomme"&&S.gdem&&!S.pomme){S.pomme=true;sauver();dire([["Bzzz","Trévor, je peux emporter cette pomme entaillée ?"],["Trévor","Prends-la, elle est abîmée de toute façon !"],["Bzzz","Pomme en poche, retour sur le quai !","morceau"]]);return;}
    if(!z.indice){dire([["Bzzz",z.txt]]);return;}
    var neuf=S.trouves.indexOf(z.id)<0;
    if(neuf){S.trouves.push(z.id);sauver();maj();}
    var dernier=neuf&&S.trouves.length===IDS.length;
    dire([["Bzzz",z.txt,neuf?"indice":null]],dernier?deduire:null);
  }
  btnTrev.addEventListener("click",function(){
    if(occupe)return;
    if(S.ticket){dire([["Trévor","Un billet pour Legami City ? Rapporte-moi mes fruits, Bzzz !"]]);return;}
    S.parle++;sauver();
    dire([["Trévor",S.parle===1?"Je n’ai rien entendu cette nuit, je te le jure ! Demande-moi ce que tu veux.":"Tu veux savoir autre chose ?"]],menu);
  });
  btnInd.addEventListener("click",function(){
    if(occupe)return;
    if(S.scene==="quai"){
      var p=ZONES2.filter(function(x){return x.piece&&x.piece!=="5"&&S.pieces.indexOf(x.piece)<0;})[0];
      if(p){pulser(btns[p.id]);dire([["Bzzz",p.hint]]);return;}
      if(!S.pomme){pulser(btns["q-escalier"]);dire([["Bzzz","Gérard veut une pomme de la boutique : remontons par l’escalier !"]]);return;}
      if(!S.ticket){pulser(btnGer);dire([["Bzzz","Il ne manque que le morceau de Gérard !"]]);return;}
      if(!S.puz){reconstituer();return;}
      if(!S.boite){pulser(btns["q-alarme"]);dire([["Bzzz","Le numéro du billet doit ouvrir la boîte rouge, près du train !"]]);return;}
      dire([["Bzzz","Direction Legami City !"]]);return;
    }
    if(S.gdem&&!S.pomme){pulser(btns["pomme"]);dire([["Bzzz","Gérard veut une pomme : prenons celle sous le comptoir !"]]);return;}
    var z=ZONES.filter(function(x){return x.indice&&S.trouves.indexOf(x.id)<0;})[0];
    if(!z&&!S.fin){deduire();return;}
    if(!z){pulser(btns["quai-sieges"]);dire([["Bzzz","On a tout trouvé ici : touche les sièges bleus, tout à droite, pour rejoindre le quai !"]]);return;}
    pulser(btns[z.id]);
    dire([["Bzzz",z.hint]]);
  });

  /* ----- la page n’existe qu’une fois la case 21 ouverte (21 décembre, minuit) ----- */
  var pret=false;
  function actif(){return location.hash==="#enquete";}
  function verifier(){
    if(!window.caseOuverte)return;
    window.caseOuverte(NUM).then(function(o){
      if(!o){if(actif())location.hash="#a-venir";return;}
      if(!pret&&actif()){pret=true;maj();
        if(!S.intro)dire(INTRO,function(){S.intro=true;sauver();reveler(function(){dire(INTRO2);});});
        else if(S.scene==="quai")(function(){msg("Bzzz",S.parti?"Direction Legami City !":S.ticket?"Le billet est presque prêt !":"On reprend l’enquête sur le quai ! Touche ce qui te paraît suspect.");reconstituer();if(S.parti)monter();})();
        else if(S.fin)msg("Bzzz","Direction le quai : touche les sièges bleus, tout à droite !");
        else msg("Bzzz","On reprend l’enquête ! Touche ce qui te paraît suspect dans la boutique.");}
    });
  }
  appliquerScene();maj();
  window.addEventListener("hashchange",function(){if(actif())verifier();else if(amb)amb.gain.value=0;});
  if(actif())verifier();
})();
