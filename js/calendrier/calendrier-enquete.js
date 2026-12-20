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
  var CLE="enquete-21-v1",NUM=21;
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
    {id:"eiffel",nom:"Affiche de la tour Eiffel",l:64,t:27,w:8.5,h:18,txt:"Une affiche de la tour Eiffel ! Un jour, je la visiterai. Mais pas maintenant, j’enquête."},
    {id:"ardoise",nom:"Ardoise du primeur",l:73.5,t:66,w:14,h:26,txt:"L’ardoise annonce des fruits qui n’existent plus. Pauvre Trévor."},
    {id:"tournesols",nom:"Tournesols",l:0,t:61,w:12.5,h:18,txt:"Les tournesols sont toujours là. Le voleur n’aimait que les fruits."}
  ];
  /* scène 1 : les sièges bleus, tout à droite, mènent au quai une fois l’enquête de la boutique terminée */
  ZONES.push({id:"quai-sieges",nom:"Sièges bleus du quai",l:92,t:45.5,w:8,h:13,acces:"quai",
    txt:"Des sièges bleus, au bout du quai. Rien à y voir pour l’instant : je dois d’abord examiner la boutique."});
  /* scène 2 : « piece » = numéro du morceau de billet caché ici (1 à 6). Le morceau 5 (« Legami City ») est donné par Gérard. */
  var ZONES2=[
    {id:"q-sieges",nom:"Sièges bleus",l:11,t:60,w:29.5,h:29,piece:"1",
     txt:"Sous un siège bleu, un bout de papier beige est collé avec un vieux chewing-gum… Un morceau de billet de métro, avec un grand « M » !",
     hint:"Regarde sous les sièges bleus, à gauche du quai.",deja:"J’ai déjà pris le morceau caché sous ces sièges."},
    {id:"q-poubelle",nom:"Poubelle",l:40.5,t:60.5,w:6,h:18,piece:"4",
     txt:"Beurk ! Je fouille la poubelle… Au milieu des papiers froissés, un autre bout de billet : « Destination : » et un numéro, 0214527.",
     hint:"Un papier a pu être jeté dans la poubelle verte.",deja:"La poubelle est fouillée de fond en comble. Plus rien d’intéressant."},
    {id:"q-affiche",nom:"Affiche de Paris",l:45,t:25,w:11,h:35,piece:"3",
     txt:"Le coin de l’affiche de Paris est décollé. Derrière, un morceau de billet avec la tour Eiffel dessinée dessus !",
     hint:"L’affiche de Paris a l’air un peu décollée.",deja:"Une belle affiche de Paris. Le morceau de billet est déjà dans ma poche."},
    {id:"q-plante",nom:"Grande plante",l:0,t:55,w:11,h:45,piece:"2",
     txt:"Dans les feuilles de la grande plante, un bout de papier est coincé : on y voit les toits des immeubles de Paris.",
     hint:"Les feuilles de la grande plante, tout à gauche, cachent peut-être quelque chose.",deja:"J’ai déjà fouillé cette plante : il n’y avait qu’un morceau de billet."},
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
  ZONES2.forEach(function(z){z.lieu="quai";});
  var TOUTES=ZONES.concat(ZONES2);
  /* Chaque réplique : [qui, texte, effet]. Effets : "secoue" (l’écran tremble), "indice" (tampon « Indice ! » + tremblement). */
  var INTRO=[
    ["Narrateur","Un matin, à la station de métro Villiers. Le primeur de Trévor est vide : tous ses fruits ont disparu pendant la nuit."],
    ["Trévor","Bzzz ! Regarde ma boutique… Plus de framboises, plus de pommes, plus de pastèques ! Je dois rouvrir dans une heure !","secoue"],
    ["Bzzz","Pas de panique, Trévor, je prends l’enquête en main !"]];
  var INTRO2=[["Bzzz","Inès, tu m’aides ? Touche ce qui te paraît suspect dans la boutique."]];
  var FIN=[
    ["Bzzz","Une plume noire, des traces de pattes, une pomme entaillée… Le voleur est un oiseau, j’en suis sûre !","secoue"],
    ["Trévor","Un oiseau ? Il y en a plein à Villiers… Mais Gérard le pigeon traîne sur le quai toute la journée. Il a peut-être vu quelque chose !"],
    ["Bzzz","Alors direction le quai, vers les sièges bleus, là-bas à droite ! Merci pour ton aide, Inès."]];
  var QUAI_INTRO=[
    ["Narrateur","Le quai de la station Villiers. Un train attend, portes ouvertes. Gérard le pigeon picore près du banc."],
    ["Gérard","Roucoule… Oh ! Bzzz ! Je ne t’avais pas vue !"],
    ["Bzzz","Bonjour Gérard. Trévor s’est fait dévaliser cette nuit. Tu as vu quelque chose ?"],
    ["Gérard","Moi ? Non, non, rien du tout ! Enfin… j’ai vu un grand oiseau noir passer en trombe, un billet de métro dans le bec.","secoue"],
    ["Gérard","Il s’est énervé, il l’a déchiré en mille morceaux et il les a jetés un peu partout sur le quai !"],
    ["Bzzz","Un billet déchiré… Inès, aide-moi à retrouver tous les morceaux ! Touche ce qui te paraît suspect sur le quai."],
    ["Gérard","Quand tu en auras trouvé cinq, reviens me voir : j’ai ramassé le dernier."]];
  var DON=[
    ["Gérard","Roucoule ! Tu les as tous trouvés. Tiens, voilà le dernier morceau !","morceau"],
    ["Bzzz","« Destination : Legami City »… Le voleur a pris le métro pour Legami City !","secoue"],
    ["Gérard","Legami City ? Je n’y suis jamais allé… Soyez prudentes, toutes les deux !"],
    ["Bzzz","Merci Gérard. Inès, en route pour Legami City !"]];

  /* ----- progression sauvegardée ----- */
  var IDS=ZONES.filter(function(z){return z.indice;}).map(function(z){return z.id;});
  var S={intro:false,trouves:[],parle:0,fin:false,scene:"boutique",quaiVu:false,pieces:[],ticket:false};
  try{var j=JSON.parse(localStorage.getItem(CLE)||"null");
    if(j&&typeof j==="object"){S.intro=!!j.intro;S.fin=!!j.fin;S.parle=+j.parle||0;
      S.trouves=(Array.isArray(j.trouves)?j.trouves:[]).filter(function(i){return IDS.indexOf(i)>=0;});
      S.quaiVu=!!j.quaiVu;S.ticket=!!j.ticket;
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
  btnSon.addEventListener("click",function(){son=!son;try{localStorage.setItem(SON_CLE,son?"1":"0");}catch(e){}majSon();});
  majSon();
  var VOIX={"Trévor":140,"Bzzz":560,"Gérard":300};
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
    clearTimeout(tim);quiCourant=a;plein=t;pos=0;tape=true;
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
    billet.classList.toggle("complet",S.ticket);
    IDS.forEach(function(i){btns[i].classList.toggle("trouve",S.trouves.indexOf(i)>=0);});
    inv.setAttribute("aria-label","Preuves trouvées : "+S.trouves.length+" sur "+IDS.length);
    inv.innerHTML="";
    ZONES.filter(function(z){return z.indice;}).forEach(function(z){
      var s=document.createElement("span"),ok=S.trouves.indexOf(z.id)>=0;
      s.className="en-slot"+(ok?" ok":"");s.textContent=ok?z.nom:"?";inv.appendChild(s);
    });
    fin.textContent="La suite de l’enquête arrive bientôt : Bzzz et Inès filent vers Legami City !";
    fin.hidden=!S.ticket;
  }

  function passage(z){
    if(z.acces==="quai"){
      if(!S.fin){dire([["Bzzz",z.txt]]);return;}
      dire([["Bzzz","Allons voir Gérard sur le quai !"]],function(){
        aller("quai",function(){
          if(!S.quaiVu){S.quaiVu=true;sauver();dire(QUAI_INTRO);}
          else msg("Bzzz","Retour sur le quai. Il reste des morceaux à retrouver !");
        });
      });
      return;
    }
    dire([["Bzzz",z.txt]],function(){aller("boutique",function(){msg("Bzzz","Retour à la boutique de Trévor.");});});
  }
  function morceau(z){
    if(S.pieces.indexOf(z.piece)>=0){dire([["Bzzz",z.deja]]);return;}
    S.pieces.push(z.piece);sauver();maj();pop(z.piece);
    var suite5=autres().length===5&&S.pieces.indexOf("5")<0;
    dire([["Bzzz",z.txt,"morceau"]].concat(suite5?[["Bzzz","Il ne m’en manque qu’un seul… Gérard a dit qu’il avait gardé le dernier. Allons le voir !"]]:[]),function(){if(suite5)pulser(btnGer);});
  }
  btnGer.addEventListener("click",function(){
    if(occupe)return;
    if(S.ticket){dire([["Gérard","Bon voyage à Legami City ! Et méfie-toi des grands oiseaux noirs…"]]);return;}
    var n=autres().length;
    if(!S.quaiVu||n<5){
      var r=5-n;
      dire([["Gérard","Roucoule… Il te reste "+r+" morceau"+(r>1?"x":"")+" à trouver sur le quai. Quand tu les auras tous, reviens me voir : j’ai gardé le dernier."]]);return;
    }
    S.pieces.push("5");sauver();maj();pop("5");
    dire(DON,function(){S.ticket=true;sauver();maj();});
  });

  function examiner(z){
    if(occupe)return;
    if(z.acces){passage(z);return;}
    if(z.piece){morceau(z);return;}
    if(!z.indice){dire([["Bzzz",z.txt]]);return;}
    var neuf=S.trouves.indexOf(z.id)<0;
    if(neuf){S.trouves.push(z.id);sauver();maj();}
    var dernier=neuf&&S.trouves.length===IDS.length;
    dire([["Bzzz",z.txt,neuf?"indice":null]].concat(dernier?FIN:[]),dernier?function(){S.fin=true;sauver();maj();pulser(btns["quai-sieges"]);}:null);
  }
  btnTrev.addEventListener("click",function(){
    if(occupe)return;
    var n=S.trouves.length,l;
    if(S.ticket)l=[["Trévor","Un billet pour Legami City ? Rapporte-moi mes fruits, Bzzz !"]];
    else if(S.fin)l=[["Trévor","Dépêche-toi, Bzzz, ma boutique ouvre bientôt !"]];
    else if(S.parle===0)l=[["Trévor","Je suis arrivé ce matin : la grille était relevée et tout était vide. Je n’ai rien entendu de la nuit, je te le jure !"],["Bzzz","Merci Trévor. Je regarde de plus près."]];
    else if(n===0)l=[["Trévor","Trouve vite qui a fait ça, Bzzz !"]];
    else l=[["Trévor","Tu as trouvé quelque chose ? Continue, il doit y avoir d’autres indices !"]];
    S.parle++;sauver();dire(l);
  });
  btnInd.addEventListener("click",function(){
    if(occupe)return;
    if(S.scene==="quai"){
      var p=ZONES2.filter(function(x){return x.piece&&x.piece!=="5"&&S.pieces.indexOf(x.piece)<0;})[0];
      if(p){pulser(btns[p.id]);dire([["Bzzz",p.hint]]);return;}
      if(!S.ticket){pulser(btnGer);dire([["Bzzz","Il ne manque que le morceau de Gérard !"]]);return;}
      dire([["Bzzz","Le billet est complet : direction Legami City !"]]);return;
    }
    var z=ZONES.filter(function(x){return x.indice&&S.trouves.indexOf(x.id)<0;})[0];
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
        else if(S.scene==="quai")msg("Bzzz",S.ticket?"Le billet est complet : direction Legami City !":"On reprend l’enquête sur le quai ! Touche ce qui te paraît suspect.");
        else if(S.fin)msg("Bzzz","Direction le quai : touche les sièges bleus, tout à droite !");
        else msg("Bzzz","On reprend l’enquête ! Touche ce qui te paraît suspect dans la boutique.");}
    });
  }
  appliquerScene();maj();
  window.addEventListener("hashchange",function(){if(actif())verifier();});
  if(actif())verifier();
})();
