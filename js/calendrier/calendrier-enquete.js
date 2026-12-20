/* Case 21 du calendrier de l’Avent : « Le primeur dévalisé » (jeu Point & Click), scène 1 : le cambriolage.
   Décor : img/enquete/decor-boutique.jpg ; personnage : img/enquete/trevor.png.
   Les zones à toucher sont placées en pourcentages du décor (left, top, w, h), donc le jeu s’adapte à tous les écrans.
   Trois indices à trouver (empreinte, plume, pomme) ; la progression est gardée sur l’appareil (localStorage, clé ci-dessous).
   Pour ajouter une zone : ajouter une entrée dans ZONES (indice:true pour une preuve). L’ouverture de la case (date, clic) est gérée par js/jeux/miel-fleche.js. */
(function(){
  var sec=document.getElementById("enquete");if(!sec)return;
  var CLE="enquete-21-v1",NUM=21;
  var q=function(s){return sec.querySelector(s);};
  var scene=q(".en-scene"),inv=q(".en-inv"),dia=q(".en-dialogue"),qui=q(".en-qui"),txt=q(".en-texte"),
      suite=q(".en-suite"),fin=q(".en-fin"),btnInd=q(".en-indice"),btnTrev=q(".en-trevor");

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
  var INTRO=[
    ["Narrateur","Un matin, à la station de métro Villiers. Le primeur de Trévor est vide : tous ses fruits ont disparu pendant la nuit."],
    ["Trévor","Bzzz ! Regarde ma boutique… Plus de framboises, plus de pommes, plus de pastèques ! Je dois rouvrir dans une heure !"],
    ["Bzzz","Pas de panique, Trévor, je prends l’enquête en main ! Inès, tu m’aides ? Touche ce qui te paraît suspect dans la boutique."]];
  var FIN=[
    ["Bzzz","Une plume noire, des traces de pattes, une pomme entaillée… Le voleur est un oiseau, j’en suis sûre !"],
    ["Trévor","Un oiseau ? Il y en a plein à Villiers… Mais Gérard le pigeon traîne sur le quai toute la journée. Il a peut-être vu quelque chose !"],
    ["Bzzz","Alors direction le quai ! Merci pour ton aide, Inès."]];

  /* ----- progression sauvegardée ----- */
  var IDS=ZONES.filter(function(z){return z.indice;}).map(function(z){return z.id;});
  var S={intro:false,trouves:[],parle:0,fin:false};
  try{var j=JSON.parse(localStorage.getItem(CLE)||"null");
    if(j&&typeof j==="object"){S.intro=!!j.intro;S.fin=!!j.fin;S.parle=+j.parle||0;
      S.trouves=(Array.isArray(j.trouves)?j.trouves:[]).filter(function(i){return IDS.indexOf(i)>=0;});}}catch(e){}
  function sauver(){try{localStorage.setItem(CLE,JSON.stringify(S));}catch(e){}}

  /* ----- zones à toucher ----- */
  var btns={};
  ZONES.forEach(function(z){
    var b=document.createElement("button");b.type="button";b.className="en-hs";b.setAttribute("aria-label",z.nom);
    b.style.cssText="left:"+z.l+"%;top:"+z.t+"%;width:"+z.w+"%;height:"+z.h+"%";
    if(z.svg)b.innerHTML=z.svg;
    b.addEventListener("click",function(){examiner(z);});
    scene.appendChild(b);btns[z.id]=b;
  });

  /* ----- dialogues ----- */
  var file=[],apres=null,occupe=false;
  function msg(a,t){qui.textContent=a;dia.setAttribute("data-qui",a);txt.textContent=t;}
  function dire(lignes,cb){file=lignes.slice();apres=cb||null;occupe=true;scene.classList.add("bloque");suivant();}
  function suivant(){
    if(!file.length){occupe=false;scene.classList.remove("bloque");suite.hidden=true;var f=apres;apres=null;if(f)f();return;}
    var l=file.shift();msg(l[0],l[1]);suite.hidden=false;suite.textContent=file.length?"Suite":"OK";
  }
  suite.addEventListener("click",suivant);

  function maj(){
    IDS.forEach(function(i){btns[i].classList.toggle("trouve",S.trouves.indexOf(i)>=0);});
    inv.setAttribute("aria-label","Preuves trouvées : "+S.trouves.length+" sur "+IDS.length);
    inv.innerHTML="";
    ZONES.filter(function(z){return z.indice;}).forEach(function(z){
      var s=document.createElement("span"),ok=S.trouves.indexOf(z.id)>=0;
      s.className="en-slot"+(ok?" ok":"");s.textContent=ok?z.nom:"?";inv.appendChild(s);
    });
    fin.hidden=!S.fin;
  }

  function examiner(z){
    if(occupe)return;
    if(!z.indice){dire([["Bzzz",z.txt]]);return;}
    var neuf=S.trouves.indexOf(z.id)<0;
    if(neuf){S.trouves.push(z.id);sauver();maj();}
    var dernier=neuf&&S.trouves.length===IDS.length;
    dire([["Bzzz",z.txt]].concat(dernier?FIN:[]),dernier?function(){S.fin=true;sauver();maj();}:null);
  }
  btnTrev.addEventListener("click",function(){
    if(occupe)return;
    var n=S.trouves.length,l;
    if(S.fin)l=[["Trévor","Dépêche-toi, Bzzz, ma boutique ouvre bientôt !"]];
    else if(S.parle===0)l=[["Trévor","Je suis arrivé ce matin : la grille était relevée et tout était vide. Je n’ai rien entendu de la nuit, je te le jure !"],["Bzzz","Merci Trévor. Je regarde de plus près."]];
    else if(n===0)l=[["Trévor","Trouve vite qui a fait ça, Bzzz !"]];
    else l=[["Trévor","Tu as trouvé quelque chose ? Continue, il doit y avoir d’autres indices !"]];
    S.parle++;sauver();dire(l);
  });
  btnInd.addEventListener("click",function(){
    if(occupe)return;
    var z=ZONES.filter(function(x){return x.indice&&S.trouves.indexOf(x.id)<0;})[0];
    if(!z){dire([["Bzzz","On a tout trouvé ici : direction le quai !"]]);return;}
    var b=btns[z.id];b.classList.add("indice");setTimeout(function(){b.classList.remove("indice");},3200);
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
        if(!S.intro)dire(INTRO,function(){S.intro=true;sauver();});
        else if(S.fin)msg("Bzzz","Direction le quai !");
        else msg("Bzzz","On reprend l’enquête ! Touche ce qui te paraît suspect dans la boutique.");}
    });
  }
  maj();
  window.addEventListener("hashchange",function(){if(actif())verifier();});
  if(actif())verifier();
})();
