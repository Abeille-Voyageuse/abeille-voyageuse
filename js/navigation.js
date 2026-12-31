(function(){
  var ids=["accueil","parc","rotonde","carnet","theatre","acte-1","acte-2", "acte-3", "acte-4", "acte-5", "acte-6", "acte-7", "acte-8", "acte-9", "acte-10", "jeux", "histoire-ruche", "histoire-noel", "histoire-trefle", "histoire-bruno", "histoire-anatomy", "feu-2027", "snake", "dames", "sudoku", "juste-miel", "miel-fleche", "memory", "bzzz-en-vol", "abeille-2048", "pots-de-miel", "petales", "sapin", "tableau", "livre-audio", "livre-audio-11", "livre-audio-14", "livre-audio-19", "marche", "yahtzee", "mode-emploi", "gratter", "piste", "patinage", "souvenirs", "histoire", "diaporama", "musiques", "rami", "affiche", "enquete", "rame", "terrasse", "archives", "a-venir"];
  var premier=true;
  var mBtn=document.getElementById("menu-btn"),mListe=document.getElementById("menu-liste"),mLabel=document.getElementById("menu-label");
  function mFermer(){if(!mBtn)return;mListe.hidden=true;mBtn.setAttribute("aria-expanded","false");}
  if(mBtn){
    mBtn.addEventListener("click",function(){
      var ouvert=mBtn.getAttribute("aria-expanded")==="true";
      mListe.hidden=ouvert;
      mBtn.setAttribute("aria-expanded",ouvert?"false":"true");
    });
    mListe.addEventListener("click",function(e){if(e.target.closest("a"))mFermer();});
    document.addEventListener("click",function(e){if(!e.target.closest(".menu-mobile"))mFermer();});
    document.addEventListener("keydown",function(e){if(e.key==="Escape"&&mBtn.getAttribute("aria-expanded")==="true"){mFermer();mBtn.focus();}});
  }
  var actes=ids.filter(function(i){return i.indexOf("acte-")===0;});
  function fleches(h){
    document.querySelectorAll(".acte-nav").forEach(function(n){n.remove();});
    var k=actes.indexOf(h);
    if(k<0)return;
    var nav=document.createElement("div");
    nav.className="acte-nav";
    nav.setAttribute("role","navigation");
    nav.setAttribute("aria-label","Navigation entre les actes");
    nav.innerHTML=
      (k>0 ? '<a href="#'+actes[k-1]+'">← Acte précédent</a>' : '<span></span>')+
      (k<actes.length-1 ? '<a href="#'+actes[k+1]+'">Acte suivant →</a>' : '<span></span>');
    document.getElementById(h).appendChild(nav);
  }
  /* Transition : la fleur efface l’ancienne page, l’abeille la poursuit */
  var reduit=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var tr=document.getElementById("transition"),trOld=tr.querySelector(".old"),trFleur=tr.querySelector(".fleur"),trAbeille=tr.querySelector(".bee"),raf=0;
  function fin(){cancelAnimationFrame(raf);tr.classList.remove("go");trOld.innerHTML="";}
  function preparer(){
    if(reduit)return false;
    fin();
    var y=window.pageYOffset||0;
    var wrap=document.createElement("div");
    wrap.className="old-page";
    ["header","main","footer"].forEach(function(n){var el=document.querySelector(n);if(el)wrap.appendChild(el.cloneNode(true));});
    var cb=wrap.querySelector("#bee"),vrai=document.getElementById("bee"),svg=document.querySelector(".flight");
    if(cb){
      cb.querySelectorAll("animateMotion").forEach(function(a){a.remove();});
      var r=vrai.getBoundingClientRect(),s=svg.getBoundingClientRect();
      if(s.width>0)cb.setAttribute("transform","translate("+((r.left+r.width/2-s.left)/s.width*800)+" "+((r.top+r.height/2-s.top)/s.height*300)+")");
    }
    var j0=document.getElementById("snake-cv"),j1=wrap.querySelector("#snake-cv");
    if(j0&&j1&&j0.width){j1.width=j0.width;j1.height=j0.height;j1.getContext("2d").drawImage(j0,0,0);}
    wrap.querySelectorAll("[id]").forEach(function(n){n.removeAttribute("id");});
    wrap.style.transform="translateY("+(-y)+"px)";
    var f0=document.getElementById("fond");
    var fc=f0.cloneNode(true),cs0=f0.querySelectorAll("canvas"),cs1=fc.querySelectorAll("canvas");
    fc.removeAttribute("id");fc.className="old-fond";
    for(var ci=0;ci<cs0.length;ci++){cs1[ci].removeAttribute("id");cs1[ci].width=cs0[ci].width;cs1[ci].height=cs0[ci].height;cs1[ci].getContext("2d").drawImage(cs0[ci],0,0);}
    trOld.appendChild(fc);
    trOld.appendChild(wrap);
    trOld.style.clipPath="inset(0)";
    trFleur.style.transform=trAbeille.style.transform="translate3d(-999px,-999px,0)";
    tr.classList.add("go");
    return true;
  }
  function lancer(){
    var W=window.innerWidth,H=window.innerHeight;
    var horiz=W>640;                       /* ordinateur : gauche → droite ; mobile : haut → bas */
    var L=horiz?W:H,cross=horiz?H:W;
    var S=Math.max(120,Math.min(Math.min(W,H)*.36,260));   /* taille de la fleur */
    var bw=S*.72,bh=bw*274/360,gap=S*.85;
    trFleur.style.width=trFleur.style.height=S+"px";
    trAbeille.style.width=bw+"px";
    var f0=-S/2,f1=L+gap+bw,D=f1-f0,T=1600,t0=null;
    function frame(now){
      if(t0===null)t0=now;
      var sec=(now-t0)/1000,p=Math.min(1,(now-t0)/T);
      var f=f0+D*(.5-.5*Math.cos(Math.PI*p));
      var edge=Math.max(0,Math.min(L,f));
      trOld.style.clipPath=horiz?"inset(0 0 0 "+edge+"px)":"inset("+edge+"px 0 0 0)";
      var fx=horiz?f:cross/2,fy=horiz?cross/2:f;
      trFleur.style.transform="translate3d("+(fx-S/2)+"px,"+(fy-S/2)+"px,0) rotate("+(f/S*110)+"deg)";
      var g=gap*(1+.1*Math.sin(sec*8)),sway=Math.sin(sec*6.5)*S*.14,tilt=Math.cos(sec*6.5)*9;
      var bp=f-g,bx=horiz?bp:cross/2+sway,by=horiz?cross/2+sway:bp;
      trAbeille.style.transform="translate3d("+(bx-bw/2)+"px,"+(by-bh/2)+"px,0) rotate("+(horiz?tilt:-90+tilt)+"deg)"+(horiz?" scaleX(-1)":"");
      if(p<1)raf=requestAnimationFrame(frame);else fin();
    }
    raf=requestAnimationFrame(frame);
  }
  /* Yahtzee et Rami sont accessibles depuis l’Avent ET depuis l’onglet Jeux : on retient d’où on vient
     (pour le lien de retour et l’onglet mis en évidence). */
  var origine="avent",prec="";
  try{origine=sessionStorage.getItem("origine-jeu-avent")||"avent";}catch(e){}
  window.origineJeu=function(){return origine==="jeux";};   /* utilisé par Yahtzee et Rami : pas de surprise quand on vient de l’onglet Jeux */
  /* Les histoires s’ouvrent depuis l’Avent ET depuis la Bibliothèque : même principe de retour */
  var HISTOIRES=["livre-audio","livre-audio-11","livre-audio-19","histoire"],biblio=false;
  try{biblio=sessionStorage.getItem("origine-histoire")==="biblio";}catch(e){}
  function majHistoire(h){
    if(HISTOIRES.indexOf(h)<0)return;
    if(prec&&prec!==h){
      biblio=prec==="theatre";
      try{sessionStorage.setItem("origine-histoire",biblio?"biblio":"avent");}catch(e){}
    }
    [].forEach.call(document.querySelectorAll("#"+h+' a[href="#a-venir"], #'+h+' a[href="#theatre"]'),function(a){
      var long=/calendrier|à la biblio/.test(a.textContent);
      a.setAttribute("href",biblio?"#theatre":"#a-venir");
      a.textContent=long?(biblio?"← Retour à la bibliothèque":"← Retour au calendrier"):(biblio?"← Bibliothèque":"← Avent");
    });
  }
  function majOrigine(h){
    majHistoire(h);
    if((h==="yahtzee"||h==="rami")&&prec&&prec!==h){
      origine=prec==="jeux"?"jeux":"avent";
      try{sessionStorage.setItem("origine-jeu-avent",origine);}catch(e){}
    }
    if(h==="yahtzee"||h==="rami"){
      var j=origine==="jeux";
      [].forEach.call(document.querySelectorAll("#"+h+" .sp-surprise"),function(e){e.hidden=j;});
      [].forEach.call(document.querySelectorAll("#"+h+' a[href="#a-venir"], #'+h+' a[href="#jeux"]'),function(a){
        a.setAttribute("href",j?"#jeux":"#a-venir");
        a.textContent=a.textContent.indexOf("calendrier")>=0||a.textContent.indexOf("aux jeux")>=0?(j?"← Retour aux jeux":"← Retour au calendrier"):(j?"← Jeux":"← Avent");
      });
    }
    prec=h;
  }
  var JEUX_NAV=["dames","snake","sudoku","juste-miel","miel-fleche","memory","bzzz-en-vol","abeille-2048","pots-de-miel"];
  function cleNav(h){if(h==="feu-2027")return "a-venir";if(/^histoire-(ruche|noel|trefle|bruno|anatomy)$/.test(h))return "theatre";if(biblio&&HISTOIRES.indexOf(h)>=0)return "theatre";if((h==="yahtzee"||h==="rami")&&origine==="jeux")return "jeux";return h.indexOf("acte-")===0?"theatre":(h==="petales"||h==="sapin"||h==="tableau"||h==="livre-audio"||h==="livre-audio-11"||h==="livre-audio-14"||h==="livre-audio-19"||h==="rame"||h==="terrasse"||h==="rotonde"||h==="carnet"||h==="marche"||h==="yahtzee"||h==="mode-emploi"||h==="gratter"||h==="piste"||h==="patinage"||h==="souvenirs"||h==="histoire"||h==="diaporama"||h==="musiques"||h==="rami"||h==="affiche"||h==="enquete")?"a-venir":(JEUX_NAV.indexOf(h)>=0?"jeux":h);}
  function show(){
    var h=(location.hash||"").replace("#","");
    if(ids.indexOf(h)<0)h="accueil";
    majOrigine(h);
    var avant=!premier&&preparer();
    ids.forEach(function(i){var el=document.getElementById(i);if(el)el.classList.toggle("on",i===h)});
    document.querySelectorAll("nav a").forEach(function(a){
      if(a.dataset.t===cleNav(h))a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
    });
    document.title=(h==="accueil"?"":document.querySelector('#'+h+' h2').textContent+" · ")+"L’abeille voyageuse";
    if(mBtn){
      var cle=cleNav(h);
      document.querySelectorAll("#menu-liste a").forEach(function(a){
        if(a.dataset.t===cle){a.setAttribute("aria-current","page");mLabel.textContent=a.childNodes[0]?a.childNodes[0].textContent:a.textContent;}
        else a.removeAttribute("aria-current");
      });
      mFermer();
    }
    fleches(h);
    if(avant)lancer();
    premier=false;
    window.scrollTo(0,0);
  }
  window.addEventListener("hashchange",show);show();
  if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches){
    var v=document.getElementById("vol");if(v)v.remove();
    document.getElementById("bee").setAttribute("transform","translate(760 120)");
  }
})();
