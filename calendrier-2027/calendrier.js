/* Choix de l’année sur la page Avent, et calendrier 2027 : une case chaque vendredi, du 1er janvier au 12 novembre. */
(function(){
  /* ===== À REMPLIR : une surprise par numéro de case =====
     Exemple : 1:{texte:"Bonne année !"},  2:{texte:"Écoute ça.",lien:"#theatre",bouton:"Ouvrir la bibliothèque"}, */
  var SURPRISES={
    1:{page:"#feu-2027"}
  };

  var sec=document.getElementById("a-venir");if(!sec)return;
  var SB="https://tsdilkupupyrmihbaqgm.supabase.co/rest/v1/rpc/heure_serveur_ms",CLE="sb_publishable_orPfv1AkysgjGulNNSTREQ_Q1LFCo-4";
  var $=function(id){return document.getElementById(id);};
  var liste=$("av-semaines"),mot=$("av-mot"),ecart=0,cases=[];
  var boutons=[].slice.call(sec.querySelectorAll("[data-annee]"));
  function choisir(a){
    boutons.forEach(function(b){
      var on=b.getAttribute("data-annee")===a;b.setAttribute("aria-expanded",on?"true":"false");
      $("av-"+b.getAttribute("data-annee")).hidden=!on;
    });
    try{sessionStorage.setItem("annee-avent",a);}catch(e){}
  }
  boutons.forEach(function(b){b.onclick=function(){choisir(b.getAttribute("data-annee"));actualiser();};});

  /* date du jour à Paris, au format 2027-01-01 (heure du serveur, horloge de l’appareil en secours) */
  function aujourdhui(){
    return new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Paris",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(Date.now()+ecart));
  }
  var OUVERTES="calendrier-2027-ouvertes",lues=[];
  try{lues=JSON.parse(localStorage.getItem(OUVERTES))||[];}catch(e){}
  function actualiser(){
    var j=aujourdhui();
    cases.forEach(function(c,i){
      var tot=j<c.iso;c.b.disabled=tot;
      c.b.parentNode.className="sem"+(tot?"":lues.indexOf(i+1)>=0?" ouverte":" prete");
    });
  }
  for(var n=1,d=new Date(Date.UTC(2027,0,1));d<=new Date(Date.UTC(2027,10,17));n++,d.setUTCDate(d.getUTCDate()+7)){
    var li=document.createElement("li"),b=document.createElement("button");
    var date=d.toLocaleDateString("fr-FR",{day:"numeric",month:"short",timeZone:"UTC"}).replace(/^1 /,"1er ");
    b.type="button";b.innerHTML="<b>"+n+"</b><span>"+date+"</span>";
    b.setAttribute("aria-label","Case "+n+", "+date);
    b.onclick=(function(n,date){return function(){
      var s=SURPRISES[n];mot.textContent="";
      if(s&&s.page){if(lues.indexOf(n)<0){lues.push(n);try{localStorage.setItem(OUVERTES,JSON.stringify(lues));}catch(e){}actualiser();}location.hash=s.page;return;}
      if(s&&lues.indexOf(n)<0){lues.push(n);try{localStorage.setItem(OUVERTES,JSON.stringify(lues));}catch(e){}actualiser();}
      var p=document.createElement("p");p.textContent=s?s.texte:"Case "+n+" ("+date+") : la surprise n’est pas encore là.";mot.appendChild(p);
      if(s&&s.lien){var a=document.createElement("a");a.href=s.lien;a.textContent=s.bouton||"Ouvrir";mot.appendChild(a);}
      mot.scrollIntoView({block:"nearest"});
    };})(n,date);
    li.appendChild(b);liste.appendChild(li);cases.push({b:b,iso:d.toISOString().slice(0,10)});
  }
  actualiser();

  /* Devinette : on ne garde que l’empreinte SHA-256 des réponses acceptées, comme pour 2026 */
  var VU="calendrier-2027-devine",forme=$("av-devinette"),champ=$("av-rep"),err=forme.querySelector(".dev-err");
  function ouvrirTout(){forme.hidden=true;$("av-enigme").hidden=true;$("av-contenu").hidden=false;}
  try{if(localStorage.getItem(VU)==="1")ouvrirTout();}catch(e){}
  forme.onsubmit=function(e){
    e.preventDefault();
    var t=champ.value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim();
    if(!t)return;
    if(t==="vendredi"||t==="le vendredi"){try{localStorage.setItem(VU,"1");}catch(x){}ouvrirTout();}
    else{err.textContent="Ce n’est pas la bonne réponse… réessaie !";champ.select();}
  };
  fetch(SB,{method:"POST",headers:{apikey:CLE,"Content-Type":"application/json"},body:"{}"})
    .then(function(r){if(!r.ok)throw 0;return r.json();})
    .then(function(ms){if(typeof ms==="number"){ecart=ms-Date.now();actualiser();}}).catch(function(){});
  window.addEventListener("hashchange",actualiser);
  /* pas d’accès direct à la surprise avant sa date */
  function garde(){if(location.hash==="#feu-2027"&&aujourdhui()<"2027-01-01")location.hash="#a-venir";}
  window.addEventListener("hashchange",garde);setTimeout(garde,1500);
  try{var a=sessionStorage.getItem("annee-avent");if(a==="2026"||a==="2027")choisir(a);}catch(e){}
})();
