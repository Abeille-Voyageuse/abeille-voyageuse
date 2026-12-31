/* Progression de lecture : l’abeille avance sur la barre pendant qu’on défile dans un acte de la pièce ou une histoire */
(function(){
  var bar=document.getElementById("progression"),bee=bar&&bar.querySelector(".pg-bee"),src=document.querySelector("#transition .bee"),tick=false;
  if(!bar)return;
  if(bee&&src)bee.src=src.src;
  function maj(){
    tick=false;
    var acte=document.querySelector('section.acte.on,section.on[id^="livre-audio"],section.on[id^="histoire-"]');
    bar.classList.toggle("on",!!acte);
    if(!acte)return;
    /* livres audio : le texte défile dans son cadre, c’est lui qu’on suit */
    var boite=acte.querySelector(".la-recit"),dedans=boite&&boite.scrollHeight-boite.clientHeight>4;
    var max=dedans?boite.scrollHeight-boite.clientHeight:document.documentElement.scrollHeight-window.innerHeight;
    var p=max>4?Math.min(1,Math.max(0,(dedans?boite.scrollTop:window.pageYOffset||0)/max)):1;   /* page sans défilement : lue en entier */
    bar.style.setProperty("--p",p.toFixed(4));
    bar.setAttribute("aria-valuenow",Math.round(p*100));
  }
  function plan(){if(!tick){tick=true;requestAnimationFrame(maj);}}
  document.addEventListener("scroll",plan,{capture:true,passive:true});
  document.addEventListener("click",plan);   /* changement de chapitre */
  window.addEventListener("resize",plan);
  window.addEventListener("hashchange",function(){maj();plan();});
  maj();
})();
