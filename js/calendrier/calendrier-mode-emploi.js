/* Case 8 du calendrier de l’Avent : « Mode d’emploi », diaporama (10 diapositives).
   Le contenu est dans index.html (section #mode-emploi) : pour compléter la diapositive 9 (« Ce que je comprends »),
   ajoute un <li> daté dans <ol id="me-entrees">. Ce script ne gère que la navigation, le bandeau et le pied de chaque diapositive.
   L’ouverture de la case (date, clic) est gérée par js/jeux/miel-fleche.js, comme pour les autres cases. */
(function(){
  var sec=document.getElementById("mode-emploi");if(!sec)return;
  var deck=document.getElementById("me-deck"),prec=document.getElementById("me-prec"),suiv=document.getElementById("me-suiv"),
      pos=document.getElementById("me-pos"),pts=document.getElementById("me-points"),
      liste=document.getElementById("me-entrees"),vide=document.getElementById("me-vide");
  if(!deck||!prec||!suiv)return;
  var slides=[].slice.call(deck.querySelectorAll(".me-slide")),N=slides.length,k=0,points=[];

  /* bandeau + pied de chaque diapositive, comme dans la charte graphique */
  slides.forEach(function(s,i){
    var h=document.createElement("div");h.className="me-bandeau";h.setAttribute("aria-hidden","true");
    h.innerHTML="<span>Mode d’emploi de mes crises</span><span>2026</span>";
    s.insertBefore(h,s.firstChild);
    var f=document.createElement("div");f.className="me-pied";f.setAttribute("aria-hidden","true");
    f.innerHTML="<span>Éditions Miel</span><img src=\"ABEILLE_TRANSPARENTE.png\" alt=\"\" width=\"44\" height=\"34\"><span>"+(i+1)+"</span>";
    s.appendChild(f);
    s.setAttribute("role","group");
    s.setAttribute("aria-roledescription","diapositive");
    s.setAttribute("aria-label",(i+1)+" sur "+N+" : "+(s.getAttribute("data-nom")||""));
    var b=document.createElement("button");b.type="button";b.className="me-point";
    b.setAttribute("aria-label","Aller à la diapositive "+(i+1)+" : "+(s.getAttribute("data-nom")||""));
    b.addEventListener("click",function(){aller(i);});
    pts.appendChild(b);points.push(b);
  });
  pts.removeAttribute("aria-hidden");

  /* la diapositive 9 grandit : s’il n’y a pas encore d’entrée, un message le dit */
  if(liste&&vide)vide.hidden=liste.children.length>0;

  function aller(i){
    if(i<0||i>=N)return;
    k=i;
    slides.forEach(function(s,j){
      var on=j===k;
      s.classList.toggle("on",on);
      if(on)s.removeAttribute("inert");else s.setAttribute("inert","");
      s.setAttribute("aria-hidden",on?"false":"true");
    });
    points.forEach(function(b,j){if(j===k)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current");});
    pos.textContent=(k+1)+" / "+N;
    prec.disabled=k===0;suiv.disabled=k===N-1;
  }
  prec.addEventListener("click",function(){aller(k-1);});
  suiv.addEventListener("click",function(){aller(k+1);});

  function actif(){return location.hash==="#mode-emploi";}
  document.addEventListener("keydown",function(e){
    if(!actif()||e.altKey||e.ctrlKey||e.metaKey)return;
    var t=e.target&&e.target.tagName;if(t==="INPUT"||t==="TEXTAREA"||t==="SELECT")return;
    if(e.key==="ArrowRight"||e.key==="PageDown"){aller(k+1);e.preventDefault();}
    else if(e.key==="ArrowLeft"||e.key==="PageUp"){aller(k-1);e.preventDefault();}
    else if(e.key==="Home"){aller(0);e.preventDefault();}
    else if(e.key==="End"){aller(N-1);e.preventDefault();}
  });

  /* glisser du doigt : on ne change de diapositive que pour un geste franchement horizontal */
  var x0=null,y0=null;
  deck.addEventListener("touchstart",function(e){var t=e.changedTouches[0];x0=t.clientX;y0=t.clientY;},{passive:true});
  deck.addEventListener("touchend",function(e){
    if(x0===null)return;
    var t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;
    if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.8)aller(k+(dx<0?1:-1));
  },{passive:true});

  /* la page n’existe qu’une fois la case 8 ouverte (8 décembre, minuit) : sinon retour au calendrier */
  function verifier(){
    if(!window.caseOuverte)return;
    window.caseOuverte(8).then(function(o){if(!o&&actif())location.hash="#a-venir";});
  }
  window.addEventListener("hashchange",function(){if(actif())verifier();});
  aller(0);
  if(actif())verifier();
})();
