/* Case 9 du calendrier de l’Avent : « Les tickets à gratter de Bzzz ».
   20 tickets à gratter (10 jeux inspirés des jeux à gratter classiques, 2 versions chacun, tous aux couleurs de l’abeille).
   3 tickets sont gagnants, un dans chaque tiers de la pile pour garder le suspense. Les lots sont à changer dans LOTS ci-dessous.
   Le tirage est FIXE : il vient de GRAINE, donc identique sur tous les appareils (recharger la page ne change aucun résultat).
   Pour changer l’emplacement des 3 tickets gagnants, change simplement GRAINE.
   Seule la progression (tickets déjà grattés) est sauvegardée sur l’appareil.
   L’ouverture de la case (date, clic) est gérée par js/jeux/miel-fleche.js, comme pour les autres cases. */
(function(){
  var sec=document.getElementById("gratter");if(!sec)return;

  /* ===================== RÉGLAGES ===================== */
  var NUMERO_CASE=9,GRAINE=912009,CLE="calendrier-gratter-9";
  var LOTS=[
    {titre:"Un massage d’1 heure",texte:"Une heure de détente, rien que pour toi."},
    {titre:"Une journée de ton choix",texte:"Tu décides de tout, Loik suit."},
    /* À REMPLACER par ton idée (lot n° 3) */
    {titre:"Une soirée film de ton choix",texte:"Papouilles sur les jambes illimitées, sur simple demande, avec les bonbons et la boisson de ton choix."}
  ];

  /* ===================== OUTILS ===================== */
  function mul(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  function ri(r,a,b){return a+Math.floor(r()*(b-a+1));}
  function pick(r,a){return a[Math.floor(r()*a.length)];}
  function shuf(r,a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
  function som(a){return a.reduce(function(x,y){return x+y;},0);}
  function idx(a,f){var o=[];a.forEach(function(x,i){if(f(x,i))o.push(i);});return o;}
  /* Dessins existants du site, repris tels quels du Memory (miel-fleche.js) : pot de miel, trèfle, alvéole, cœur, soleil, étoile, goutte, feuille */
  function V(c){return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">'+c+'</svg>';}
  var F='<path transform="translate(32 33) scale(.9)@" d="M0 0C-14 -10 -13 -25 0 -16C13 -25 14 -10 0 0Z"/>';
  var SV={
    trefle:V('<g fill="#2f7a52" stroke="#1f4d3a" stroke-width="2" stroke-linejoin="round">'+F.replace("@","")+F.replace("@"," rotate(120)")+F.replace("@"," rotate(240)")+'</g><path d="M32 33Q31 47 37 58" fill="none" stroke="#1f4d3a" stroke-width="3.5" stroke-linecap="round"/>'),
    pot:V('<rect x="17" y="22" width="30" height="32" rx="8" fill="#f7c531" stroke="#142b05" stroke-width="2.5"/><rect x="19" y="13" width="26" height="10" rx="3" fill="#d16fd6" stroke="#142b05" stroke-width="2.5"/><rect x="22" y="31" width="20" height="13" rx="3" fill="#f3f4e7" stroke="#142b05" stroke-width="2"/><path d="M28 37.5h8" stroke="#142b05" stroke-width="2.5" stroke-linecap="round"/>'),
    alveole:V('<polygon points="32,8 52.8,20 52.8,44 32,56 11.2,44 11.2,20" fill="#f7c531" stroke="#142b05" stroke-width="2.5" stroke-linejoin="round"/><polygon points="32,20 42.4,26 42.4,38 32,44 21.6,38 21.6,26" fill="#f7dc5b" stroke="#142b05" stroke-width="2" stroke-linejoin="round"/>'),
    coeur:V('<path d="M32 54C10 38 8 22 20 15C27 11 32 16 32 20C32 16 37 11 44 15C56 22 54 38 32 54Z" fill="#f4a6b8" stroke="#142b05" stroke-width="2.5" stroke-linejoin="round"/>'),
    soleil:V('<g stroke="#e8a200" stroke-width="4" stroke-linecap="round"><path d="M50 32h8M44.7 44.7l5.7 5.7M32 50v8M19.3 44.7l-5.7 5.7M14 32H6M19.3 19.3l-5.7-5.7M32 14V6M44.7 19.3l5.7-5.7"/></g><circle cx="32" cy="32" r="13" fill="#f7dc5b" stroke="#142b05" stroke-width="2.5"/>'),
    etoile:V('<polygon points="32,10 37.88,25.91 54.82,26.58 41.51,37.09 46.11,53.42 32,44 17.89,53.42 22.49,37.09 9.18,26.58 26.12,25.91" fill="#f7dc5b" stroke="#142b05" stroke-width="2.5" stroke-linejoin="round"/>'),
    goutte:V('<path d="M32 8C32 8 15 28 15 40a17 17 0 0 0 34 0C49 28 32 8 32 8Z" fill="#f7c531" stroke="#142b05" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 38a8 8 0 0 0 5 8" fill="none" stroke="#fff6a8" stroke-width="3" stroke-linecap="round"/>'),
    feuille:V('<path d="M12 52C12 26 28 10 54 10C54 36 40 54 12 52Z" fill="#2f7a52" stroke="#1f4d3a" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 52C26 38 38 26 50 14" fill="none" stroke="#1f4d3a" stroke-width="2.5" stroke-linecap="round"/>')
  };
  /* La marguerite du site (celle de l’animation de transition), comme dans le Memory */
  function fleurHtml(){
    var f=document.querySelector("#transition .fleur svg");
    if(f){try{var c=f.cloneNode(true);c.setAttribute("xmlns","http://www.w3.org/2000/svg");c.setAttribute("width","228");c.setAttribute("height","228");c.removeAttribute("focusable");
      return'<img src="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(c))+'" alt="" draggable="false">';}catch(e){}}
    return V('<circle cx="32" cy="32" r="14" fill="#f4a6b8" stroke="#142b05" stroke-width="2.5"/>');
  }
  var BEE=['<img src="ABEILLE_TRANSPARENTE.png" alt="" width="44" height="34">',"abeille"],
      FL=[fleurHtml(),"marguerite"],PO=[SV.pot,"pot de miel"],TR=[SV.trefle,"trèfle"],FE=[SV.feuille,"feuille"],SO=[SV.soleil,"soleil"],
      ET=[SV.etoile,"étoile"],CO=[SV.coeur,"cœur"],AL=[SV.alveole,"alvéole"],GO=[SV.goutte,"goutte de miel"];

  /* ===================== LES 10 JEUX ===================== */
  /* Chaque jeu renvoie : r = règle, z = taille d’une case [largeur, hauteur] en rem, g = groupes de cases
     {t: titre, n: colonnes, z: [[contenu, libellé]…]}, w = cases à mettre en valeur si gagné, s = petit résumé. */
  function morpion(r,w,sk){
    var L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]],g;
    function li(v){return L.filter(function(l){return l.every(function(i){return g[i]===v;});});}
    do{g=[];for(var i=0;i<9;i++)g.push(r()<.5?1:0);if(w)pick(r,L).forEach(function(i){g[i]=1;});}while(li(0).length||(!w&&li(1).length));
    var hi=[];li(1).forEach(function(l){hi=hi.concat(l);});
    return{r:"Aligne 3 abeilles, en ligne, en colonne ou en diagonale.",z:[4.2,4.2],g:[{n:3,z:g.map(function(v){return v?BEE:sk.f;})}],w:hi};
  }
  function ruche(r,w,sk){
    var n=sk.n,k=w?ri(r,3,Math.min(n,4)):ri(r,0,2),a=[];
    for(var i=0;i<n;i++)a.push(i<k?1:0);a=shuf(r,a);
    return{r:"Chaque tir qui entre dans la ruche (un pot de miel) compte. 3 buts ou plus : gagné ! Une feuille, c’est un tir raté.",z:[4.2,4.2],
      g:[{n:3,z:a.map(function(v){return v?PO:FE;})}],w:idx(a,function(v){return v;}),s:k+" but"+(k>1?"s":"")+" sur "+n+"."};
  }
  function astro(r,w,sk){
    var k=w?ri(r,1,2):0,a=[];for(var i=0;i<6;i++)a.push(i<k?BEE:pick(r,sk.g));a=shuf(r,a);
    return{r:"Ton signe astro, c’est l’Abeille. Si elle apparaît dans le ciel, tu gagnes.",z:[4.2,4.2],
      g:[{n:3,z:a.map(function(x){return x;})}],w:idx(a,function(x){return x===BEE;})};
  }
  function cash(r,w,sk){
    var a,c,m;
    do{a=[];c=[0,0,0,0,0];for(var i=0;i<6;i++){var x=ri(r,0,4);a.push(x);c[x]++;}m=Math.max.apply(null,c);}
    while(w?(m!==3||c.filter(function(x){return x===3;}).length!==1):m>2);
    var t=c.indexOf(3);
    return{r:"Trouve 3 symboles identiques.",z:[4.2,4.2],g:[{n:3,z:a.map(function(x){return sk.s[x];})}],w:idx(a,function(x){return x===t;})};
  }
  function bingo(r,w,sk){
    var P=[],k=w?ri(r,1,2):0;
    while(P.length<8){var x=ri(r,1,sk.max);if(P.indexOf(x)<0)P.push(x);}
    var G=P.slice(0,2),T=P.slice(2);
    for(var i=0;i<k;i++)T[i]=G[i];
    T=shuf(r,T);
    var hi=[];G.forEach(function(x,j){if(T.indexOf(x)>=0)hi.push(j);});
    T.forEach(function(x,j){if(G.indexOf(x)>=0)hi.push(2+j);});
    function c(x){return[x,"numéro "+x];}
    return{r:"Si un de tes numéros est aussi un numéro de la ruche, tu gagnes.",z:[3.6,3.6],
      g:[{t:"Numéros de la ruche",n:2,z:G.map(c)},{t:"Tes numéros",n:3,z:T.map(c)}],w:hi};
  }
  function bj(r,w,sk){
    var n=sk.n,A,B,a,b;
    do{A=[];B=[];for(var i=0;i<n;i++){A.push(ri(r,2,10));B.push(ri(r,2,10));}a=som(A);b=som(B);}while(a>21||b>21||(w?a<=b:a>=b));
    function c(v){return[v===10?pick(r,["10","V","D","R"]):v,"carte, "+v];}
    return{r:"Ton total doit battre celui de Bzzz sans dépasser 21. V, D et R valent 10.",z:[3.4,4.6],
      g:[{t:"Tes cartes",n:n,z:A.map(c)},{t:"Les cartes de Bzzz",n:n,z:B.map(c)}],w:[],s:"Toi : "+a+" · Bzzz : "+b};
  }
  function des(r,w,sk){
    var n=sk.n,pos=ri(r,0,n-1),g=[],hi=[];
    for(var j=0;j<n;j++){
      var x=ri(r,1,6),y=x;
      if(!(w&&j===pos)){do{y=ri(r,1,6);}while(y===x);}else hi.push(2*j,2*j+1);
      g.push({t:"Lancer "+(j+1),n:2,z:[[x,"dé, "+x],[y,"dé, "+y]]});
    }
    return{r:"Un double sur un lancer (les deux dés identiques), et tu gagnes.",z:[3.6,3.6],g:g,w:hi};
  }
  function sous(r,w,sk){
    var S=sk.s,x=pick(r,S),y,a;
    if(w)a=[x,x,x];
    else{do{y=pick(r,S);}while(y===x);a=r()<.6?shuf(r,[x,x,y]):shuf(r,[x,y,pick(r,S)]);}
    return{r:"3 symboles identiques sur la ligne : gagné.",z:[4.8,5],g:[{n:3,z:a}],w:[0,1,2]};
  }
  function mot(r,w,sk){
    var m=w?sk.g:pick(r,sk.p);
    return{r:"Gratte les lettres. Si le mot caché est « "+sk.g+" », tu gagnes.",z:[m.length>4?3.2:3.8,4],
      g:[{n:m.length,z:m.split("").map(function(x){return[x,"lettre "+x];})}],w:idx(m.split(""),function(){return true;})};
  }
  function prairie(r,w,sk){
    var k=w?ri(r,3,4):ri(r,0,2),a=[];
    for(var i=0;i<9;i++)a.push(i<k?sk.x:pick(r,[FL,SO,CO]));a=shuf(r,a);
    return{r:"Trouve 3 "+(sk.x===TR?"trèfles":"pots de miel")+" cachés dans la prairie. Les autres dessins ne comptent pas.",z:[4.2,4.2],
      g:[{n:3,z:a}],w:idx(a,function(x){return x===sk.x;})};
  }
  var MECA=[
    {f:morpion,s:[{t:"Morpion des fleurs",f:FL},{t:"Morpion du nectar",f:PO}]},
    {f:ruche,s:[{t:"Goal ! Tirs vers la ruche",n:6},{t:"Goal ! Penalties de Bzzz",n:5}]},
    {f:astro,s:[{t:"Astro-Abeille",g:[SO,ET,CO,AL,GO,PO]},{t:"Astro-Ruche",g:[FE,TR,ET,GO,AL,CO]}]},
    {f:cash,s:[{t:"Cash Miel",s:[PO,FL,TR,SO,CO]},{t:"Maxi Cash de la ruche",s:["1","2","5","10","50"].map(function(x){return['<span class="gr-q"><b>'+x+'</b>'+SV.pot+'</span>',x+" pots"];})}]},
    {f:bingo,s:[{t:"Loto de la ruche",max:49},{t:"Bingo trèfle",max:30}]},
    {f:bj,s:[{t:"Bzzz Jack",n:3},{t:"Bzzz Jack Express",n:2}]},
    {f:des,s:[{t:"Dés d’abeille",n:3},{t:"Dés de miel",n:4}]},
    {f:sous,s:[{t:"Butineuse à sous",s:[PO,FL,TR,FE,BEE]},{t:"Super butineuse",s:[SO,CO,ET,GO,BEE]}]},
    {f:mot,s:[{t:"Le mot caché",g:"MIEL",p:["MIEN","FIEL","CIEL","BIEN","RIEN"]},{t:"Le mot de la ruche",g:"RUCHE",p:["BÛCHE","ARCHE","ROUTE","ROCHE"]}]},
    {f:prairie,s:[{t:"Trèfle & Miel",x:TR},{t:"Pots cachés",x:PO}]}
  ];
  var PERDU=["Perdu… Bzzz boude un peu.","Pas celui-là. Le suivant, peut-être !","La ruche garde son miel pour cette fois.","Raté de peu, Bzzz le jure.","Rien ici, mais Bzzz y croit."];

  /* ===================== TIRAGE FIXE ===================== */
  function tirage(){
    var r=mul(GRAINE),a=[],b=[],p,pos,lots;
    MECA.forEach(function(m,i){a.push({m:i,s:0});b.push({m:i,s:1});});
    a=shuf(r,a);b=shuf(r,b);
    if(a[9].m===b[0].m){var t=b[0];b[0]=b[1];b[1]=t;}   /* jamais deux fois le même jeu de suite */
    p=a.concat(b);
    pos=[ri(r,0,6),ri(r,7,13),ri(r,14,19)];lots=shuf(r,[0,1,2]);
    p.forEach(function(t){t.seed=ri(r,1,1e9);t.lot=-1;});
    pos.forEach(function(x,k){p[x].lot=lots[k];});
    return p;
  }
  var PL=tirage(),N=PL.length,FAITS=[],cur=0;
  try{FAITS=JSON.parse(localStorage.getItem(CLE))||[];}catch(e){}
  if(!Array.isArray(FAITS)||FAITS.length!==N)FAITS=PL.map(function(){return 0;});
  function sauver(){try{localStorage.setItem(CLE,JSON.stringify(FAITS));}catch(e){}}

  /* ===================== PAGE ===================== */
  var elLots=document.getElementById("gr-lots"),elN=document.getElementById("gr-n"),elG=document.getElementById("gr-g"),
      elPt=document.getElementById("gr-pastilles"),elTk=document.getElementById("gr-ticket"),elBilan=document.getElementById("gr-bilan"),
      elBilanL=document.getElementById("gr-bilan-lots");
  if(!elTk||!elPt)return;
  elLots.innerHTML=LOTS.map(function(l,i){return'<li data-l="'+i+'"><b>'+l.titre+'</b><span>'+l.texte+'</span></li>';}).join("");

  function Z(c,l,i){
    return'<span class="gr-z" data-i="'+i+'" role="button" tabindex="0" aria-label="Case à gratter, numéro '+(i+1)+'. Entrée pour la révéler.">'+
      '<span class="gr-c" role="img" aria-label="'+l+'" aria-hidden="true">'+c+'</span><canvas aria-hidden="true"></canvas></span>';
  }
  function enduire(cv){
    var z=cv.parentNode,w=z.clientWidth,h=z.clientHeight,dp=Math.min(2,window.devicePixelRatio||1),c,g;
    cv.width=w*dp;cv.height=h*dp;c=cv.getContext("2d");c.scale(dp,dp);
    g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,"#f7dc5b");g.addColorStop(.5,"#f3f4e7");g.addColorStop(1,"#f7c531");
    c.fillStyle=g;c.fillRect(0,0,w,h);
    c.strokeStyle="rgba(20,43,5,.16)";c.lineWidth=1.5;
    for(var x=-h;x<w;x+=9){c.beginPath();c.moveTo(x,h);c.lineTo(x+h,0);c.stroke();}
    c.strokeStyle="rgba(20,43,5,.45)";c.lineWidth=2;c.beginPath();for(var q=0;q<6;q++){var an=Math.PI/3*q+Math.PI/6,rr=Math.min(w,h)*.2;c[q?"lineTo":"moveTo"](w/2+rr*Math.cos(an),h/2+rr*Math.sin(an));}c.closePath();c.stroke();
    return c;
  }
  function reveler(z){
    if(z.classList.contains("on"))return false;
    z.classList.add("on");z.removeAttribute("tabindex");z.removeAttribute("role");z.removeAttribute("aria-label");
    z.firstChild.removeAttribute("aria-hidden");
    return true;
  }
  function gratteur(z,apres){
    var cv=z.querySelector("canvas"),c=enduire(cv),bas=false,lx=0,ly=0,n=0;
    function pos(e){var b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top];}
    function trait(x,y){c.globalCompositeOperation="destination-out";c.strokeStyle="#000";c.lineWidth=Math.max(16,cv.clientWidth*.3);c.lineCap=c.lineJoin="round";c.beginPath();c.moveTo(lx,ly);c.lineTo(x,y);c.stroke();lx=x;ly=y;}
    function verifier(){
      if(z.classList.contains("on"))return;
      var d=c.getImageData(0,0,cv.width,cv.height).data,t=0,v=0;
      for(var k=3;k<d.length;k+=16){t++;if(d[k]<40)v++;}
      if(v/t>.5&&reveler(z))apres();
    }
    cv.addEventListener("pointerdown",function(e){bas=true;try{cv.setPointerCapture(e.pointerId);}catch(x){}var p=pos(e);lx=p[0];ly=p[1];trait(lx,ly);e.preventDefault();});
    cv.addEventListener("pointermove",function(e){if(!bas)return;var p=pos(e);trait(p[0],p[1]);if(++n%6===0)verifier();e.preventDefault();});
    function lacher(){if(!bas)return;bas=false;verifier();}
    cv.addEventListener("pointerup",lacher);cv.addEventListener("pointercancel",lacher);
    z.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();if(reveler(z))apres();}});
    z.addEventListener("click",function(e){if(e.detail===0&&reveler(z))apres();});
    z._tout=function(){if(reveler(z))apres();};
  }

  function pastilles(){
    elPt.innerHTML=PL.map(function(t,i){
      var cl=FAITS[i]?(t.lot>=0?"fait gagne":"fait"):"",et=FAITS[i]?(t.lot>=0?"gagnant":"perdu"):"à gratter";
      return'<li><button type="button" class="'+cl+'" data-i="'+i+'"'+(i===cur?' aria-current="true"':'')+' aria-label="Ticket '+(i+1)+' : '+et+'">'+(i+1)+'</button></li>';
    }).join("");
    var f=FAITS.reduce(function(a,b){return a+b;},0),g=PL.filter(function(t,i){return FAITS[i]&&t.lot>=0;});
    elN.textContent=f;elG.textContent=g.length;
    [].forEach.call(elLots.children,function(li){li.classList.toggle("trouve",g.some(function(t){return t.lot===+li.getAttribute("data-l");}));});
    if(f===N){
      elBilan.hidden=false;
      elBilanL.innerHTML=g.map(function(t){return"<li><b>"+LOTS[t.lot].titre+"</b><span>"+LOTS[t.lot].texte+"</span></li>";}).join("");
    }
  }

  function montrer(i){
    cur=i;
    var t=PL[i],sk=MECA[t.m].s[t.s],win=t.lot>=0,d=MECA[t.m].f(mul(t.seed),win,sk),k=0,fait=!!FAITS[i];
    var h='<div class="gr-tete"><span>Ticket n° '+(i+1)+' / '+N+'</span><b>'+sk.t+'</b></div><p class="gr-regle">'+d.r+'</p>'+
      '<div class="gr-corps" style="--zw:'+d.z[0]+'rem;--zh:'+d.z[1]+'rem">'+
      d.g.map(function(g){return(g.t?'<p class="gr-sous">'+g.t+'</p>':'')+'<div class="gr-zones" style="--n:'+g.n+'">'+g.z.map(function(z){return Z(z[0],z[1],k++);}).join("")+'</div>';}).join("")+
      '</div><p class="gr-res" id="gr-res" role="status" aria-live="polite"></p>'+
      '<div class="gr-actions"><button type="button" class="sd-btn" id="gr-tout">Tout gratter</button><button type="button" class="sd-btn" id="gr-suiv" hidden>Ticket suivant →</button></div>';
    elTk.innerHTML=h;
    var zs=[].slice.call(elTk.querySelectorAll(".gr-z")),reste=zs.length,bt=document.getElementById("gr-tout"),sv=document.getElementById("gr-suiv"),res=document.getElementById("gr-res");
    function conclure(anim){
      if(win)d.w.forEach(function(j){zs[j].classList.add("gw");});
      res.className="gr-res "+(win?"gagne":"perdu");
      res.innerHTML=(d.s?d.s+" ":"")+(win?'<b>Gagné !</b> Tu remportes : <b>'+LOTS[t.lot].titre+'</b>.':PERDU[Math.floor(mul(t.seed+7)()*PERDU.length)]);
      bt.hidden=true;
      if(FAITS.indexOf(0)>=0)sv.hidden=false;
      if(anim){FAITS[i]=1;sauver();pastilles();}
    }
    if(fait){zs.forEach(reveler);conclure(false);}
    else zs.forEach(function(z){gratteur(z,function(){if(--reste===0)conclure(true);});});
    bt.addEventListener("click",function(){zs.forEach(function(z){if(z._tout)z._tout();});});
    sv.addEventListener("click",function(){
      for(var j=1;j<=N;j++){var q=(i+j)%N;if(!FAITS[q]){montrer(q);elTk.scrollIntoView({block:"start"});return;}}
    });
    pastilles();
  }
  elPt.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("button[data-i]");if(b)montrer(+b.getAttribute("data-i"));});

  /* la page n’existe qu’une fois la case 9 ouverte (9 décembre, minuit) : sinon retour au calendrier */
  var pret=false;
  function actif(){return location.hash==="#gratter";}
  function verifier(){
    if(!window.caseOuverte)return;
    window.caseOuverte(NUMERO_CASE).then(function(o){
      if(!o){if(actif())location.hash="#a-venir";return;}
      if(!pret&&actif()){pret=true;var p=FAITS.indexOf(0);montrer(p<0?0:p);}
    });
  }
  window.addEventListener("hashchange",function(){if(actif())verifier();});
  if(actif())verifier();
})();
