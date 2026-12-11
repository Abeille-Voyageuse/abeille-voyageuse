/* Case 12 du calendrier de l’Avent : « Bzzz sur la glace » (mini jeu de patinage façon Subway Surfers).
   Trois lignes de glace en perspective. Bzzz file tout droit, de plus en plus vite.
   Commandes : ← → (ou Q / D) pour changer de ligne, ↑ (ou espace, Z) pour sauter, P pour la pause.
   Sur mobile : glisser le doigt à gauche, à droite ou vers le haut (un simple tape fait sauter).
   Obstacles : les caisses cadeaux (on les évite) et les barrières rayées (on les saute).
   Seul le record est gardé sur l’appareil. Pour le remettre à zéro : devPatinage() dans la console.
   L’ouverture de la case (date, clic) est gérée par js/jeux/miel-fleche.js, comme pour les autres cases. */
(function(){
  var sec=document.getElementById("patinage");if(!sec)return;
  var $=function(i){return document.getElementById(i);};
  var cv=$("pa-cv"),voile=$("pa-voile"),titre=$("pa-titre"),texte=$("pa-texte"),btn=$("pa-btn"),
      elScore=$("pa-score"),elFleurs=$("pa-fleurs"),elBest=$("pa-best");
  if(!cv||!voile||!btn||!titre||!texte)return;
  var ctx=cv.getContext("2d");
  if(!ctx)return;

  /* ===================== RÉGLAGES ===================== */
  var NUMERO_CASE=12,CLE_RECORD="patinage-12-record";
  var W=360,H=480,HOR=130,PY=410,CX=180,LW=100,Z0=1.3,ZMAX=16; /* taille du jeu, horizon, ligne du joueur, largeur d’une ligne, perspective */
  var JD=.62,JH=95;            /* durée et hauteur du saut */
  var V0=5,VMAX=9.5;           /* vitesse de départ et maximale (unités par seconde) */
  var PTS_FLEUR=5;             /* une fleur vaut autant de points que de mètres */

  /* ===================== ÉTAT ===================== */
  var etat="attente"; /* attente | jeu | pause | crash | fini */
  var pret=false;
  var lane=0,px=0,jt=-1,objs=[],parts=[],dist=0,fleurs=0,scroll=0,reste=0,v=V0,lastFree=null,crashT=0,temps=0,etincelle=0,best=0,nouveau=false;
  var raf=0,last=0;
  var img=new Image(),imgOk=false;
  var ciel=null;

  try{best=+localStorage.getItem(CLE_RECORD)||0;}catch(e){best=0;}

  /* ===================== OUTILS ===================== */
  function alea(n){return Math.floor(Math.random()*n);}
  function S(z){return 1/(1+z/Z0);}                 /* échelle selon la distance */
  function Y(s){return HOR+(PY-HOR)*s;}
  function X(l,s){return CX+l*LW*s;}
  function score(){return Math.floor(dist)+fleurs*PTS_FLEUR;}
  function hauteur(){if(jt<0)return 0;var u=jt/JD;return 4*u*(1-u);}
  function actif(){return location.hash==="#patinage";}

  function srcAbeille(){
    var src="",b=document.querySelector("#transition .bee");
    if(b)src=b.getAttribute("src")||"";
    if(!src&&window.POLLEN)src=POLLEN.orig||"";
    return src||"ABEILLE_TRANSPARENTE.png";
  }
  function majImage(){
    var s=srcAbeille();
    if(img.getAttribute("data-s")!==s){img.setAttribute("data-s",s);imgOk=false;img.src=s;}
  }
  img.onload=function(){imgOk=true;if(etat!=="jeu"&&etat!=="crash")dessiner();};

  function afficher(){
    elScore.textContent=score();
    elFleurs.textContent=fleurs;
    elBest.textContent=Math.max(best,score());
  }

  /* Décor : la ville de Legami City au fond (dessinée une seule fois) */
  function fabriquerCiel(){
    var c=document.createElement("canvas");c.width=W;c.height=HOR;
    var g=c.getContext("2d");
    var d=g.createLinearGradient(0,0,0,HOR);d.addColorStop(0,"#9fdcf0");d.addColorStop(1,"#f3f4e7");
    g.fillStyle=d;g.fillRect(0,0,W,HOR);
    var x=-6,k=0,h,w;
    while(x<W){
      w=26+((k*7)%3)*10;h=34+((k*37)%47);
      g.fillStyle=k%2?"#1f4d3a":"#2d6a4f";
      g.fillRect(x,HOR-h,w,h);
      g.fillStyle="#f7dc5b";
      for(var yy=HOR-h+7;yy<HOR-8;yy+=12){for(var xx=x+5;xx<x+w-6;xx+=10){if(((xx*3+yy*5+k)%7)>2)g.fillRect(xx,yy,4,5);}}
      x+=w+2;k++;
    }
    return c;
  }

  /* ===================== PARTIE ===================== */
  function lancer(){
    majImage();
    lane=0;px=0;jt=-1;objs=[];parts=[];dist=0;fleurs=0;scroll=0;reste=0;v=V0;lastFree=null;temps=0;etincelle=0;nouveau=false;
    etat="jeu";
    voile.hidden=true;
    afficher();
    last=performance.now();
    if(!raf)raf=requestAnimationFrame(boucle);
    try{btn.blur();}catch(e){}
  }
  function pause(){
    if(etat!=="jeu")return;
    etat="pause";
    titre.textContent="Pause";
    texte.textContent="Bzzz reprend son souffle.";
    btn.textContent="Reprendre";
    voile.hidden=false;
  }
  function reprendre(){
    if(etat!=="pause")return;
    etat="jeu";voile.hidden=true;last=performance.now();
    if(!raf)raf=requestAnimationFrame(boucle);
    try{btn.blur();}catch(e){}
  }
  function crash(){
    etat="crash";crashT=.6;
    for(var i=0;i<14;i++)parts.push({x:X(px,1),y:PY-30,vx:(Math.random()-.5)*160,vy:-30-Math.random()*120,l:.6,c:i%2?"#ffffff":"#f7dc5b",g:260});
  }
  function finir(){
    etat="fini";
    var sc=score();
    if(sc>best){best=sc;nouveau=true;try{localStorage.setItem(CLE_RECORD,String(best));}catch(e){}}
    afficher();
    titre.textContent=nouveau?"Nouveau record !":"Aïe, la glisse s’arrête !";
    texte.textContent="Score : "+sc+" (distance "+Math.floor(dist)+" m, "+fleurs+" fleur"+(fleurs>1?"s":"")+"). Record : "+best+".";
    btn.textContent="Rejouer";
    voile.hidden=false;
    dessiner();
  }

  /* ===================== OBSTACLES ET FLEURS ===================== */
  function choisir(arr){
    var a=arr;
    if(lastFree!==null){var f=arr.filter(function(l){return Math.abs(l-lastFree)<=1;});if(f.length)a=f;}
    return a[alea(a.length)];
  }
  function fl(l,n,z0){for(var i=0;i<n;i++)objs.push({t:"f",lane:l,z:z0+i*.9});}
  function ligne(){
    var r=Math.random(),L=[-1,0,1],z=ZMAX,b,f,bl,tous;
    if(r<.38){                                  /* une caisse, deux lignes libres */
      b=L[alea(3)];
      f=choisir(L.filter(function(l){return l!==b;}));
      objs.push({t:"b",lane:b,z:z});fl(f,3,z+.2);lastFree=f;
    }else if(r<.62){                            /* deux caisses, une seule ligne libre */
      f=choisir(L);
      L.forEach(function(l){if(l!==f)objs.push({t:"b",lane:l,z:z});});
      fl(f,3,z);lastFree=f;
    }else if(r<.82){                            /* barrière à sauter, sur une ligne ou sur les trois */
      tous=Math.random()<.5;bl=L[alea(3)];
      L.forEach(function(l){if(tous||l===bl)objs.push({t:"r",lane:l,z:z});});
      fl(tous?0:bl,2,z+1.2);
      if(tous)lastFree=null;
    }else{                                      /* une belle ligne de fleurs */
      fl(L[alea(3)],5,z);
    }
  }

  /* ===================== MISE À JOUR ===================== */
  function maj(dt){
    var i,o,h,dz;
    temps+=dt;
    if(etat==="crash"){
      crashT-=dt;
      majParts(dt);
      if(crashT<=0)finir();
      return;
    }
    v=Math.min(VMAX,V0+dist/110);
    dz=v*dt;
    scroll+=dz;dist+=dz*.7;
    reste-=dz;
    if(reste<=0){ligne();reste=Math.max(3.8,v*.78);}
    px+=(lane-px)*Math.min(1,dt*14);
    if(jt>=0){jt+=dt;if(jt>=JD)jt=-1;}
    h=hauteur();
    for(i=0;i<objs.length;i++){
      o=objs[i];o.z-=dz;
      if(o.z<-.4||o.z>.4)continue;
      if(Math.abs(px-o.lane)>=(o.t==="f"?.7:.62))continue;
      if(o.t==="f"){
        if(h<.9&&!o.pris){
          o.pris=true;fleurs++;
          var s=S(o.z),fx=X(o.lane,s),fy=Y(s)-26*s;
          for(var k=0;k<6;k++)parts.push({x:fx,y:fy,vx:(Math.random()-.5)*120,vy:-40-Math.random()*70,l:.5,c:k%2?"#f4a6b8":"#f7dc5b",g:200});
        }
      }else if(o.t==="b"||(o.t==="r"&&h<.4)){
        crash();return;
      }
    }
    objs=objs.filter(function(q){return q.z>-.7&&!q.pris;});
    etincelle-=dt;
    if(etincelle<=0&&jt<0){etincelle=.05;parts.push({x:X(px,1)+(Math.random()-.5)*26,y:PY-2,vx:(Math.random()-.5)*20,vy:30+Math.random()*40,l:.45,c:"#ffffff",g:0});}
    majParts(dt);
    afficher();
  }
  function majParts(dt){
    var i,p;
    for(i=0;i<parts.length;i++){p=parts[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.g||0)*dt;p.l-=dt;}
    parts=parts.filter(function(q){return q.l>0;});
  }
  function boucle(t){
    raf=0;
    if(etat!=="jeu"&&etat!=="crash")return;
    var dt=Math.min(.05,Math.max(0,(t-last)/1000));
    last=t;
    maj(dt);
    dessiner();
    if(etat==="jeu"||etat==="crash")raf=requestAnimationFrame(boucle);
  }

  /* ===================== DESSIN ===================== */
  function ajuster(){
    var r=cv.getBoundingClientRect();
    if(r.width<10)return false;
    var d=Math.min(window.devicePixelRatio||1,2),w=Math.round(r.width*d);
    if(cv.width!==w){cv.width=w;cv.height=Math.round(w*H/W);}
    ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);
    return true;
  }
  function ombre(x,y,w,s,a){
    ctx.fillStyle="rgba(20,43,5,"+(a||.18)+")";
    ctx.beginPath();ctx.ellipse(x,y,w*s/2,w*s*.14,0,0,6.2832);ctx.fill();
  }
  function caisse(x,y,s){
    var w=84*s,h=76*s;
    ombre(x,y,w*1.05,1,.2);
    ctx.fillStyle="#d16fd6";ctx.fillRect(x-w/2,y-h,w,h);
    ctx.fillStyle="#e7a6ea";ctx.fillRect(x-w/2,y-h,w,h*.22);
    ctx.fillStyle="#f7dc5b";ctx.fillRect(x-8*s,y-h,16*s,h);ctx.fillRect(x-w/2,y-h*.52,w,13*s);
    ctx.beginPath();ctx.arc(x-9*s,y-h-4*s,9*s,0,6.2832);ctx.arc(x+9*s,y-h-4*s,9*s,0,6.2832);ctx.fill();
    ctx.strokeStyle="#142b05";ctx.lineWidth=Math.max(1,2*s);ctx.strokeRect(x-w/2,y-h,w,h);
  }
  function barriere(x,y,s){
    var w=92*s,h=36*s,n=8,i;
    ombre(x,y,w,1,.16);
    ctx.fillStyle="#142b05";ctx.fillRect(x-w/2,y-h,8*s,h);ctx.fillRect(x+w/2-8*s,y-h,8*s,h);
    for(i=0;i<n;i++){ctx.fillStyle=i%2?"#142b05":"#f7c531";ctx.fillRect(x-w/2+i*w/n,y-h,w/n+.5,17*s);}
    ctx.strokeStyle="#142b05";ctx.lineWidth=Math.max(1,2*s);ctx.strokeRect(x-w/2,y-h,w,17*s);
  }
  function fleur(x,y,s,ph){
    var cy=y-(26+Math.sin(temps*5+ph)*3)*s,i,a;
    ctx.fillStyle="#f4a6b8";
    for(i=0;i<5;i++){a=i*1.2566-1.5708;ctx.beginPath();ctx.arc(x+Math.cos(a)*9*s,cy+Math.sin(a)*9*s,7*s,0,6.2832);ctx.fill();}
    ctx.fillStyle="#f7dc5b";ctx.beginPath();ctx.arc(x,cy,6*s,0,6.2832);ctx.fill();
  }
  function sapin(x,y,s,k){
    var w=52*s,h=96*s;
    ctx.fillStyle="#6b4a2b";ctx.fillRect(x-4*s,y-8*s,8*s,10*s);
    ctx.fillStyle=k%2?"#2d6a4f":"#3b8060";
    ctx.beginPath();ctx.moveTo(x-w/2,y-8*s);ctx.lineTo(x,y-h);ctx.lineTo(x+w/2,y-8*s);ctx.closePath();ctx.fill();
    ctx.fillStyle="#f7dc5b";ctx.beginPath();ctx.arc(x,y-h,4*s,0,6.2832);ctx.fill();
    ctx.fillStyle=k%3?"#f4a6b8":"#00dcf9";
    ctx.beginPath();ctx.arc(x-9*s,y-32*s,3*s,0,6.2832);ctx.arc(x+8*s,y-50*s,3*s,0,6.2832);ctx.arc(x-3*s,y-68*s,3*s,0,6.2832);ctx.fill();
  }
  function patineuse(){
    var x=X(px,1),h=hauteur(),y=PY-h*JH,ang=Math.max(-.4,Math.min(.4,(lane-px)*.35)),w=74,ih=w*274/360;
    ombre(X(px,1),PY,60,1-h*.4,.28);
    ctx.save();
    ctx.translate(x,y);ctx.rotate(ang);
    if(imgOk)ctx.drawImage(img,-w/2,-ih-10,w,ih);
    else{ctx.fillStyle="#f7dc5b";ctx.beginPath();ctx.ellipse(0,-ih/2-10,24,18,0,0,6.2832);ctx.fill();}
    ctx.fillStyle="#ffffff";ctx.strokeStyle="#142b05";ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(-11,-8,6,0,6.2832);ctx.arc(11,-8,6,0,6.2832);ctx.fill();ctx.stroke();
    ctx.fillStyle="#142b05";ctx.fillRect(-20,-3,18,4);ctx.fillRect(2,-3,18,4);
    ctx.restore();
  }
  function dessiner(){
    if(!ajuster())return;
    var i,k,s,y0,z,o,av=[],ap=[];
    if(!ciel)ciel=fabriquerCiel();
    ctx.save();
    if(etat==="crash")ctx.translate((Math.random()-.5)*8,(Math.random()-.5)*8);
    ctx.fillStyle="#1f4d3a";ctx.fillRect(-10,0,W+20,H);
    ctx.drawImage(ciel,0,0);
    /* glace : trapèze du fond vers le joueur */
    var sb=(H-HOR)/(PY-HOR),sh=.03,g=ctx.createLinearGradient(0,HOR,0,H);
    g.addColorStop(0,"#f4fcff");g.addColorStop(1,"#a9dcf0");
    ctx.fillStyle=g;
    ctx.beginPath();ctx.moveTo(X(-1.75,sh),Y(sh));ctx.lineTo(X(1.75,sh),Y(sh));ctx.lineTo(X(1.75,sb),H);ctx.lineTo(X(-1.75,sb),H);ctx.closePath();ctx.fill();
    ctx.fillStyle="#1f4d3a";ctx.fillRect(0,HOR-2,W,Y(sh)-HOR+3);
    /* traits de glisse qui défilent */
    ctx.strokeStyle="rgba(90,160,195,.35)";ctx.lineWidth=1.5;
    for(k=0;;k++){
      z=3*k-(scroll%3);
      if(z>ZMAX+3)break;
      if(z<0)continue;
      s=S(z);y0=Y(s);
      ctx.beginPath();ctx.moveTo(X(-1.75,s),y0);ctx.lineTo(X(1.75,s),y0);ctx.stroke();
    }
    /* lignes */
    ctx.strokeStyle="rgba(255,255,255,.95)";ctx.lineWidth=2;
    [-.5,.5].forEach(function(l){ctx.beginPath();ctx.moveTo(X(l,sh),Y(sh));ctx.lineTo(X(l,sb),H);ctx.stroke();});
    ctx.strokeStyle="#f4a6b8";ctx.lineWidth=5;
    [-1.75,1.75].forEach(function(l){ctx.beginPath();ctx.moveTo(X(l,sh),Y(sh));ctx.lineTo(X(l,sb),H);ctx.stroke();});
    /* sapins sur les bords */
    for(k=0;;k++){
      z=4*k-(scroll%4);
      if(z>ZMAX+4)break;
      if(z<0)continue;
      s=S(z);
      sapin(X(-2.55,s),Y(s),s,k);sapin(X(2.55,s),Y(s),s,k+1);
    }
    /* objets, du plus loin au plus proche (ceux déjà passés devant Bzzz sont dessinés après elle) */
    for(i=0;i<objs.length;i++){o=objs[i];if(o.z>=0)av.push(o);else ap.push(o);}
    av.sort(function(a,b){return b.z-a.z;});
    function tracer(q){
      var sc=S(q.z),x=X(q.lane,sc),y=Y(sc);
      if(q.t==="b")caisse(x,y,sc);else if(q.t==="r")barriere(x,y,sc);else fleur(x,y,sc,q.z*2);
    }
    av.forEach(tracer);
    patineuse();
    ap.forEach(tracer);
    /* étincelles */
    for(i=0;i<parts.length;i++){
      o=parts[i];ctx.globalAlpha=Math.max(0,Math.min(1,o.l/.4));ctx.fillStyle=o.c;
      ctx.beginPath();ctx.arc(o.x,o.y,2.6,0,6.2832);ctx.fill();
    }
    ctx.globalAlpha=1;
    if(etat==="crash"){ctx.fillStyle="rgba(244,166,184,"+(.35*Math.max(0,crashT/.6))+")";ctx.fillRect(0,0,W,H);}
    ctx.restore();
  }

  /* ===================== COMMANDES ===================== */
  function gauche(){if(etat==="jeu"&&lane>-1)lane--;}
  function droite(){if(etat==="jeu"&&lane<1)lane++;}
  function saut(){if(etat==="jeu"&&jt<0)jt=0;}

  document.addEventListener("keydown",function(e){
    if(!actif()||e.ctrlKey||e.metaKey||e.altKey)return;
    var t=e.target,tag=t&&t.tagName?t.tagName.toLowerCase():"";
    if(tag==="input"||tag==="textarea"||tag==="select")return;
    var k=e.key;
    if(etat==="jeu"||etat==="pause"){
      if(k==="ArrowLeft"||k==="q"||k==="Q"||k==="a"||k==="A"){e.preventDefault();gauche();}
      else if(k==="ArrowRight"||k==="d"||k==="D"){e.preventDefault();droite();}
      else if(k==="ArrowUp"||k===" "||k==="z"||k==="Z"||k==="w"||k==="W"){e.preventDefault();if(etat==="pause"&&k===" ")reprendre();else saut();}
      else if(k==="ArrowDown"){e.preventDefault();}
      else if(k==="p"||k==="P"){e.preventDefault();if(etat==="jeu")pause();else reprendre();}
    }else if((etat==="attente"||etat==="fini")&&pret&&(k==="Enter"||k===" ")&&document.activeElement!==btn){
      e.preventDefault();lancer();
    }
  });

  var g0=null;
  cv.addEventListener("pointerdown",function(e){
    if(etat!=="jeu")return;
    g0={x:e.clientX,y:e.clientY,fait:false};
    try{cv.setPointerCapture(e.pointerId);}catch(x){}
  });
  cv.addEventListener("pointermove",function(e){
    if(!g0||g0.fait||etat!=="jeu")return;
    var dx=e.clientX-g0.x,dy=e.clientY-g0.y;
    if(Math.abs(dx)>26&&Math.abs(dx)>=Math.abs(dy)){if(dx<0)gauche();else droite();g0.fait=true;}
    else if(dy<-26&&Math.abs(dy)>Math.abs(dx)){saut();g0.fait=true;}
  });
  cv.addEventListener("pointerup",function(e){
    if(g0&&!g0.fait&&Math.abs(e.clientX-g0.x)<10&&Math.abs(e.clientY-g0.y)<10)saut();
    g0=null;
  });
  cv.addEventListener("pointercancel",function(){g0=null;});

  btn.addEventListener("click",function(){
    if(!pret)return;
    if(etat==="pause")reprendre();else lancer();
  });

  document.addEventListener("visibilitychange",function(){if(document.hidden)pause();});
  window.addEventListener("blur",pause);
  window.addEventListener("resize",function(){if(actif()&&etat!=="jeu"&&etat!=="crash")dessiner();});

  window.devPatinage=function(){try{localStorage.removeItem(CLE_RECORD);}catch(e){}location.reload();};

  /* ===================== OUVERTURE : la page n’existe qu’à partir du 12 décembre ===================== */
  function activer(){
    majImage();
    afficher();
    window.requestAnimationFrame(function(){dessiner();});
  }
  function verifier(){
    if(!window.caseOuverte)return;
    window.caseOuverte(NUMERO_CASE).then(function(o){
      if(!o){if(actif())location.hash="#a-venir";return;}
      pret=true;btn.disabled=false;
      if(actif())activer();
    });
  }
  window.addEventListener("hashchange",function(){
    if(actif()){if(pret)activer();else verifier();}
    else if(etat==="jeu")pause();
  });
  btn.disabled=true;
  if(actif())verifier();
})();
