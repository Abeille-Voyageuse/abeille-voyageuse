/* Case 1 du calendrier de l’Avent : le sapin. On construit l’arbre (étages, couleur, pot, étoile) puis on le décore :
   une guirlande LED qu’on peut allumer (la scène passe alors « de nuit »), des décorations (Big Ben, maison de canal) qu’on déplace sur l’arbre,
   et, en dernière catégorie, les cadeaux : une lettre posée au pied du sapin (case 1) et, depuis la case 7, un paquet qui s’ouvre sur un poème écrit sous nos yeux par une abeille. Menu par catégories dans le panneau de droite.
   Le groupe <g id="sp-deco"> reçoit les décorations ; d’autres arriveront (achat + glisser-déposer).
   L’état est gardé sur l’appareil (clé « abeille-sapin »). */
(function(){
  var sec=document.getElementById("sapin");if(!sec)return;
  var $=function(i){return document.getElementById(i);};
  var CLE="abeille-sapin",MIN=2,MAX=6,NS="http://www.w3.org/2000/svg",CX=150,BASE0=290,PAS=34,HAUT=74;
  var ESSENCES={vert:{n:"Vert",c:"#2e6b4c",o:"#1f4d3a"},givre:{n:"Givré",c:"#9fd0c0",o:"#6fa898"},rose:{n:"Rose",c:"#f4a6b8",o:"#e07f9c"},bleu:{n:"Bleu nuit",c:"#3f63a8",o:"#2b467f"},neige:{n:"Neigeux",c:"#eef4fa",o:"#c3d3e6"},violet:{n:"Violet",c:"#b07cd6",o:"#8c55b8"},or:{n:"Doré",c:"#e6bf4f",o:"#c49a2c"},rouge:{n:"Rouge",c:"#e8523f",o:"#b8372b"}};
  var POTS={miel:{n:"Pot de miel",c:"#f7c531",r:"#d16fd6"},rose:{n:"Pot rose",c:"#f4a6b8",r:"#1f4d3a"},bois:{n:"Seau en bois",c:"#b9835a",r:"#8a5a38"},coccinelle:{n:"Pot coccinelle",c:"#e8352b",r:"#2b2416"},delft:{n:"Bleu de Delft",c:"#f8fbff",r:"#1f4fb0"},or:{n:"Pot doré",c:"#e6bf4f",r:"#b8860b"},violet:{n:"Pot violet",c:"#b07cd6",r:"#f7c531"}};
  var LEDSETS={multi:{n:"Multicolore",c:["#f4a6b8","#f7dc5b","#00dcf9","#d16fd6","#8bd96b"]},chaud:{n:"Blanc chaud",c:["#ffe9a8","#ffd36b","#fff3c9"]},rose:{n:"Rose",c:["#f4a6b8","#ff7fa8","#ffc4d6"]},glace:{n:"Glacé",c:["#bfeaff","#7fd0ff","#e6f7ff","#8fb4ff"]},feu:{n:"Rouge & or",c:["#ff5a44","#ffb030","#f7dc5b"]}};
  var RYTHMES={scint:{n:"Scintillement"},fixe:{n:"Fixe"},vite:{n:"Clignotant"}};
  var GIRL={aucune:{n:"Aucune"},perles:{n:"Perles"},or:{n:"Cheveux d’ange"},pompons:{n:"Pompons"}};
  var FONDS={miel:{n:"Miel"},rose:{n:"Rose"},ciel:{n:"Ciel d’hiver"},foret:{n:"Forêt"}};
  var SOMMETS={etoile:{n:"Étoile"},coeur:{n:"Cœur"},flocon:{n:"Flocon"},abeille:{n:"Abeille"},coccinelle:{n:"Coccinelle"},aucun:{n:"Aucun"}};
  var PHRASES={2:"Un petit sapin tout simple.",3:"Il commence à avoir de l’allure.",4:"Un beau sapin, bien fourni.",5:"Presque aussi haut que la ruche !",6:"Majestueux, digne d’une reine des abeilles."};
  var DEFAUT={t:3,e:"vert",p:"miel",s:"etoile",g:false,l:false,c:false,d:{},o:[],lp:"multi",ry:"scint",gp:"aucune",f:"miel",n:false,so:false},DEC=110,etat=copie(DEFAUT),nouveau=-1;
  var reduit=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  function copie(o){return JSON.parse(JSON.stringify(o));}
  try{
    var b=JSON.parse(localStorage.getItem(CLE)||"null");
    if(b&&typeof b==="object"){
      if(b.t>=MIN&&b.t<=MAX)etat.t=b.t|0;
      if(ESSENCES[b.e])etat.e=b.e;
      if(POTS[b.p])etat.p=b.p;
      if(SOMMETS[b.s])etat.s=b.s;else if(b.s===false)etat.s="aucun";
      if(LEDSETS[b.lp])etat.lp=b.lp;if(RYTHMES[b.ry])etat.ry=b.ry;if(GIRL[b.gp])etat.gp=b.gp;if(FONDS[b.f])etat.f=b.f;
      if(b.n===true)etat.n=true;if(b.so===true)etat.so=true;
      if(typeof b.g==="boolean")etat.g=b.g;
      if(etat.g&&typeof b.l==="boolean")etat.l=b.l;
      /* décorations posées : { clé: {x,y} } (ancien format : Big Ben seul avec o / ox / oy) */
      if(b.d&&typeof b.d==="object"){
        Object.keys(b.d).forEach(function(k){var v=b.d[k];if(v&&isFinite(v.x)&&isFinite(v.y))etat.d[k]={x:+v.x,y:+v.y};});
      }else if(b.o===true&&isFinite(b.ox)&&isFinite(b.oy)){etat.d.bigben={x:+b.ox,y:+b.oy};}
      if(typeof b.c==="boolean")etat.c=b.c;
    }
  }catch(e){}
  function sauver(){try{localStorage.setItem(CLE,JSON.stringify(etat));}catch(e){}}
  function ne(tag,attrs){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);return e;}
  function vider(g){while(g.firstChild)g.removeChild(g.firstChild);}
  var INK="var(--ink)";

  /* Un étage : triangle à bord festonné, plus sombre côté droit */
  function chemin(i,moitie){
    var base=BASE0-i*PAS,apex=base-HAUT,w=214-i*30,r=CX+w/2,k=4,seg=w/k,n=moitie?k/2:k,x0,x1,j,d="M"+CX+" "+apex+"L"+r+" "+(base-6);
    for(j=0;j<n;j++){x0=r-j*seg;x1=r-(j+1)*seg;d+="Q"+((x0+x1)/2)+" "+(base+12)+" "+x1+" "+(base-6);}
    return d+"Z";
  }
  function dessinerArbre(){
    var g=$("sp-arbre"),E=ESSENCES[etat.e],i,gi;
    vider(g);
    for(i=0;i<etat.t;i++){
      gi=ne("g",{});
      if(i===nouveau&&!reduit)gi.setAttribute("class","sp-nouv");
      gi.appendChild(ne("path",{d:chemin(i,false),fill:E.c}));
      gi.appendChild(ne("path",{d:chemin(i,true),fill:E.o,opacity:".5"}));
      gi.appendChild(ne("path",{d:chemin(i,false),fill:"none",stroke:INK,"stroke-width":"2.5"}));
      g.appendChild(gi);
    }
  }
  function dessinerTronc(){
    var g=$("sp-tronc");vider(g);
    g.appendChild(ne("rect",{x:138,y:292,width:24,height:24,fill:"#8a5a38",stroke:INK,"stroke-width":"2.5"}));
  }
  function dessinerPot(){
    var g=$("sp-pot"),P=POTS[etat.p];vider(g);
    g.appendChild(ne("path",{d:"M100 320L108 352L192 352L200 320Z",fill:P.c,stroke:INK,"stroke-width":"2.5"}));
    if(etat.p==="coccinelle")[[122,333],[150,343],[178,333]].forEach(function(c){g.appendChild(ne("circle",{cx:c[0],cy:c[1],r:4.5,fill:"#2b2416"}));});
    g.appendChild(ne("rect",{x:92,y:306,width:116,height:15,rx:5,fill:P.r,stroke:INK,"stroke-width":"2.5"}));
  }
  function flocon(){var P="M0 -15V15M-13 -7.5L13 7.5M-13 7.5L13 -7.5";return '<g fill="none" stroke-linecap="round"><path d="'+P+'" stroke="'+INK+'" stroke-width="6"/><path d="'+P+'" stroke="#bfe6ff" stroke-width="3"/></g>';}
  function dessinerEtoile(){
    var g=$("sp-etoile"),i,pts=[],a,rr,h,cy=BASE0-(etat.t-1)*PAS-HAUT+4,s=etat.s;vider(g);
    if(s==="aucun")return;
    if(s==="etoile"){
      for(i=0;i<10;i++){a=-Math.PI/2+i*Math.PI/5;rr=i%2?7:16;pts.push((CX+rr*Math.cos(a)).toFixed(1)+","+(cy+rr*Math.sin(a)).toFixed(1));}
      g.appendChild(ne("polygon",{points:pts.join(" "),fill:"#f7c531",stroke:INK,"stroke-width":"2.5"}));return;
    }
    h=ne("g",{transform:"translate("+CX+" "+(cy-3)+")"});
    h.innerHTML=s==="coeur"?'<path d="M0 10C-24 -8-10-21 0-9C10-21 24-8 0 10Z" fill="#e8352b" stroke="'+INK+'" stroke-width="2.5" stroke-linejoin="round"/>'
      :s==="flocon"?flocon():IMGS[s]&&IMGS[s].ok?'<use href="#sp-i-'+s+'" x="'+(-IMGS[s].w*.5).toFixed(1)+'" y="'+(-IMGS[s].h*.8).toFixed(1)+'"/>'
      :'<g transform="translate(0 -8) scale(.9)">'+(s==="abeille"?abeilleCorps():coccinelleCorps())+'</g>';
    g.appendChild(h);
  }
  function dessinerFond(){
    var g=$("sp-fond"),pts=[[40,50,3],[470,70,2.5],[90,150,2],[430,170,3],[30,260,2.5],[490,250,2],[150,90,2],[380,40,2],[210,30,2],[320,110,2.5],[60,330,2],[460,320,2.5]];
    vider(g);
    pts.forEach(function(p){g.appendChild(ne("circle",{cx:p[0],cy:p[1],r:p[2],fill:"rgba(247,197,49,.55)"}));});
    if(etat.so)g.appendChild(ne("ellipse",{cx:260,cy:358,rx:218,ry:20,fill:"#f4f8ff",stroke:INK,"stroke-width":"2.5"}));
    $("sp-scene").setAttribute("data-fond",etat.f);
  }
  function dessinerNeige(){
    var g=$("sp-neige"),i;vider(g);
    if(!etat.n)return;
    for(i=0;i<34;i++)g.appendChild(ne("circle",{"class":"sp-flo",cx:(i*89)%520+4,cy:0,r:(1.5+(i%3)*.8).toFixed(1),fill:"#fff",stroke:"rgba(90,140,200,.6)","stroke-width":".8",
      style:"animation-duration:"+(6+(i%5)*1.8).toFixed(1)+"s;animation-delay:-"+((i*1.3)%9).toFixed(1)+"s;transform:translateY("+((i*83)%360)+"px)"}));
  }

  /* Guirlande LED : un feston par étage, ampoules réparties le long du fil */
  function dessinerGuirlande(){
    var g=$("sp-deco"),i,j,k,idx=0,base,y0,w,hw,sag,x0,x2,cy,n,t,u,x,y,bulbe,lumiere;
    vider(g);
    g.setAttribute("class",(etat.l?"sp-on ":"")+"sp-"+etat.ry);
    if(!etat.g)return;
    for(i=0;i<etat.t;i++){
      base=BASE0-i*PAS;y0=base-22;w=214-i*30;
      hw=(w/2)*((y0-(base-HAUT))/(HAUT-6))*.92;
      sag=9+hw*.08;x0=CX-hw;x2=CX+hw;cy=y0+2*sag;
      g.appendChild(ne("path",{"class":"sp-fil",d:"M"+x0.toFixed(1)+" "+y0+"Q"+CX+" "+cy.toFixed(1)+" "+x2.toFixed(1)+" "+y0}));
      n=Math.max(3,Math.round(hw*2/20));
      for(j=0;j<n;j++){
        t=(j+.5)/n;u=1-t;
        x=u*u*x0+2*u*t*CX+t*t*x2;y=u*u*y0+2*u*t*cy+t*t*y0;
        k=idx%LEDSETS[etat.lp].c.length;
        bulbe=ne("g",{"class":"sp-led",style:"--c:"+LEDSETS[etat.lp].c[k]});
        lumiere=ne("circle",{"class":"sp-halo",cx:x.toFixed(1),cy:(y+4).toFixed(1),r:9,filter:"url(#sp-flou)",style:"animation-delay:"+((idx%4)*.45).toFixed(2)+"s"});
        bulbe.appendChild(lumiere);
        bulbe.appendChild(ne("rect",{x:(x-1.4).toFixed(1),y:(y-1).toFixed(1),width:2.8,height:3.4,fill:INK}));
        bulbe.appendChild(ne("ellipse",{"class":"sp-amp",cx:x.toFixed(1),cy:(y+4.2).toFixed(1),rx:3.3,ry:4.4,stroke:INK,"stroke-width":"1.3"}));
        g.appendChild(bulbe);idx++;
      }
    }
  }


  /* Deuxième guirlande (sans lumière) : perles, cheveux d’ange ou pompons, un feston par étage */
  function dessinerGuir2(){
    var g=$("sp-guir2"),S,i,base,y0,hw,sag,cy,d;vider(g);
    if(etat.gp==="aucune")return;
    S={perles:[[8,INK,"0 9",0],[5.6,"#fff6e0","0 9",0]],or:[[7,"#b8860b","",0],[4.4,"#f7c531","1.8 1.4",0]],pompons:[[11,INK,"0 16",0],[11,INK,"0 16",8],[8,"#f4a6b8","0 16",0],[8,"#d16fd6","0 16",8]]}[etat.gp];
    for(i=0;i<etat.t;i++){
      base=BASE0-i*PAS;y0=base-34;hw=((214-i*30)/2)*((y0-(base-HAUT))/(HAUT-6))*.9;sag=7+hw*.07;cy=y0+2*sag;
      d="M"+(CX-hw).toFixed(1)+" "+y0+"Q"+CX+" "+cy.toFixed(1)+" "+(CX+hw).toFixed(1)+" "+y0;
      S.forEach(function(s){g.appendChild(ne("path",{d:d,fill:"none",stroke:s[1],"stroke-width":s[0],"stroke-linecap":etat.gp==="or"?"butt":"round","stroke-dasharray":s[2]||"none","stroke-dashoffset":s[3]}));});
    }
  }

  /* Décorations à suspendre : chacune se pose d’un clic, se déplace en glissant (ou aux flèches) et reste sur l’arbre */
  function largeurArbre(y){
    var m=0,i,base,apex,f;
    for(i=0;i<etat.t;i++){base=BASE0-i*PAS;apex=base-HAUT;if(y<apex)continue;f=Math.min(1,(y-apex)/(HAUT-6));m=Math.max(m,(214-i*30)/2*f);}
    return m;
  }
  function caler(x,y,h){
    var ymin=BASE0-(etat.t-1)*PAS-HAUT+24,ymax=Math.max(ymin,305-h),l;
    y=Math.max(ymin,Math.min(ymax,y));l=largeurArbre(y)*.8;
    return {x:Math.max(CX-l,Math.min(CX+l,x)),y:y};
  }
  function bigBen(){
    var t="",k,a,x1,y1,x2,y2;
    for(k=0;k<12;k++){a=k*Math.PI/6;x1=7.9*Math.sin(a);y1=92-7.9*Math.cos(a);x2=9.4*Math.sin(a);y2=92-9.4*Math.cos(a);t+='<path d="M'+x1.toFixed(1)+' '+y1.toFixed(1)+'L'+x2.toFixed(1)+' '+y2.toFixed(1)+'" stroke="#b8860b" stroke-width="1"/>';}
    return '<path d="M-1.6 24V3Q0 -1 1.6 3V24" fill="none" stroke="#d9a520" stroke-width="1.6" stroke-linecap="round"/>'
      +'<path d="M0 24L12 52L18 58V150H-18V58L-12 52Z" fill="#c98f3f" stroke="#d9a520" stroke-width="2.4" stroke-linejoin="round"/>'
      +'<polygon points="-5.1,38 5.1,38 12,52 -12,52" fill="#2b2416"/>'
      +'<circle cx="0" cy="45" r="2.8" fill="#2f4cc4" stroke="#e6b422" stroke-width="1"/>'
      +'<rect x="-17" y="59" width="34" height="10" fill="#2b2416"/>'
      +'<circle cx="-9" cy="64" r="2.6" fill="#f3f4e7" stroke="#e6b422" stroke-width="1"/><circle cx="0" cy="64" r="2.6" fill="#f3f4e7" stroke="#e6b422" stroke-width="1"/><circle cx="9" cy="64" r="2.6" fill="#f3f4e7" stroke="#e6b422" stroke-width="1"/>'
      +'<path d="M-10 112V150M0 112V150M10 112V150" stroke="#e0a85a" stroke-width=".8" opacity=".6"/>'
      +'<path d="M-18 122H18M-18 132H18M-18 142H18" stroke="#e6b422" stroke-width="1.5"/>'
      +'<rect x="-17" y="74" width="34" height="36" fill="#1f3a7a" stroke="#d9a520" stroke-width="1.6"/>'
      +'<rect x="-15.2" y="75.8" width="30.4" height="32.4" fill="none" stroke="#7fa0f0" stroke-width="1.4" stroke-dasharray="1.2 2"/>'
      +'<rect x="-12" y="79" width="24" height="26" fill="#d9a520"/>'
      +'<circle cx="0" cy="92" r="10.2" fill="#f3f4e7" stroke="#b8860b" stroke-width="1.4"/>'+t
      +'<path d="M0 92V84.5M0 92H6.5" stroke="#b8860b" stroke-width="1.5" stroke-linecap="round" fill="none"/>';
  }
  /* Maison de canal d’Amsterdam, en faïence blanche peinte en bleu de Delft */
  function fen(cx,y,w,h){
    var x=cx-w/2;
    return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#f8fbff" stroke="#1f4fb0" stroke-width="1.2"/>'
      +'<path d="M'+cx+' '+y+'V'+(y+h)+'M'+x+' '+(y+h/3).toFixed(1)+'H'+(x+w)+'M'+x+' '+(y+2*h/3).toFixed(1)+'H'+(x+w)+'" stroke="#1f4fb0" stroke-width=".9" fill="none"/>';
  }
  function maison(){
    return '<path d="M-4 25L-2.5 4Q0 -1 2.5 4L4 25" fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
      +'<polygon points="-4,24 4,24 4,30 8,30 8,37 12,37 12,44 16,44 16,104 -16,104 -16,44 -12,44 -12,37 -8,37 -8,30 -4,30" fill="#f8fbff" stroke="#1f4fb0" stroke-width="2.4" stroke-linejoin="round"/>'
      +'<path d="M-4 30H-8M4 30H8M-8 37H-12M8 37H12M-12 44H-16M12 44H16M-4 24H4" stroke="#1f4fb0" stroke-width="3" stroke-linecap="round" fill="none"/>'
      +'<rect x="-2.6" y="33" width="5.2" height="5.2" fill="none" stroke="#1f4fb0" stroke-width="1.3"/>'
      +fen(-9,53,7,13)+fen(0,53,7,13)+fen(9,53,7,13)
      +fen(-9,71,7,13)+fen(0,71,7,13)+fen(9,71,7,13)
      +'<rect x="-13.5" y="87" width="8" height="17" fill="#f8fbff" stroke="#1f4fb0" stroke-width="1.2"/>'
      +'<path d="M-13.5 95.5H-5.5M-9.5 95.5V104M-13.5 99.5H-5.5" stroke="#1f4fb0" stroke-width=".9" fill="none"/>'
      +fen(3.5,88,6,7)+fen(11,88,6,7)+fen(3.5,97,6,7)+fen(11,97,6,7);
  }
  var DECOS={
    bigben:{n:"Big Ben",bt:"sp-bigben-btn",dessin:bigBen,ech:.46,ht:150,x:CX+36,y:222},
    maison:{n:"Maison de canal",bt:"sp-maison-btn",dessin:maison,ech:.6,ht:104,x:CX-38,y:226}
  };
  function placer(o,d,D){o.setAttribute("transform","translate("+d.x.toFixed(1)+" "+d.y.toFixed(1)+") scale("+(D.ech||1)+")");}
  function pointeur(e){
    var sv=$("sp-svg"),pt=sv.createSVGPoint(),q;
    pt.x=e.clientX;pt.y=e.clientY;q=pt.matrixTransform(sv.getScreenCTM().inverse());
    return {x:q.x-DEC,y:q.y};
  }

  /* Catalogue des décorations suspendues : chaque dessin est tracé autour de (0,0), le crochet, et se balance doucement. On en accroche autant qu’on veut. */
  var MAXO=40,sel=null,TYPES={},N="#2b2416";
  /* L’abeille et la coccinelle du site : mêmes images que l’écran de transition (POLLEN.orig) et le mode coccinelle (POLLEN.coccinelle).
     Chacune est déclarée une fois dans <defs>, puis réutilisée ; ax/ay = point du dos où s’accroche le fil. */
  var IMGS={abeille:{w:46,h:35,ax:.52,ay:.46},coccinelle:{w:50,h:38,ax:.52,ay:.47}};
  (function(){
    var P=window.POLLEN||{},src={abeille:P.orig,coccinelle:P.coccinelle},df=$("sp-svg").querySelector("defs");
    Object.keys(IMGS).forEach(function(k){
      if(!src[k]||!df){IMGS[k].ok=false;return;}
      df.appendChild(ne("image",{id:"sp-i-"+k,href:src[k],width:IMGS[k].w,height:IMGS[k].h}));IMGS[k].ok=true;
    });
  })();
  function pendu(k,corps){
    var I=IMGS[k],f=18;
    if(!I.ok)return fil(f)+'<g transform="translate(0 '+(f+16.5)+')">'+corps()+'</g>';
    return '<use href="#sp-i-'+k+'" x="'+(-I.w*I.ax).toFixed(1)+'" y="'+(f-I.h*I.ay).toFixed(1)+'"/>'+fil(f);
  }
  function fil(l){return '<path d="M0 0V'+l+'" stroke="#c9a43a" stroke-width="1.6" fill="none"/>';}
  function si(c,w){return ' fill="'+c+'" stroke="'+INK+'" stroke-width="'+(w||2.2)+'" stroke-linejoin="round"';}
  function T(k,g,e,n,ht,d){TYPES[k]={g:g,e:e,n:n,ht:ht,dessin:d,bal:true};}
  function abeilleCorps(){
    return '<ellipse cx="-11" cy="-2" rx="7" ry="10" transform="rotate(-25 -11 -2)"'+si("#eaf6ff",1.8)+' fill-opacity=".85"/><ellipse cx="11" cy="-2" rx="7" ry="10" transform="rotate(25 11 -2)"'+si("#eaf6ff",1.8)+' fill-opacity=".85"/>'
      +'<ellipse cx="0" cy="6" rx="9.5" ry="12"'+si("#f7c531")+'/><path d="M-9 3Q0 7 9 3M-8.6 10.5Q0 14.5 8.6 10.5" stroke="'+N+'" stroke-width="3.4" fill="none"/><path d="M-1.8 18L0 23.5L1.8 18Z" fill="'+N+'"/>'
      +'<circle cx="0" cy="-9" r="7.5"'+si("#f7c531")+'/><circle cx="-3" cy="-10" r="1.5" fill="'+N+'"/><circle cx="3" cy="-10" r="1.5" fill="'+N+'"/><circle cx="-5.3" cy="-7" r="1.5" fill="#f4a6b8"/><circle cx="5.3" cy="-7" r="1.5" fill="#f4a6b8"/>'
      +'<path d="M-2.6 -6Q0 -3.8 2.6 -6" stroke="'+N+'" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M-3 -16L-6 -21M3 -16L6 -21" stroke="'+INK+'" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="-6" cy="-21" r="1.7" fill="'+N+'"/><circle cx="6" cy="-21" r="1.7" fill="'+N+'"/>';
  }
  function coccinelleCorps(){
    return '<path d="M-10 6L-16 10M10 6L16 10M-12 0L-18 -1M12 0L18 -1M-10 -6L-15 -10M10 -6L15 -10" stroke="'+INK+'" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
      +'<ellipse cx="0" cy="-12" rx="7" ry="5.5"'+si(N)+'/><circle cx="0" cy="3" r="13"'+si("#e8352b")+'/><path d="M0 -10V16" stroke="'+N+'" stroke-width="1.8"/>'
      +'<circle cx="-6.5" cy="-1" r="2.6" fill="'+N+'"/><circle cx="6.5" cy="-1" r="2.6" fill="'+N+'"/><circle cx="-6" cy="8.5" r="2.3" fill="'+N+'"/><circle cx="6" cy="8.5" r="2.3" fill="'+N+'"/>'
      +'<circle cx="-2.6" cy="-13" r="1.3" fill="#fff"/><circle cx="2.6" cy="-13" r="1.3" fill="#fff"/><path d="M-2.5 -16.5Q-4 -21 -7 -21M2.5 -16.5Q4 -21 7 -21" stroke="'+INK+'" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
  }
  T("abeille","Les petites bêtes","🐝","Abeille qui pend",IMGS.abeille.ok?18+IMGS.abeille.h*(1-IMGS.abeille.ay):58,function(){return pendu("abeille",abeilleCorps);});
  T("coccinelle","Les petites bêtes","🐞","Coccinelle qui pend",IMGS.coccinelle.ok?18+IMGS.coccinelle.h*(1-IMGS.coccinelle.ay):52,function(){return pendu("coccinelle",coccinelleCorps);});
  function boule(c){var y=24;return fil(8)+'<rect x="-3.5" y="6" width="7" height="6" rx="1.5"'+si("#e6b422",1.6)+'/><circle cx="0" cy="'+y+'" r="13"'+si(c)+'/><ellipse cx="-5" cy="19" rx="2.6" ry="4.2" fill="#fff" opacity=".6" transform="rotate(30 -5 19)"/>';}
  [["rouge","🔴","#e8352b","rouge"],["doree","🟡","#f7c531","dorée"],["bleue","🔵","#3b7de0","bleue"],["rose","🩷","#f4a6b8","rose"],["violette","🟣","#d16fd6","violette"],["argent","⚪","#dfe4ec","argentée"]].forEach(function(c){
    T("boule-"+c[0],"Boules",c[1],"Boule "+c[3],38,function(){return boule(c[2]);});
  });
  T("flocon","Nature","❄️","Flocon",38,function(){return fil(6)+'<g transform="translate(0 22)">'+flocon()+'</g>';});
  /* Marguerite : la fleur du site (celle de l’animation de transition), copiée dans un <symbol> avec ses dégradés renommés pour ne pas entrer en conflit */
  var MARG=(function(){
    var sv=document.querySelector("#transition .fleur svg"),df=$("sp-svg").querySelector("defs"),sy;
    if(!sv||!df)return false;
    sy=ne("symbol",{id:"sp-i-marguerite",viewBox:"-114 -114 228 228"});
    sy.innerHTML=sv.innerHTML.replace(/id="petale"/g,'id="sp-fl-petale"').replace(/id="coeur"/g,'id="sp-fl-coeur"').replace(/#petale/g,"#sp-fl-petale").replace(/#coeur/g,"#sp-fl-coeur");
    df.appendChild(sy);return true;
  })();
  T("marguerite","Nature","🌼","Marguerite",MARG?50:46,function(){
    var s2="",i;
    if(MARG)return fil(8)+'<use href="#sp-i-marguerite" x="-22" y="6" width="44" height="44"/>';
    for(i=0;i<10;i++)s2+='<ellipse cx="0" cy="-11" rx="4" ry="7.5" transform="rotate('+i*36+')"'+si("#fff",1.5)+'/>';
    return fil(8)+'<g transform="translate(0 26)">'+s2+'<circle r="5"'+si("#f7c531",1.8)+'/></g>';});
  T("champignon","Nature","🍄","Champignon",41,function(){return fil(8)+'<path d="M-6 26V37Q0 41 6 37V26Z"'+si("#f3f4e7")+'/><path d="M-15 26Q-15 8 0 8Q15 8 15 26Z"'+si("#e8352b")+'/><circle cx="-6" cy="17" r="2.2" fill="#fff"/><circle cx="5" cy="14" r="2" fill="#fff"/><circle cx="8" cy="21" r="1.8" fill="#fff"/>';});
  T("pomme","Nature","🌰","Pomme de pin",40,function(){return fil(6)+'<path d="M0 6C-12 6 -14 24 -10 32C-6 40 6 40 10 32C14 24 12 6 0 6Z"'+si("#8a5a38")+'/><path d="M-9 16Q0 22 9 16M-10 24Q0 30 10 24M-7 32Q0 37 7 32" stroke="#5a3a22" stroke-width="1.6" fill="none"/>';});
  T("canne","Gourmandises","🍬","Canne à bonbon",51,function(){var P="M10 46V20Q10 6 0 6Q-10 6 -10 16";return fil(6)+'<g fill="none" stroke-linecap="round"><path d="'+P+'" stroke="'+INK+'" stroke-width="10.5"/><path d="'+P+'" stroke="#fff" stroke-width="7.5"/><path d="'+P+'" stroke="#e8352b" stroke-width="7.5" stroke-dasharray="4 5" stroke-linecap="butt"/></g>';});
  T("pain","Gourmandises","🍪","Bonhomme d’épice",46,function(){return fil(10)+'<g transform="translate(0 8)"'+si("#b9835a")+'><circle cx="0" cy="9" r="7"/><path d="M-6 15L-17 18Q-20 22 -15 24L-7 22L-9 34L-3 36L0 30L3 36L9 34L7 22L15 24Q20 22 17 18L6 15Z"/><circle cx="-2.6" cy="8" r="1" fill="'+INK+'" stroke="none"/><circle cx="2.6" cy="8" r="1" fill="'+INK+'" stroke="none"/><path d="M-2.5 11.5Q0 13.5 2.5 11.5" stroke="#fff" fill="none" stroke-width="1.2" stroke-linecap="round"/><circle cx="0" cy="21" r="1.3" fill="#e8352b" stroke="none"/><circle cx="0" cy="26" r="1.3" fill="#e8352b" stroke="none"/></g>';});
  T("miel","Gourmandises","🍯","Pot de miel",46,function(){return fil(12)+'<path d="M-13 21Q-16 35 -12 41Q0 45 12 41Q16 35 13 21Z"'+si("#f7c531")+'/><rect x="-14" y="12" width="28" height="9" rx="3"'+si("#d16fd6")+'/><ellipse cx="0" cy="32" rx="7" ry="5" fill="#fff6a8" stroke="'+INK+'" stroke-width="1.2"/>';});
  T("coeur","Fêtes","❤️","Cœur",34,function(){return fil(14)+'<path d="M0 34C-24 16-10 4 0 16C10 4 24 16 0 34Z"'+si("#e8352b")+'/><ellipse cx="-8" cy="15" rx="2" ry="3.2" fill="#fff" opacity=".6" transform="rotate(35 -8 15)"/>';});
  T("etoile","Fêtes","⭐","Étoile",40,function(){var p=[],i,a,r;for(i=0;i<10;i++){a=-Math.PI/2+i*Math.PI/5;r=i%2?6.5:15;p.push((r*Math.cos(a)).toFixed(1)+","+(25+r*Math.sin(a)).toFixed(1));}return fil(10)+'<polygon points="'+p.join(" ")+'"'+si("#f7c531")+'/>';});
  T("cloche","Fêtes","🔔","Clochette",47,function(){return fil(9)+'<path d="M-13 40Q-12 24 -10 17Q-8 9 0 9Q8 9 10 17Q12 24 13 40Z"'+si("#f7c531")+'/><circle cx="0" cy="43" r="3.4"'+si("#b8860b",1.8)+'/>';});
  T("noeud","Fêtes","🎀","Nœud",42,function(){return fil(14)+'<g'+si("#d16fd6")+'><path d="M0 18L-17 8Q-21 18 -17 28Z"/><path d="M0 18L17 8Q21 18 17 28Z"/><path d="M-2 22L-10 41L-3 37Z"/><path d="M2 22L10 41L3 37Z"/><circle cx="0" cy="18" r="4" fill="#f4a6b8"/></g>';});
  T("cadeau","Fêtes","🎁","Mini-cadeau",33,function(){return fil(7)+'<rect x="-11" y="10" width="22" height="22"'+si("#3b7de0")+'/><path d="M0 10V32M-11 21H11" stroke="#f7c531" stroke-width="4"/><ellipse cx="-4.5" cy="7.5" rx="4.5" ry="3"'+si("#f7c531",1.6)+' transform="rotate(-20 -4.5 7.5)"/><ellipse cx="4.5" cy="7.5" rx="4.5" ry="3"'+si("#f7c531",1.6)+' transform="rotate(20 4.5 7.5)"/>';});
  T("bonnet","Fêtes","🎅","Bonnet de Noël",41,function(){return fil(14)+'<path d="M-14 36Q-10 12 8 10Q16 22 14 36Z"'+si("#e8352b")+'/><rect x="-16" y="33" width="32" height="7" rx="3"'+si("#f3f4e7")+'/><circle cx="9" cy="10" r="4.5"'+si("#f3f4e7")+'/>';});
  try{if(b&&Array.isArray(b.o))b.o.slice(0,MAXO).forEach(function(v){if(v&&TYPES[v.k]&&isFinite(v.x)&&isFinite(v.y))etat.o.push({k:v.k,x:+v.x,y:+v.y});});}catch(e){}

  function marquer(){
    var g=$("sp-ornements"),i;
    for(i=0;i<g.children.length;i++)g.children[i].classList.toggle("sp-sel",g.children[i]._d===sel);
    $("sp-retirer").disabled=!sel;
  }
  function retirer(d){
    var i=etat.o.indexOf(d);
    if(i>=0)etat.o.splice(i,1);else Object.keys(etat.d).forEach(function(k){if(etat.d[k]===d)delete etat.d[k];});
    if(sel===d)sel=null;sauver();rendre();
  }
  function ajouter(k){
    if(etat.o.length>=MAXO)return;
    var n=etat.o.length,d={k:k,x:CX+((n*47)%113)-56,y:120+(n*53)%130};
    etat.o.push(d);sel=d;sauver();rendre();
  }
  function dessinerOrnements(){
    var g=$("sp-ornements"),liste=[];
    vider(g);
    Object.keys(DECOS).forEach(function(k){if(etat.d[k])liste.push({d:etat.d[k],D:DECOS[k]});});
    etat.o.forEach(function(d){liste.push({d:d,D:TYPES[d.k]});});
    liste.forEach(function(it,n){
      var d=it.d,D=it.D,h=D.ht*(D.ech||1),drag=null,o,p;
      p=caler(d.x,d.y,h);d.x=p.x;d.y=p.y;
      o=ne("g",{"class":"sp-orn",tabindex:"0",role:"img","aria-label":"Décoration "+D.n+". Glisse-la ou utilise les flèches du clavier pour la déplacer ; Suppr pour la retirer."});
      o.innerHTML=D.bal?'<g class="sp-bal" style="animation-delay:-'+((n*.7)%3.6).toFixed(1)+'s">'+D.dessin()+'</g>':D.dessin();
      o._d=d;placer(o,d,D);
      o.addEventListener("pointerdown",function(e){
        if(!$("sp-svg").getScreenCTM)return;
        e.preventDefault();sel=d;marquer();var q=pointeur(e);drag={dx:d.x-q.x,dy:d.y-q.y};
        try{o.setPointerCapture(e.pointerId);}catch(x){}
      });
      o.addEventListener("pointermove",function(e){
        if(!drag)return;
        var q=pointeur(e),c=caler(q.x+drag.dx,q.y+drag.dy,h);d.x=c.x;d.y=c.y;placer(o,d,D);
      });
      function fin(){if(drag){drag=null;sauver();}}
      o.addEventListener("pointerup",fin);o.addEventListener("pointercancel",fin);
      o.addEventListener("focus",function(){sel=d;marquer();});
      o.addEventListener("keydown",function(e){
        if(e.key==="Delete"||e.key==="Backspace"){e.preventDefault();retirer(d);return;}
        var v={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-4],ArrowDown:[0,4]}[e.key];
        if(!v)return;
        e.preventDefault();var c=caler(d.x+v[0],d.y+v[1],h);d.x=c.x;d.y=c.y;placer(o,d,D);sauver();
      });
      g.appendChild(o);
    });
    marquer();
  }
  function nomsDecos(){return Object.keys(DECOS).filter(function(k){return etat.d[k];}).map(function(k){return ", décoration "+DECOS[k].n;}).join("")+(etat.o.length?", "+etat.o.length+" décorations suspendues":"");}

  /* Cadeaux : un seul paquet, une lettre, posée au pied du sapin (à droite du pot) */
  var LETTRE=[
    "Chère Inès,",
    "Nous sommes le premier jour de ce calendrier de l’avent. J’avais envie que tu construises ton propre sapin de Noël virtuel, et je sais qu’il est magnifique. Même si j'en garde quelques-unes, j'avais envie de te dire quelques raisons pour lesquelles je t’aime.",
    "J’aime ta force, la façon dont tu ne te laisses jamais abattre. Même quand tu as mal quelque part, pendant tes migraines ou tes soucis de santé, tu encaisses et tu gardes toujours de l’espoir en te disant que ça va passer.",
    "J’aime aussi voir tes yeux briller dès que tu me parles d’un truc qui te fait vibrer, que ce soit ton passage à The Voice, l’AICOM, un concert de Taylor Swift, ou quand tu essaies un vêtement et que tu fais cette tête en mode « ah ouais c’est banger ». Et j’aime la façon dont tu t’intéresses sincèrement aux autres, même à des gens que tu as vus qu’une ou deux fois, comme Thomas ou Theba.",
    "J’admire chez toi ce mélange entre le fait d’être simple et complexe. Tu analyses toujours tout à fond, même une musique que tu n’aimes pas trop pour essayer d’y trouver un truc bien, mais tu restes d’une honnêteté rare : tu ne triches jamais, même pour un partiel où l’IA est autorisée, tu ne fais pas semblant, tu ne te forces pas.",
    "J’aime quand tu me parles de ta famille, parce qu’on sent direct qu’ils passent avant tout pour toi. À chaque fois que tu me racontes des souvenirs avec tes grands-parents, comme ton Amatxi qui t’attendait derrière la vitre ou qui allumait les radiateurs 5 minutes avant que vous arriviez, je vois tes yeux pétiller de nostalgie, et ça me touche à chaque fois.",
    "Enfin, j’aime ton regard sur ce qui t’entoure : tu remarques des trucs que personne d’autre ne voit, d’un changement dans une DA jusqu’à un bouton sur mon visage ou le papier toilette qui manque à la maison. Et j’aime ton cœur, cette façon que tu as d’aider les gens par instinct, sans réfléchir, comme pour Candide ou Sibylle.",
    "Je t’aime pour la personne que tu es vraiment, avec ton caractère entier : même quand tu te prends la tête à tout analyser, même quand tu tiens bon alors qu’il serait plus simple de lâcher. Ce n’est pas malgré ça que je t’aime mais avec ça. C’est tout."
  ];
  var SIGNATURE="Loik";
  var apres=null;
  function foc(e){try{e.focus();}catch(x){}}
  function ouvrirLettre(){
    var ov=$("sp-lettre"),t=$("sp-lettre-texte");
    vider(t);
    LETTRE.forEach(function(l){var q=document.createElement("p");q.textContent=l;t.appendChild(q);});
    if(SIGNATURE){var sg=document.createElement("p");sg.className="sp-signature";sg.textContent=SIGNATURE;t.appendChild(sg);}
    apres=document.activeElement;
    if(reduit||!$("sp-anim")){afficher();return;}
    jouer();
  }
  /* Affiche la lettre (toujours rouverte tout en haut : le focus sur « Fermer », en bas, la faisait défiler) */
  function afficher(){
    var ov=$("sp-lettre");
    ov.hidden=false;
    try{$("sp-lettre-fermer").focus({preventScroll:true});}catch(x){foc($("sp-lettre-fermer"));}
    ov.scrollTop=0;if(ov.firstElementChild)ov.firstElementChild.scrollTop=0;
  }
  /* Animation : l’enveloppe s’ouvre, deux abeilles (celles du site) sortent le papier et l’apportent à la taille de la lettre ; un clic ou une touche la passe */
  function jouer(){
    var A=$("sp-anim"),ov=$("sp-lettre"),pap=A.querySelector(".sp-pap"),P=window.POLLEN||{},fini=false,tm,r,d;
    Array.prototype.forEach.call(A.querySelectorAll(".sp-b"),function(b){if(P.orig){b.src=P.orig;b.hidden=false;}else b.hidden=true;});
    ov.style.visibility="hidden";ov.hidden=false;d=ov.firstElementChild.getBoundingClientRect();ov.hidden=true;ov.style.visibility="";
    A.className="sp-anim";A.hidden=false;
    r=pap.getBoundingClientRect();
    pap.style.setProperty("--ry",(-r.height*.8).toFixed(0)+"px");
    pap.style.setProperty("--fx",(d.left+d.width/2-r.left-r.width/2).toFixed(0)+"px");
    pap.style.setProperty("--fy",(d.top+d.height/2-r.top-r.height/2).toFixed(0)+"px");
    pap.style.setProperty("--fs",(d.width/r.width).toFixed(3));
    function fin(){
      if(fini)return;fini=true;clearTimeout(tm);
      document.removeEventListener("keydown",touche,true);A.onclick=null;pap.onanimationend=null;
      A.classList.add("sp-fin");afficher();
      setTimeout(function(){A.hidden=true;A.className="sp-anim";},360);
    }
    function touche(e){e.preventDefault();e.stopPropagation();fin();}
    document.addEventListener("keydown",touche,true);A.onclick=fin;
    pap.onanimationend=function(e){if(e.animationName==="sp-vole")fin();};
    tm=setTimeout(fin,4500);
    A.classList.add("sp-go");
  }
  function fermerLettre(){$("sp-lettre").hidden=true;if(apres)foc(apres);apres=null;}

  /* ===== Case 7 : le cadeau du poème =====
     Un paquet apparaît à gauche du pot dès que la case 7 est ouverte. Un clic le déballe, puis une abeille écrit le poème lettre par lettre
     (elle suit la plume ; « Passer l’animation » affiche tout de suite). La première fois, l’écriture se joue en entier ; ensuite le poème s’affiche d’un coup
     (avec un bouton pour revoir l’écriture). Le texte du poème se modifie ici : POEME_SALUT, POEME_STROPHES, SIGNATURE. */
  var POEME_CLE="abeille-sapin-poeme",POEME_SALUT="Chère Inès,";
  var POEME_STROPHES=[
    ["Au soleil, tes yeux semblent brûler,","Et leur regard devient chaleureux.","Une couleur caramel, comme du sucre fondu,","Une teinte qui semble changer sous mes yeux."],
    ["J’aime ton altruisme,","Tu ne réfléchis pas quand il faut aider.","Quand quelqu’un a besoin d’être épaulé,","Tu es souvent la première à te présenter."],
    ["Tu es drôle, même avec tes blagues les plus nulles.","Tes blagues spontanées, tes jeux de mots,","Tes expressions, tes grimaces, tes façons de parler.","Il y a tant de petites choses dans tes mots,","Et tant de façons que tu as de me faire sourire."],
    ["Tu sais aussi rire de toi-même,","De ton côté artiste, par exemple.","Tu arrives à en rire avec une certaine légèreté,","Même lorsque la santé vient te compliquer les journées."],
    ["Alors forcément, je t’aime pour ce que tu m’apportes,","Mais ce n’est rien à côté de ce que j’admire en toi,","De tout ce qui fait que tu es simplement toi.","Tu es comme tu es,","Et c’est comme ça que je t’aime."]
  ];
  var pe={raf:0,chars:[],at:[],i:0,t0:0,scroll:true,ouverture:false,apres:null};
  function poemeDispo(){try{return (JSON.parse(localStorage.getItem("calendrier-ouvertes"))||[]).indexOf(7)>=0;}catch(e){return false;}}
  function poemeOuvert(){try{return localStorage.getItem(POEME_CLE)==="1";}catch(e){return false;}}
  function elP(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}

  /* le paquet : un cadeau jaune à ruban rose, à gauche du pot (symétrique de la lettre) */
  function dessinerPaquetPoeme(g){
    var c,ouvert,etin="",k,A=[[-26,-26],[24,-30],[-8,-38],[14,-40],[34,-14]];
    if(!poemeDispo())return;
    ouvert=poemeOuvert();
    for(k=0;k<A.length;k++)etin+='<circle class="sp-cad2-etin" cx="'+A[k][0]*.3+'" cy="-20" r="2.6" fill="#f7dc5b" style="--dx:'+A[k][0]+'px;--dy:'+A[k][1]+'px"/>';
    c=ne("g",{"class":"sp-cad sp-cad-poeme"+(ouvert?" sp-cad-ouvert":""),tabindex:"0",role:"button","aria-label":ouvert?"Rouvrir le cadeau : un poème":"Ouvrir le cadeau",transform:"translate(64 331) rotate(4)"});
    c.innerHTML='<g class="sp-cad2">'
      +'<rect class="sp-cad2-feuille" x="-13" y="-20" width="26" height="18" fill="#fffdf3" stroke="'+INK+'" stroke-width="1.8"/>'
      +'<rect x="-22" y="-14" width="44" height="32" rx="2" fill="#f7c531" stroke="'+INK+'" stroke-width="2.5"/>'
      +'<rect x="-4.5" y="-14" width="9" height="32" fill="#d16fd6" stroke="'+INK+'" stroke-width="1.8"/>'
      +'<g class="sp-cad2-couv"><rect x="-25" y="-25" width="50" height="12" rx="2" fill="#f4a6b8" stroke="'+INK+'" stroke-width="2.5"/>'
      +'<rect x="-4.5" y="-25" width="9" height="12" fill="#d16fd6" stroke="'+INK+'" stroke-width="1.8"/>'
      +'<ellipse cx="-7" cy="-28" rx="7.5" ry="4.4" transform="rotate(-18 -7 -28)" fill="#d16fd6" stroke="'+INK+'" stroke-width="1.8"/>'
      +'<ellipse cx="7" cy="-28" rx="7.5" ry="4.4" transform="rotate(18 7 -28)" fill="#d16fd6" stroke="'+INK+'" stroke-width="1.8"/>'
      +'<circle cx="0" cy="-26" r="2.8" fill="#f4a6b8" stroke="'+INK+'" stroke-width="1.5"/></g>'
      +etin+'</g>';
    c.addEventListener("click",function(){ouvrirCadeau(c);});
    c.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();ouvrirCadeau(c);}});
    g.appendChild(c);
  }

  /* le texte : un <span> par lettre (invisible tant que l’abeille ne l’a pas écrite) ; at[] = l’instant où chaque lettre apparaît */
  function construirePoeme(){
    var t=$("sp-poeme-texte"),lu=$("sp-poeme-lu"),tm=700,BASE=16;
    pe.chars=[];pe.at=[];vider(t);vider(lu);
    function ligne(txt,cls,pause){
      var d=elP("div","sp-p-l"+(cls?" "+cls:"")),mots=txt.split(" ");
      mots.forEach(function(mot,k){
        var m=elP("span","sp-m"),j,c;
        for(j=0;j<mot.length;j++){
          c=elP("span","sp-c",mot.charAt(j));m.appendChild(c);
          pe.chars.push(c);pe.at.push(tm);tm+=BASE*(.7+Math.random()*.7);
        }
        d.appendChild(m);
        if(k<mots.length-1){d.appendChild(document.createTextNode(" "));tm+=30;}
      });
      tm+=pause;lu.appendChild(elP("p",null,txt));
      return d;
    }
    t.appendChild(ligne(POEME_SALUT,"sp-p-salut",550));
    POEME_STROPHES.forEach(function(st){
      var b=elP("div","sp-p-str");
      st.forEach(function(l,i){b.appendChild(ligne(l,"",i===st.length-1?450:170));});
      t.appendChild(b);
    });
    t.appendChild(ligne(SIGNATURE,"sp-p-sign",0));
  }

  /* la plume de l’abeille suit la dernière lettre écrite ; la fenêtre défile pour la garder à l’écran */
  function placerAbeille(el){
    var r=el.getBoundingClientRect(),s=$("sp-feuille").getBoundingClientRect(),ov=$("sp-poeme"),vh=ov.clientHeight;
    $("sp-ab").style.transform="translate3d("+(r.right-s.left).toFixed(1)+"px,"+(r.bottom-s.top).toFixed(1)+"px,0)";
    if(pe.scroll&&r.bottom>vh-160)ov.scrollTop+=r.bottom-(vh-160);
  }
  function boucleEcriture(now){
    var e;
    if(!pe.t0)pe.t0=now;
    e=now-pe.t0;
    while(pe.i<pe.chars.length&&pe.at[pe.i]<=e){pe.chars[pe.i].classList.add("v");pe.i++;}
    if(pe.i>0)placerAbeille(pe.chars[pe.i-1]);
    if(pe.i<pe.chars.length)pe.raf=requestAnimationFrame(boucleEcriture);else finEcriture(true);
  }
  function finEcriture(naturel){
    var ab=$("sp-ab"),k;
    cancelAnimationFrame(pe.raf);pe.raf=0;
    for(k=0;k<pe.chars.length;k++)pe.chars[k].classList.add("v");
    pe.i=pe.chars.length;
    $("sp-passer").hidden=true;$("sp-rejouer").hidden=reduit;
    if(naturel&&!reduit&&!ab.hidden){
      placerAbeille(pe.chars[pe.chars.length-1]);
      ab.classList.add("sp-ab-part");
      setTimeout(function(){if(pe.i>=pe.chars.length)ab.hidden=true;},1100);
    }else ab.hidden=true;
  }
  function lancerEcriture(){
    var ab=$("sp-ab"),img=$("sp-ab-img"),P=window.POLLEN||{},k,ov=$("sp-poeme");
    cancelAnimationFrame(pe.raf);
    for(k=0;k<pe.chars.length;k++)pe.chars[k].classList.remove("v");
    pe.i=0;pe.t0=0;pe.scroll=true;ov.scrollTop=0;
    if(P.orig&&img.getAttribute("src")!==P.orig)img.setAttribute("src",P.orig);
    img.hidden=!P.orig;
    ab.className="sp-ab";ab.hidden=false;
    $("sp-passer").hidden=false;$("sp-rejouer").hidden=true;
    placerAbeille(pe.chars[0]);
    pe.raf=requestAnimationFrame(boucleEcriture);
  }
  function afficherPoeme(anime){
    var ov=$("sp-poeme");
    try{localStorage.setItem(POEME_CLE,"1");}catch(e){}
    construirePoeme();
    ov.hidden=false;ov.scrollTop=0;
    try{$("sp-poeme-fermer").focus({preventScroll:true});}catch(x){foc($("sp-poeme-fermer"));}
    if(anime)lancerEcriture();else finEcriture(false);
    pe.ouverture=false;
  }
  function ouvrirCadeau(c){
    if(pe.ouverture||!poemeDispo())return;
    var vu=poemeOuvert();
    pe.ouverture=true;pe.apres=document.activeElement;
    if(reduit||vu||!c){afficherPoeme(!vu&&!reduit);return;}
    c.classList.add("sp-cad-ouvre");           /* le couvercle s’envole, puis le poème apparaît */
    setTimeout(function(){afficherPoeme(true);},720);
  }
  function fermerPoeme(){
    var g;
    cancelAnimationFrame(pe.raf);pe.raf=0;pe.i=pe.chars.length;
    $("sp-poeme").hidden=true;
    dessinerCadeaux();majCadeauxTexte();
    g=document.querySelector(".sp-cad-poeme");
    if(pe.apres&&document.body.contains(pe.apres)&&pe.apres!==document.body)foc(pe.apres);else if(g)foc(g);
    pe.apres=null;
  }
  function majCadeauxTexte(){
    var pd=poemeDispo();
    $("sp-poeme-btn").hidden=!pd;
    $("sp-cad-aide").textContent=pd?"Deux paquets pour ton sapin : une lettre à poser, et un cadeau déjà posé qui t’attend. Clique dessus (ou sur « Ouvrir le cadeau ») pour le déballer.":"Un seul paquet au pied du sapin : une lettre.";
  }
  function dessinerCadeaux(){
    var g=$("sp-cadeaux"),c;
    vider(g);
    dessinerPaquetPoeme(g);
    if(!etat.c)return;
    c=ne("g",{"class":"sp-cad",tabindex:"0",role:"button","aria-label":"Lire la lettre",transform:"translate(236 334) rotate(-5)"});
    c.innerHTML='<rect x="-27" y="-17" width="54" height="34" rx="3" fill="#f3f4e7" stroke="#142b05" stroke-width="2.5"/>'
      +'<path d="M-27 -17L0 4L27 -17" fill="#e8e9d3" stroke="#142b05" stroke-width="2.2"/>'
      +'<rect x="-4.5" y="-17" width="9" height="34" fill="#d16fd6" stroke="#142b05" stroke-width="1.8"/>'
      +'<ellipse cx="-6.5" cy="-20" rx="7" ry="4.2" fill="#d16fd6" stroke="#142b05" stroke-width="1.8" transform="rotate(-18 -6.5 -20)"/>'
      +'<ellipse cx="6.5" cy="-20" rx="7" ry="4.2" fill="#d16fd6" stroke="#142b05" stroke-width="1.8" transform="rotate(18 6.5 -20)"/>'
      +'<circle cx="0" cy="-19" r="2.6" fill="#f4a6b8" stroke="#142b05" stroke-width="1.5"/>';
    c.addEventListener("click",ouvrirLettre);
    c.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();ouvrirLettre();}});
    g.appendChild(c);
  }

  /* Menu par catégories (la dernière : les cadeaux) */
  var ORDRE=["arbre","lumieres","decos","ambiance","cadeaux"];
  function onglet(n,focus){
    ORDRE.forEach(function(k){
      var t=$("sp-t-"+k),v=$("sp-v-"+k),on=k===n;
      t.setAttribute("aria-selected",on?"true":"false");t.setAttribute("tabindex",on?"0":"-1");v.hidden=!on;
    });
    if(focus)foc($("sp-t-"+n));
  }
  ORDRE.forEach(function(k,i){
    var t=$("sp-t-"+k);
    t.addEventListener("click",function(){onglet(k,false);});
    t.addEventListener("keydown",function(e){
      var j=e.key==="ArrowRight"?(i+1)%ORDRE.length:e.key==="ArrowLeft"?(i+ORDRE.length-1)%ORDRE.length:e.key==="Home"?0:e.key==="End"?ORDRE.length-1:-1;
      if(j<0)return;
      e.preventDefault();onglet(ORDRE[j],true);
    });
  });

  /* Boutons de choix (couleur, pot) */
  function boutons(idZone,liste,cle){
    var z=$(idZone);vider(z);
    Object.keys(liste).forEach(function(k){
      var bt=document.createElement("button");bt.type="button";bt.className="sd-btn";bt.textContent=liste[k].n;
      bt.setAttribute("aria-pressed",etat[cle]===k?"true":"false");
      bt.addEventListener("click",function(){etat[cle]=k;sauver();rendre();});
      z.appendChild(bt);
    });
  }
  function rendre(){
    dessinerFond();dessinerArbre();dessinerPot();dessinerEtoile();dessinerGuir2();dessinerGuirlande();dessinerOrnements();dessinerCadeaux();dessinerNeige();
    var sc=$("sp-scene");if(sc){if(etat.l)sc.classList.add("sp-nuit");else sc.classList.remove("sp-nuit");}
    $("sp-nb").textContent=etat.t+"/"+MAX;
    $("sp-phrase").textContent=PHRASES[etat.t]||"";
    $("sp-moins").disabled=etat.t<=MIN;$("sp-plus").disabled=etat.t>=MAX;
    $("sp-neige-btn").setAttribute("aria-pressed",etat.n?"true":"false");$("sp-sol-btn").setAttribute("aria-pressed",etat.so?"true":"false");
    $("sp-nbdeco").textContent=etat.o.length+" / "+MAXO+" décorations suspendues";
    Array.prototype.forEach.call(document.querySelectorAll(".sp-add"),function(b){b.disabled=etat.o.length>=MAXO;});
    $("sp-guirlande-btn").setAttribute("aria-pressed",etat.g?"true":"false");
    $("sp-allumer").setAttribute("aria-pressed",etat.l?"true":"false");$("sp-allumer").disabled=!etat.g;
    Object.keys(DECOS).forEach(function(k){$(DECOS[k].bt).setAttribute("aria-pressed",etat.d[k]?"true":"false");});
    $("sp-lettre-btn").setAttribute("aria-pressed",etat.c?"true":"false");$("sp-lire").disabled=!etat.c;
    boutons("sp-essences",ESSENCES,"e");boutons("sp-pots",POTS,"p");boutons("sp-sommets",SOMMETS,"s");boutons("sp-lcol",LEDSETS,"lp");boutons("sp-lry",RYTHMES,"ry");boutons("sp-gp",GIRL,"gp");boutons("sp-fonds",FONDS,"f");
    $("sp-svg").setAttribute("aria-label","Sapin de Noël de "+etat.t+" étages, "+ESSENCES[etat.e].n.toLowerCase()+", dans un "+POTS[etat.p].n.toLowerCase()+(etat.s!=="aucun"?", sommet : "+SOMMETS[etat.s].n.toLowerCase():"")+(etat.g?(etat.l?", guirlande LED allumée":", guirlande LED éteinte"):"")+nomsDecos()+(etat.c?", une lettre au pied du sapin":"")+(poemeDispo()?", un cadeau à ouvrir au pied du sapin":""));
    majCadeauxTexte();
    nouveau=-1;
  }
  $("sp-plus").addEventListener("click",function(){if(etat.t<MAX){nouveau=etat.t;etat.t++;sauver();rendre();}});
  $("sp-moins").addEventListener("click",function(){if(etat.t>MIN){etat.t--;sauver();rendre();}});
  $("sp-neige-btn").addEventListener("click",function(){etat.n=!etat.n;sauver();rendre();});
  $("sp-sol-btn").addEventListener("click",function(){etat.so=!etat.so;sauver();rendre();});
  $("sp-retirer").addEventListener("click",function(){if(sel)retirer(sel);});
  $("sp-decrocher").addEventListener("click",function(){etat.o=[];sel=null;sauver();rendre();});
  $("sp-guirlande-btn").addEventListener("click",function(){etat.g=!etat.g;if(!etat.g)etat.l=false;sauver();rendre();});
  $("sp-allumer").addEventListener("click",function(){if(!etat.g)return;etat.l=!etat.l;sauver();rendre();});
  $("sp-lettre-btn").addEventListener("click",function(){etat.c=!etat.c;sauver();rendre();});
  $("sp-lire").addEventListener("click",ouvrirLettre);
  $("sp-lettre-fermer").addEventListener("click",fermerLettre);
  $("sp-lettre").addEventListener("click",function(e){if(e.target===$("sp-lettre"))fermerLettre();});
  $("sp-lettre").addEventListener("keydown",function(e){if(e.key==="Escape"){e.preventDefault();fermerLettre();}else if(e.key==="Tab"){e.preventDefault();foc($("sp-lettre-fermer"));}});
  $("sp-poeme-btn").addEventListener("click",function(){ouvrirCadeau(document.querySelector(".sp-cad-poeme"));});
  $("sp-poeme-fermer").addEventListener("click",fermerPoeme);
  $("sp-passer").addEventListener("click",function(){finEcriture(false);foc($("sp-poeme-fermer"));});
  $("sp-rejouer").addEventListener("click",function(){lancerEcriture();});
  $("sp-poeme").addEventListener("click",function(e){if(e.target===$("sp-poeme"))fermerPoeme();});
  ["wheel","touchmove"].forEach(function(ev){$("sp-poeme").addEventListener(ev,function(){pe.scroll=false;},{passive:true});});
  $("sp-poeme").addEventListener("keydown",function(e){
    var bt,i,v;
    if(e.key==="Escape"){e.preventDefault();fermerPoeme();return;}
    if(e.key==="PageUp"||e.key==="Home"||e.key==="ArrowUp")pe.scroll=false;
    if(e.key!=="Tab")return;
    bt=Array.prototype.filter.call($("sp-poeme").querySelectorAll("button"),function(b){return !b.hidden&&!b.disabled;});
    if(!bt.length)return;
    i=bt.indexOf(document.activeElement);v=e.shiftKey?(i<=0?bt.length-1:i-1):(i<0||i>=bt.length-1?0:i+1);
    e.preventDefault();foc(bt[v]);
  });
  /* on arrive sur le sapin (par exemple en ouvrant la case 7) : le cadeau apparaît s’il est disponible */
  window.addEventListener("hashchange",function(){if(location.hash==="#sapin"){dessinerCadeaux();majCadeauxTexte();$("sp-svg").setAttribute("aria-label",$("sp-svg").getAttribute("aria-label").replace(/, un cadeau à ouvrir au pied du sapin/,"")+(poemeDispo()?", un cadeau à ouvrir au pied du sapin":""));}});
  Object.keys(DECOS).forEach(function(k){
    $(DECOS[k].bt).addEventListener("click",function(){
      if(etat.d[k])delete etat.d[k];else etat.d[k]={x:DECOS[k].x,y:DECOS[k].y};
      sauver();rendre();
    });
  });
  $("sp-deco").addEventListener("click",function(){if(!etat.g)return;etat.l=!etat.l;sauver();rendre();});
  $("sp-recom").addEventListener("click",function(){etat=copie(DEFAUT);sel=null;sauver();rendre();});
  var grp={};
  Object.keys(TYPES).forEach(function(k){(grp[TYPES[k].g]=grp[TYPES[k].g]||[]).push(k);});
  Object.keys(grp).forEach(function(gn){
    var f=document.createElement("fieldset"),lg=document.createElement("legend"),ln=document.createElement("div");
    f.className="sp-opt";lg.textContent=gn;ln.className="sp-ligne";f.appendChild(lg);f.appendChild(ln);
    grp[gn].forEach(function(k){
      var bt=document.createElement("button");bt.type="button";bt.className="sd-btn sp-add";bt.textContent=TYPES[k].e+" "+TYPES[k].n;
      bt.addEventListener("click",function(){ajouter(k);});ln.appendChild(bt);
    });
    $("sp-palette").appendChild(f);
  });
  dessinerTronc();rendre();
})();
