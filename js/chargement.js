(function(){
  var ld=document.getElementById("chargement"),im=document.getElementById("ld-bee"),src=document.querySelector("#transition .bee"),n=document.getElementById("ld-n");
  if(!ld||!im)return;
  if(document.documentElement.classList.contains("arrive")){ld.remove();return;}   /* on revient du dashboard */
  if(src)im.src=src.src;
  var t0=performance.now(),D=1450,SORTIE=550,P={x:.5,y:.7};   /* P : centre du corps de l’abeille, point autour duquel elle grossit */
  function ease(p){return p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;}
  function sortie(){
    var r=im.getBoundingClientRect(),W=window.innerWidth,H=window.innerHeight;
    var x0=r.left,y0=r.top,w0=r.width,h0=r.height,ratio=h0/w0;
    var px0=x0+P.x*w0,py0=y0+P.y*h0,px1=W/2,py1=H/2;
    var k=Math.max(W,H)*3.5/w0;
    /* l’abeille qui grossit (par-dessus), pendant que le trou en forme d’abeille laisse voir le site */
    var g=document.createElement("img");
    g.id="ld-grand";g.alt="";g.src=im.src;g.className="on";
    g.style.width=w0+"px";g.style.height=h0+"px";
    document.body.appendChild(g);
    var url="url("+im.src+")";
    ld.style.setProperty("-webkit-mask-image","linear-gradient(#000,#000),"+url);
    ld.style.setProperty("mask-image","linear-gradient(#000,#000),"+url);
    ld.style.setProperty("-webkit-mask-repeat","no-repeat");ld.style.setProperty("mask-repeat","no-repeat");
    ld.style.setProperty("-webkit-mask-composite","xor");ld.style.setProperty("mask-composite","exclude");
    ld.style.animation="none";
    ld.classList.add("sort");
    var ts=null;
    function f(now){
      if(ts===null)ts=now;
      var p=Math.min(1,(now-ts)/SORTIE),e=Math.pow(p,1.5);
      var sc=Math.pow(k,e),w=w0*sc,h=w*ratio;
      var px=px0+(px1-px0)*e,py=py0+(py1-py0)*e;
      var mx=px-P.x*w,my=py-P.y*h;
      ld.style.setProperty("-webkit-mask-size","100% 100%,"+w+"px "+h+"px");ld.style.setProperty("mask-size","100% 100%,"+w+"px "+h+"px");
      ld.style.setProperty("-webkit-mask-position","0 0,"+mx+"px "+my+"px");ld.style.setProperty("mask-position","0 0,"+mx+"px "+my+"px");
      g.style.transform="translate3d("+mx+"px,"+my+"px,0) scale("+sc+")";
      g.style.opacity=Math.max(0,1-p*2.6);
      if(p<1)requestAnimationFrame(f);
      else{ld.remove();g.remove();}
    }
    requestAnimationFrame(f);
  }
  (function tic(now){
    var p=Math.min(1,(now-t0)/D);
    n.textContent=Math.round(ease(p)*100);
    if(p<1)requestAnimationFrame(tic);else sortie();
  })(t0);
})();
