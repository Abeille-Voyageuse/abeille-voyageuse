/* Case 10 du calendrier de l’Avent : « La piste de Bzzz » (mini jeu de piste dans l’appart).
   3 étapes, une par objet caché. Inès lit l’indice, cherche, puis appuie sur « J’ai trouvé » pour voir le suivant.
   Seule la progression est sauvegardée sur l’appareil.
   Pour tester : ouvre la console et tape devPiste() pour repartir de zéro.
   L’ouverture de la case (date, clic) est gérée par js/jeux/miel-fleche.js, comme pour les autres cases. */
(function(){
  var sec=document.getElementById("piste");if(!sec)return;

  /* ===================== RÉGLAGES : LES INDICES ET LES CACHETTES ===================== */
  var NUMERO_CASE=10,CLE="calendrier-piste-10";
  var ETAPES=[
    { /* Cachette : le débarras */
      genre:"Devinette de Bzzz",
      indice:[
        "Ni salon ni cuisine, ici tout est rangé :",
        "balais, cartons, vieux trésors… et quelque chose de caché.",
        "Pousse la porte et fouille bien : un petit flacon t’attend."
      ],
      objet:"Un gel hydroalcoolique",
      img:"img/piste/gel.webp",l:560,h:946,
      alt:"Dessin d’un petit flacon de gel « Bzz hydroalcoolique », jaune miel, avec une abeille dessus.",
      bravo:"Bien vu ! Le tien était fini, Bzzz a remarqué."
    },
    { /* Cachette : le meuble TV */
      genre:"Énigme",
      indice:[
        "Je porte la télé sur mon dos sans me plaindre.",
        "J’ai des portes ou des tiroirs, mais personne ne vit chez moi.",
        "Qui suis-je ? Ouvre-moi, et regarde bien à l’intérieur."
      ],
      objet:"Des mini Kinder Bueno",
      img:"img/piste/kinder-bzzzno.webp",l:900,h:258,paysage:true,
      alt:"Dessin d’un sachet « Kinder Bzzzno » bleu et jaune, avec une abeille dans un médaillon.",
      bravo:"Du chocolat ! Bzzz approuve."
    },
    { /* Cachette : un placard */
      genre:"Indice direct",
      indice:[
        "Ça donne des ailes, ça tombe bien : Bzzz en a aussi.",
        "Dernière cachette : ouvre les portes d’un placard."
      ],
      objet:"Un Red Bull",
      img:"img/piste/redbzzz.webp",l:560,h:878,
      alt:"Dessin d’une canette « RedBzzz » bleue et argent, avec deux abeilles face à face à la place des taureaux.",
      bravo:"Dernier objet trouvé. Bzzz bat des ailes."
    }
  ];

  /* ===================== OUTILS ===================== */
  var $=function(i){return document.getElementById(i);};
  var liste=$("pi-etapes"),elN=$("pi-n"),elFin=$("pi-final"),elSt=$("pi-statut");
  function el(tag,cl,t){var e=document.createElement(tag);if(cl)e.className=cl;if(t!=null)e.textContent=t;return e;}
  function lire(){try{var n=parseInt(localStorage.getItem(CLE),10);return n>=0&&n<=ETAPES.length?n:0;}catch(e){return 0;}}
  function ecrire(n){try{localStorage.setItem(CLE,String(n));}catch(e){}}
  var fait=lire();

  /* ===================== AFFICHAGE ===================== */
  function dessiner(){
    liste.textContent="";
    ETAPES.forEach(function(e,i){
      var etat=i<fait?"faite":(i===fait?"courante":"verrouillee");
      var li=el("li","pi-etape "+etat);
      var tete=el("div","pi-tete");
      tete.appendChild(el("span","pi-num",etat==="faite"?"✓":String(i+1)));
      var h=el("h3","pi-titre",etat==="faite"?e.objet:(etat==="courante"?e.genre:"Indice à venir"));
      h.id="pi-t"+i;h.tabIndex=-1;
      tete.appendChild(h);
      li.appendChild(tete);

      if(etat==="verrouillee"){
        li.appendChild(el("p","pi-attente","Bzzz garde cet indice au chaud. Trouve d’abord l’objet précédent."));
      }else{
        var ind=el("p","pi-indice");
        e.indice.forEach(function(l,k){if(k)ind.appendChild(document.createElement("br"));ind.appendChild(document.createTextNode(l));});
        if(etat==="courante"){
          li.appendChild(ind);
          var b=el("button","sd-btn pi-trouve","J’ai trouvé !");
          b.type="button";b.setAttribute("data-i",String(i));
          li.appendChild(b);
        }else{
          li.appendChild(el("p","pi-bravo",e.bravo));
          var fg=el("figure","pi-img"+(e.paysage?" pi-img-paysage":""));
          var im=document.createElement("img");
          im.src=e.img;im.alt=e.alt;im.width=e.l;im.height=e.h;im.loading="lazy";im.decoding="async";
          fg.appendChild(im);li.appendChild(fg);
          var d=el("details","pi-revoir"),sm=el("summary",null,"Revoir l’indice");
          d.appendChild(sm);d.appendChild(ind);li.appendChild(d);
        }
      }
      liste.appendChild(li);
    });
    elN.textContent=fait;
    elFin.hidden=fait<ETAPES.length;
  }

  liste.addEventListener("click",function(ev){
    var b=ev.target.closest&&ev.target.closest("button.pi-trouve");if(!b)return;
    if(+b.getAttribute("data-i")!==fait)return;
    fait++;ecrire(fait);dessiner();
    var fini=fait>=ETAPES.length;
    elSt.textContent=fini?"Les trois objets sont trouvés !":"Objet trouvé. L’indice suivant est affiché.";
    var cible=fini?$("pi-final-titre"):$("pi-t"+fait);
    if(cible){cible.focus({preventScroll:true});cible.scrollIntoView({block:"center",behavior:window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}
  });

  window.devPiste=function(){try{localStorage.removeItem(CLE);}catch(e){}location.reload();};

  /* ===================== OUVERTURE : la page n’existe qu’à partir du 10 décembre ===================== */
  var pret=false;
  function actif(){return location.hash==="#piste";}
  function verifier(){
    if(!window.caseOuverte)return;
    window.caseOuverte(NUMERO_CASE).then(function(o){
      if(!o){if(actif())location.hash="#a-venir";return;}
      if(!pret&&actif()){pret=true;dessiner();}
    });
  }
  window.addEventListener("hashchange",function(){if(actif())verifier();});
  if(actif())verifier();
})();
