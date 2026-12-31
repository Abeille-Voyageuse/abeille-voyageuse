/* Case 1 de 2027 : feu d’artifice en pixel art, dans le style de la marguerite (180×240, sans lissage). */
(function(){
  var cv=document.getElementById("fa-cv");if(!cv)return;
  var sec=document.getElementById("feu-2027"),btn=document.getElementById("fa-lancer"),ctx=cv.getContext("2d"),W=180,H=240;
  var reduit=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  ctx.imageSmoothingEnabled=false;

  /* ciel tramé, collines et herbe : mêmes couleurs que la marguerite */
  var fond=document.createElement("canvas");fond.width=W;fond.height=H;
  (function(){
    var x=fond.getContext("2d"),B=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]],X,Y,v,k,t,i;
    for(Y=0;Y<H;Y++){v=Math.min(1,Y/(H*.8))*7;for(X=0;X<W;X++){k=Math.min(7,Math.floor(v)+(v%1>B[Y%4][X%4]/16?1:0));t=k/7;
      x.fillStyle="rgb("+[8+102*t|0,12+58*t|0,58+92*t|0]+")";x.fillRect(X,Y,1,1);}}
    for(X=0;X<W;X++){
      var a=Math.floor(172+9*Math.sin(X*.035)+5*Math.sin(X*.09+1)),b=Math.floor(190+4*Math.sin(X*.06+2));
      x.fillStyle="#1c266e";x.fillRect(X,a,1,H-a);x.fillStyle="#144632";x.fillRect(X,b,1,H-b);
    }
    x.fillStyle="#1e5a28";x.fillRect(0,202,W,H-202);
    for(i=0;i<70;i++){x.fillStyle=["#3c963c","#287832","#5ab446"][i%3];x.fillRect(i*53%W,196+i*29%38,1,3+i%7);}
  })();

  var abeille=null,bop=null,P=window.POLLEN||{};
  function charger(src,large,pret){
    if(!src)return;var im=new Image();
    im.onload=function(){var c=document.createElement("canvas");c.width=large;c.height=Math.round(large*im.height/im.width);
      c.getContext("2d").drawImage(im,0,0,c.width,c.height);pret(c);dessiner();};
    im.src=src;
  }
  charger(P.orig||"ABEILLE_TRANSPARENTE.png",38,function(c){abeille=c;});
  charger(P.coccinelle,32,function(c){bop=c;});

  var fusees=[],eclats=[],t=0,raf=0,fin=0;
  function dessiner(){
    ctx.drawImage(fond,0,0);
    var i,e;
    for(i=0;i<45;i++){ctx.fillStyle=Math.sin(t*.05+i)>.6?"#fff":"#8f8fd0";ctx.fillRect(2+i*71%(W-4),2+i*37%118,1,1);}
    fusees.forEach(function(f){if(f.attente>0)return;ctx.fillStyle="#fff3b0";ctx.fillRect(f.x|0,f.y|0,2,2);ctx.fillStyle="#f29a14";ctx.fillRect(f.x|0,(f.y|0)+3,1,4);});
    for(i=0;i<eclats.length;i++){e=eclats[i];if(e.age>e.tenue&&(e.age+i)%3===0)continue;
      ctx.fillStyle=(e.age+i*7)%23===0?"#fff":e.c;ctx.fillRect(e.x|0,e.y|0,2,2);}
    voler(abeille,Math.sin(t*.03)*44-22,148+Math.sin(t*.11)*6,Math.cos(t*.03)>0);
    voler(bop,Math.sin(t*.03+2.2)*44+22,166+Math.sin(t*.09+1)*5,Math.cos(t*.03+2.2)>0);
  }
  function voler(m,dx,y,retourne){
    if(!m)return;var x=W/2-m.width/2+dx|0;
    ctx.save();if(retourne){ctx.translate(2*x+m.width,0);ctx.scale(-1,1);}ctx.drawImage(m,x,y|0);ctx.restore();
  }
  /* Chaque fusée dessine une forme : marguerite, trèfle de Galway, alvéole, cœur, puis « 2027 » */
  function courbe(n,fn){var l=[],i;for(i=0;i<n;i++)l.push(fn(i/n*Math.PI*2));return l;}
  function coeur(k){return courbe(60,function(a){return [16*Math.pow(Math.sin(a),3)*k,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*k,"#f4a6b8"];});}
  function marguerite(){return courbe(90,function(a){var r=14+12*Math.abs(Math.sin(a*4));return [Math.cos(a)*r,Math.sin(a)*r,"#ffffff"];})
    .concat(courbe(24,function(a){return [Math.cos(a)*7,Math.sin(a)*7,"#ffc93c"];}),courbe(10,function(a){return [Math.cos(a)*3,Math.sin(a)*3,"#ffc93c"];}));}
  function trefle(){var l=[],k;[-Math.PI/2,Math.PI/6,Math.PI*5/6].forEach(function(d){
      for(k=0;k<30;k++){var a=k/30*Math.PI*2,u=16*Math.pow(Math.sin(a),3)*.75,v=(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*.75+13,c=Math.cos(d),n=Math.sin(d);
        l.push([v*c-u*n,v*n+u*c,"#7ee06a"]);}});
    for(k=0;k<12;k++)l.push([k*.5,6+k*2,"#7ee06a"]);return l;}
  function alveoles(){var l=[];[[0,0],[21,0],[-21,0],[10.5,18],[-10.5,18],[10.5,-18],[-10.5,-18]].forEach(function(c){
      for(var i=0;i<6;i++){var a=Math.PI/6+i*Math.PI/3,b=a+Math.PI/3;for(var k=0;k<5;k++)
        l.push([c[0]+12*(Math.cos(a)+(Math.cos(b)-Math.cos(a))*k/5),c[1]+12*(Math.sin(a)+(Math.sin(b)-Math.sin(a))*k/5),"#ffc93c"]);}});return l;}
  function annee(){var G={"2":["111","001","111","100","111"],"0":["111","101","101","101","111"],"7":["111","001","010","010","010"]},l=[];
    "2027".split("").forEach(function(ch,n){G[ch].forEach(function(r,y){r.split("").forEach(function(v,x){if(v==="1")for(var i=0;i<4;i++)
      l.push([(n*4+x)*9-68+(i%2)*4,y*9-18+(i>1?4:0),["#ffe14d","#00d4f5","#d16fd6","#ff6b5e"][n]]);});});});return l;}
  function exploser(x,y,forme,tenue){
    forme.forEach(function(p){eclats.push({x:x,y:y,x0:x,y0:y,tx:x+p[0],ty:y+p[1],c:p[2],age:0,tenue:tenue,vie:tenue+30+Math.random()*25});});
  }
  function avancer(e){
    e.age++;
    if(e.age<=e.tenue){var k=1-Math.pow(1-Math.min(1,e.age/22),3);e.x=e.x0+(e.tx-e.x0)*k;e.y=e.y0+(e.ty-e.y0)*k;}
    else{e.x+=(Math.random()-.5)*.6;e.y+=(e.age-e.tenue)*.035;}
    return e.age<e.vie;
  }
  function pas(){
    t++;
    fusees=fusees.filter(function(f){
      if(f.attente>0){f.attente--;return true;}
      f.y-=3.2;if(f.y>f.cible)return true;exploser(f.x,f.y,f.forme,f.tenue);return false;
    });
    eclats=eclats.filter(avancer);
    dessiner();
    if(!fusees.length&&!eclats.length&&fin>0){fin=0;btn.textContent="Encore !";}
  }
  var avant=0;
  function boucle(now){
    raf=0;if(!sec.classList.contains("on"))return;
    if(now-avant>30){avant=now;pas();}
    raf=requestAnimationFrame(boucle);
  }
  function lancer(){
    fin=1;fusees=[];eclats=[];
    if(reduit){exploser(90,70,annee(),999);exploser(90,120,coeur(1.3),999);eclats.forEach(function(e){e.x=e.tx;e.y=e.ty;});dessiner();return;}
    [[48,58,marguerite(),0],[130,76,trefle(),42],[62,92,alveoles(),84],[118,54,coeur(1.7),126]].forEach(function(f){
      fusees.push({x:f[0],y:196,cible:f[1],forme:f[2],attente:f[3],tenue:48});});
    fusees.push({x:90,y:196,cible:64,forme:annee(),attente:215,tenue:130});
    fusees.push({x:90,y:196,cible:114,forme:coeur(1.3),attente:240,tenue:105});
    marcher();
  }
  function marcher(){if(!raf&&!reduit)raf=requestAnimationFrame(boucle);}
  btn.addEventListener("click",lancer);cv.addEventListener("click",lancer);
  function arrivee(){
    if(location.hash!=="#feu-2027")return;
    fusees=[];eclats=[];btn.textContent="Lancer le feu d’artifice";dessiner();setTimeout(marcher,50);
  }
  window.addEventListener("hashchange",arrivee);dessiner();arrivee();
})();
