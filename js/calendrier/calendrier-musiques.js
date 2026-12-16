/* Case 17 du calendrier de l’Avent : « Nos musiques ».
   1) Inès écrit son pronostic (une seule tentative, enregistrée dans son navigateur).
   2) Les musiques s’affichent une par une (lecteurs Apple Music), avec ✓ / ✗ et un score.
   La page n’existe qu’à partir du 17 décembre ; l’ouverture (date, clic) est gérée par js/jeux/miel-fleche.js, comme pour les autres cases.
   Pour ajouter les artistes : remplis « artistes » ci-dessous. « alias » sert à accepter d’autres écritures. */
(function(){
  var sec=document.getElementById("musiques");
  if(!sec)return;

  var MUSIQUES=[
    {titre:"City of Stars",artistes:["Ryan Gosling","Emma Stone"],alias:["La La Land"],texte:"Notre premier date, et aussi nous.",src:"https://embed.music.apple.com/fr/album/city-of-stars/1440863506?i=1440864172"},
    {titre:"The Chase",artistes:["Emmit Fenn"],alias:[],texte:"Elle va dans tous les sens, et on adore.",src:"https://embed.music.apple.com/fr/album/the-chase/1676943991?i=1676943994"},
    {titre:"Chicken Tendies",artistes:["Clinton Kane"],alias:[],texte:"Pour manger des tenders de poulet.",src:"https://embed.music.apple.com/fr/album/chicken-tendies/1552789478?i=1552789480"},
    {titre:"Je veux y croire",artistes:[],alias:["Raiponce"],texte:"Ton Disney préféré, devenu aussi le mien.",src:"https://embed.music.apple.com/fr/album/je-veux-y-croire-de-raiponce-bande-originale/1561427734?i=1561427848"},
    {titre:"I Want You",artistes:["Jersey"],alias:[],texte:"Pour un concert de ouf qu’on a vécu ensemble.",src:"https://embed.music.apple.com/fr/album/i-want-you/1713386927?i=1713386931"},
    {titre:"Maria",artistes:["Dua Lipa"],alias:[],texte:"Pour notre premier gros concert.",src:"https://embed.music.apple.com/fr/album/maria-extended/1753352305?i=1753353345"}
  ];
  var CLE="calendrier-musiques-pronostic";

  /* DEBUT-CORRESPONDANCE */
  function norm(t){
    return String(t).toLowerCase().replace(/œ/g,"oe").replace(/æ/g,"ae").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
  }
  function lev(a,b){
    var p=[],c,i,j;
    for(j=0;j<=b.length;j++)p[j]=j;
    for(i=1;i<=a.length;i++){
      c=[i];
      for(j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a.charAt(i-1)===b.charAt(j-1)?0:1));
      p=c;
    }
    return p[b.length];
  }
  function tol(n){return n<=5?0:n<=9?1:2;}
  function trouve(mots,terme){
    var t=norm(terme);
    if(!t)return false;
    var m=t.split(" ").length,tl=tol(t.length);
    for(var i=0;i+m<=mots.length;i++){
      var f=mots.slice(i,i+m).join(" ");
      if(f===t)return true;
      if(tl>0&&Math.abs(f.length-t.length)<=tl&&lev(f,t)<=tl)return true;
    }
    return false;
  }
  function termes(m){
    var a=[m.titre].concat(m.artistes||[],m.alias||[]),s=norm(m.titre);
    if(s.indexOf("the ")===0)a.push(s.slice(4));
    return a;
  }
  function evaluer(texte){
    var mots=norm(texte).split(" ");
    return MUSIQUES.map(function(m){return termes(m).some(function(t){return trouve(mots,t);});});
  }
  /* FIN-CORRESPONDANCE */

  function actif(){return location.hash==="#musiques";}
  function verifier(){
    if(!window.caseOuverte)return;
    window.caseOuverte(17).then(function(o){if(!o&&actif())location.hash="#a-venir";});
  }

  var form=sec.querySelector(".mu-pari"),zone=sec.querySelector("#mu-texte"),btn=sec.querySelector(".mu-valider"),err=sec.querySelector(".mu-err"),
      show=sec.querySelector(".mu-show"),slide=sec.querySelector(".mu-slide"),
      prec=sec.querySelector(".mu-prec"),suiv=sec.querySelector(".mu-suiv"),compte=sec.querySelector(".mu-compte"),
      i=0,resultats=[],pari=null;
  try{var v=JSON.parse(localStorage.getItem(CLE));if(v&&typeof v.texte==="string"&&v.texte)pari=v.texte;}catch(e){}

  function vider(){slide.innerHTML="";}
  function aller(k,focus){
    var total=MUSIQUES.length+1; /* les musiques, puis le score */
    i=Math.max(0,Math.min(total-1,k));
    vider();
    if(i===MUSIQUES.length){
      var n=resultats.filter(Boolean).length,s=n>1?"s":"";
      var h2=document.createElement("h3");h2.className="mu-titre";h2.textContent="Ton score";
      var sc=document.createElement("p");sc.className="mu-score";sc.textContent=n+" / "+MUSIQUES.length;
      var ph=document.createElement("p");ph.textContent=n+" musique"+s+" trouvée"+s+" sur "+MUSIQUES.length+".";
      var ul=document.createElement("ul");ul.className="mu-recap";
      MUSIQUES.forEach(function(mm,j){
        var li=document.createElement("li");li.className=resultats[j]?"ok":"ko";
        li.textContent=(resultats[j]?"✓ ":"✗ ")+mm.titre;
        ul.appendChild(li);
      });
      slide.appendChild(h2);slide.appendChild(sc);slide.appendChild(ph);slide.appendChild(ul);
      compte.textContent=(i+1)+" / "+total;
      prec.disabled=false;suiv.disabled=true;
      if(focus!==false)slide.focus({preventScroll:true});
      return;
    }
    var m=MUSIQUES[i],ok=resultats[i];
    var h=document.createElement("h3");h.className="mu-titre";h.textContent=m.titre;
    var vd=document.createElement("p");vd.className="mu-verdict "+(ok?"ok":"ko");
    vd.textContent=ok?"✓ Tu l’avais trouvée.":"✗ Tu ne l’avais pas trouvée.";
    var tx=document.createElement("p");tx.textContent=m.texte;
    var f=document.createElement("iframe");
    f.className="mu-lecteur";f.title="Lecteur Apple Music : "+m.titre;f.src=m.src;f.height="175";
    f.setAttribute("allow","autoplay *; encrypted-media *; fullscreen *; clipboard-write");
    f.setAttribute("sandbox","allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation");
    slide.appendChild(h);slide.appendChild(vd);slide.appendChild(tx);slide.appendChild(f);
    compte.textContent=(i+1)+" / "+total;
    prec.disabled=i===0;
    suiv.disabled=false;
    if(focus!==false)slide.focus({preventScroll:true});
  }
  function demarrer(){
    if(pari===null){form.hidden=false;show.hidden=true;vider();return;}
    resultats=evaluer(pari);
    form.hidden=true;show.hidden=false;
    aller(0,false);
  }

  btn.addEventListener("click",function(){
    var t=zone.value.trim();
    if(t.length<2){err.textContent="Écris au moins une musique avant de valider.";zone.focus();return;}
    err.textContent="";
    pari=t;
    try{localStorage.setItem(CLE,JSON.stringify({texte:t}));}catch(e){}
    demarrer();
    window.scrollTo(0,0);
  });
  prec.addEventListener("click",function(){aller(i-1);});
  suiv.addEventListener("click",function(){aller(i+1);});

  window.addEventListener("hashchange",function(){
    if(actif()){verifier();demarrer();}
    else vider(); /* on quitte la page : le lecteur est supprimé, la musique s’arrête */
  });
  if(actif()){verifier();demarrer();}

  document.addEventListener("keydown",function(e){
    if(!actif()||show.hidden||e.altKey||e.ctrlKey||e.metaKey)return;
    var t=e.target&&e.target.tagName;
    if(t==="INPUT"||t==="TEXTAREA"||t==="SELECT")return;
    if(e.key==="ArrowRight")aller(i+1);
    else if(e.key==="ArrowLeft")aller(i-1);
  });
  var x0=null,y0=null;
  show.addEventListener("touchstart",function(e){var t=e.changedTouches[0];x0=t.clientX;y0=t.clientY;},{passive:true});
  show.addEventListener("touchend",function(e){
    if(x0===null)return;
    var t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;
    x0=y0=null;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)aller(dx<0?i+1:i-1);
  },{passive:true});
})();
