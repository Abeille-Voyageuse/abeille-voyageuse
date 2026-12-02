/* Progression de lecture : l’abeille avance sur la barre pendant qu’on défile dans une page de la pièce */
(function(){
  var bar=document.getElementById("progression"),bee=bar&&bar.querySelector(".pg-bee"),src=document.querySelector("#transition .bee"),tick=false;
  if(!bar)return;
  if(bee&&src)bee.src=src.src;
  function maj(){
    tick=false;
    var acte=document.querySelector("section.acte.on");
    bar.classList.toggle("on",!!acte);
    if(!acte)return;
    var max=document.documentElement.scrollHeight-window.innerHeight;
    var p=max>4?Math.min(1,Math.max(0,(window.pageYOffset||0)/max)):1;   /* page sans défilement : lue en entier */
    bar.style.setProperty("--p",p.toFixed(4));
    bar.setAttribute("aria-valuenow",Math.round(p*100));
  }
  function plan(){if(!tick){tick=true;requestAnimationFrame(maj);}}
  window.addEventListener("scroll",plan,{passive:true});
  window.addEventListener("resize",plan);
  window.addEventListener("hashchange",function(){maj();plan();});
  maj();
})();
