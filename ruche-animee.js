/* Ruche vivante : les alvéoles se plient doucement autour de la souris (ou d’un point qui flâne si personne ne bouge) */
(function(){
  var cv=document.getElementById("ruche");if(!cv)return;
  var cx=cv.getContext("2d"),W,H,d,R,
      reduit=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,
      m={x:.5,y:.4,tx:.5,ty:.4},dernier=-1e9,couleur="rgba(200,145,20,.22)",tc=-1e9;
  function taille(){d=Math.min(window.devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);R=W<700?26:34;}
  window.addEventListener("pointermove",function(e){m.tx=e.clientX/W;m.ty=e.clientY/H;dernier=performance.now();},{passive:true});
  window.addEventListener("resize",function(){taille();dessiner(performance.now());});
  function dessiner(t){
    if(t-tc>800){var v=getComputedStyle(document.documentElement).getPropertyValue("--ruche").trim();if(v)couleur="rgba("+v+")";tc=t;}
    if(!reduit){
      if(t-dernier>2500){m.tx=.5+.34*Math.sin(t/5200);m.ty=.45+.3*Math.sin(t/7300+1);}   /* point qui flâne quand personne ne bouge */
      m.x+=(m.tx-m.x)*.06;m.y+=(m.ty-m.y)*.06;
    }
    var mx=m.x*W,my=m.y*H,s2=2*Math.pow(Math.max(W,H)*.2,2),A=reduit?0:R*.9,T=reduit?0:t;
    function P(x,y){   /* déplacement d’un sommet */
      var dx=x-mx,dy=y-my,g=Math.exp(-(dx*dx+dy*dy)/s2);
      return [x+dx*.55*g*A/R+Math.sin(y*.011+T/2600)*2.2+(m.x-.5)*-14,y+dy*.55*g*A/R+Math.sin(x*.009+T/3100)*2.2+(m.y-.5)*-14];
    }
    cx.clearRect(0,0,W,H);cx.strokeStyle=couleur;cx.lineWidth=.8;cx.lineJoin="round";cx.beginPath();
    var w=Math.sqrt(3)*R,h=1.5*R;
    for(var r=-2,row=0;r*h<H+2*R;r++,row++){
      for(var c=-2;c*w<W+2*w;c++){
        var x=c*w+((r&1)?w/2:0),y=r*h;
        var v5=P(x-w/2,y-R/2),v0=P(x,y-R),v1=P(x+w/2,y-R/2),v2=P(x+w/2,y+R/2);
        cx.moveTo(v5[0],v5[1]);cx.lineTo(v0[0],v0[1]);cx.lineTo(v1[0],v1[1]);cx.lineTo(v2[0],v2[1]);
      }
    }
    cx.stroke();
    if(!reduit)requestAnimationFrame(dessiner);
  }
  taille();dessiner(performance.now());
})();
