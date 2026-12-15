/* Case 16 du calendrier de l’Avent : diaporama « Ce que je te dois » (5 diapositives, sans animation).
   La page n’existe qu’à partir du 16 décembre ; l’ouverture (date, clic) est gérée par js/jeux/miel-fleche.js, comme pour les autres cases.
   Les textes se modifient directement dans index.html (section #diaporama). */
(function(){
  var sec=document.getElementById("diaporama");
  if(!sec)return;
  function actif(){return location.hash==="#diaporama";}
  function verifier(){
    if(!window.caseOuverte)return;
    window.caseOuverte(16).then(function(o){if(!o&&actif())location.hash="#a-venir";});
  }
  window.addEventListener("hashchange",function(){if(actif()){verifier();aller(0,false);}});
  if(actif())verifier();

  var slides=sec.querySelectorAll(".dp-slide"),
      prec=sec.querySelector(".dp-prec"),suiv=sec.querySelector(".dp-suiv"),
      num=sec.querySelector(".dp-n"),i=0;
  function aller(k,focus){
    i=Math.max(0,Math.min(slides.length-1,k));
    Array.prototype.forEach.call(slides,function(s,j){s.hidden=j!==i;});
    num.textContent=i+1;
    prec.disabled=i===0;
    suiv.disabled=i===slides.length-1;
    if(focus!==false)slides[i].focus({preventScroll:true});
  }
  prec.addEventListener("click",function(){aller(i-1);});
  suiv.addEventListener("click",function(){aller(i+1);});
  document.addEventListener("keydown",function(e){
    if(!actif()||e.altKey||e.ctrlKey||e.metaKey)return;
    var t=e.target&&e.target.tagName;
    if(t==="INPUT"||t==="TEXTAREA"||t==="SELECT")return;
    if(e.key==="ArrowRight"){aller(i+1);}
    else if(e.key==="ArrowLeft"){aller(i-1);}
  });
  /* glissement du doigt sur mobile */
  var x0=null,y0=null;
  sec.addEventListener("touchstart",function(e){var t=e.changedTouches[0];x0=t.clientX;y0=t.clientY;},{passive:true});
  sec.addEventListener("touchend",function(e){
    if(x0===null)return;
    var t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;
    x0=y0=null;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)aller(dx<0?i+1:i-1);
  },{passive:true});
})();
