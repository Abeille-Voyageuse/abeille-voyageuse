(function(){
  var cv=document.getElementById("pollen"),cx=cv.getContext("2d"),W,H,d,P=[],raf,
      reduit=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,
      couleurs=["247,197,49","244,166,184","247,220,91","0,220,249","209,111,214"];
  function taille(){d=Math.min(window.devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);}
  function init(){
    var n=Math.round(Math.min(44,Math.max(18,W*H/30000)));P=[];
    for(var i=0;i<n;i++)P.push({x:Math.random()*W,y:Math.random()*H,r:1.5+Math.random()*3.2,v:.12+Math.random()*.3,p:Math.random()*6.28,a:.25+Math.random()*.4,c:couleurs[i%couleurs.length]});
  }
  function dessiner(t){
    cx.clearRect(0,0,W,H);
    for(var i=0;i<P.length;i++){
      var q=P[i];
      if(!reduit){q.y-=q.v;q.x+=Math.sin(t/1800+q.p)*.35;if(q.y<-10){q.y=H+10;q.x=Math.random()*W;}if(q.x<-10)q.x=W+10;if(q.x>W+10)q.x=-10;}
      var g=cx.createRadialGradient(q.x,q.y,0,q.x,q.y,q.r*3);
      g.addColorStop(0,"rgba("+q.c+","+q.a+")");g.addColorStop(.4,"rgba("+q.c+","+q.a*.55+")");g.addColorStop(1,"rgba("+q.c+",0)");
      cx.fillStyle=g;cx.beginPath();cx.arc(q.x,q.y,q.r*3,0,6.283);cx.fill();
    }
    if(!reduit)raf=requestAnimationFrame(dessiner);
  }
  taille();init();dessiner(0);
  document.addEventListener("abeille:change",function(e){
    var c=e.detail&&e.detail.pal;if(!c)return;
    for(var i=0;i<c.length;i++)couleurs[i]=c[i];
    for(var j=0;j<P.length;j++)P[j].c=couleurs[j%couleurs.length];
    if(reduit)dessiner(0);
  });
  window.addEventListener("resize",function(){taille();init();if(reduit)dessiner(0);});
})();
