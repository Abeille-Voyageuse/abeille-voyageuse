/* Case 20 du calendrier de l’Avent : « Ton affiche voyageuse » (atelier de création d’affiche).
   Une feuille (canvas 900 × 1200) sur laquelle Inès peut :
   - poser des autocollants (glisser-déposer depuis la boîte à outils, ou toucher/cliquer pour les poser),
     puis les déplacer, les agrandir (poignée jaune), les tourner (poignée du haut), les retourner, les dupliquer,
     les mettre devant/derrière, les supprimer ;
   - dessiner à la main (crayon, feutre, pinceau, surligneur, spray, gomme) avec la couleur et l’épaisseur de son choix ;
   - choisir le fond (couleur unie, dégradé, pois, rayures, nid d’abeille, étoiles, avec deux couleurs) ;
   - écrire du texte (3 polices, couleur, taille) ;
   - annuler / rétablir, tout effacer, enregistrer l’image en PNG.
   Le travail est gardé automatiquement sur l’appareil (localStorage, clé ci-dessous).
   Autocollants repris d’autres cases : coccinelle = image de la Pollinisation ; sapin = celui de la case 1 (redessiné à chaque arrivée sur l’affiche) ;
   dés = ceux du Yams (case 6) ; cartes = celles du Rami (case 18).
   Pour ajouter un autocollant : ajouter une entrée dans STICKERS (viewBox vw × vh, largeur de base bw sur la feuille).
   L’ouverture de la case (date, clic) est gérée par js/jeux/miel-fleche.js, comme pour les autres cases. */
(function(){
  var sec=document.getElementById("affiche");if(!sec)return;
  var cv=document.getElementById("af-cv");if(!cv)return;
  var ctx=cv.getContext("2d");if(!ctx)return;
  var $=function(i){return document.getElementById(i);};

  /* ===================== RÉGLAGES ===================== */
  var W=900,H=1200,CLE="affiche-20-v1",MAXH=60;
  var COUL=[["#f4a6b8","Rose princesse"],["#d16fd6","Rose Barbie"],["#e5392f","Rouge"],["#ff8a3d","Orange"],["#f7c531","Jaune miel"],["#f7dc5b","Jaune abeille"],["#8bc34a","Vert pomme"],["#1f4d3a","Vert sapin"],["#00dcf9","Bleu aile"],["#3b5bdb","Bleu roi"],["#7a4a2b","Marron"],["#142b05","Vert très foncé"],["#ffffff","Blanc"],["#f3f4e7","Crème"]];
  var FOND0={m:"uni",c1:"#f3f4e7",c2:"#f7dc5b"};

  /* ===================== AUTOCOLLANTS ===================== */
  var CO="M0 9 C-16 -3 -11 -13 -4 -11 C-2 -10 0 -8 0 -5 C0 -8 2 -10 4 -11 C11 -13 16 -3 0 9Z"; /* un cœur, pointe en bas */
  var ARIAL="Arial,Helvetica,sans-serif";
  /* Dés : exactement ceux du Yams (case 6) : dé jaune abeille, bord vert foncé translucide, coins à 22 %, petite ombre dessous, points vert très foncé. */
  function pips(n,s){
    var a=s*.24,b=s*.5,c=s*.76,P={1:[[b,b]],2:[[a,a],[c,c]],3:[[a,a],[b,b],[c,c]],4:[[a,a],[c,a],[a,c],[c,c]],5:[[a,a],[c,a],[b,b],[a,c],[c,c]],6:[[a,a],[c,a],[a,b],[c,b],[a,c],[c,c]]};
    return P[n].map(function(p){return '<circle cx="'+p[0].toFixed(2)+'" cy="'+p[1].toFixed(2)+'" r="'+(s*.105).toFixed(2)+'" fill="#142b05"/>';}).join("");
  }
  function de(x,y,s,n,rot){
    var ep=Math.max(2,s*.032).toFixed(2),r=(s*.22).toFixed(2),o=(s*.055).toFixed(2);
    return '<g transform="translate('+x+' '+y+') rotate('+rot+' '+s/2+' '+s/2+')">'+
      '<rect y="'+o+'" width="'+s+'" height="'+s+'" rx="'+r+'" fill="rgba(20,43,5,.28)"/>'+
      '<rect x="'+ep/2+'" y="'+ep/2+'" width="'+(s-ep)+'" height="'+(s-ep)+'" rx="'+r+'" fill="#f7dc5b" stroke="rgba(20,43,5,.42)" stroke-width="'+ep+'"/>'+pips(n,s)+'</g>';
  }
  /* Cartes : exactement celles du Rami (case 18) : carte jaune abeille, valeur au-dessus de la couleur, au centre ; ♥ et ♦ en rouge sombre, ♠ et ♣ en vert très foncé. */
  var SYM={p:"\u2660",c:"\u2665",k:"\u2666",t:"\u2663"};
  function carte(dx,rot,lettre,t,col){
    return '<g transform="translate('+(60+dx)+' 24) rotate('+rot+' 25 66)">'+
      '<rect y="3.6" width="50" height="70" rx="10.9" fill="rgba(20,43,5,.28)"/>'+
      '<rect x="1" y="1" width="48" height="68" rx="10" fill="#f7dc5b" stroke="rgba(20,43,5,.42)" stroke-width="2"/>'+
      '<text x="25" y="30" text-anchor="middle" font-family="'+ARIAL+'" font-weight="700" font-size="21" fill="'+col+'">'+lettre+'</text>'+
      '<text x="25" y="53" text-anchor="middle" font-family="'+ARIAL+'" font-size="23" fill="'+col+'">'+SYM[t]+'</text></g>';
  }
  function etoile(){
    var p=[],i,a,r;
    for(i=0;i<10;i++){a=-Math.PI/2+i*Math.PI/5;r=i%2?19:46;p.push((50+r*Math.cos(a)).toFixed(1)+","+(53+r*Math.sin(a)).toFixed(1));}
    return '<polygon points="'+p.join(" ")+'" fill="#f7dc5b" stroke="#142b05" stroke-width="3.5" stroke-linejoin="round"/>';
  }
  function flocon(){
    var s='<g stroke="#00dcf9" stroke-width="5" stroke-linecap="round" fill="none">',i;
    for(i=0;i<6;i++)s+='<g transform="rotate('+i*60+' 50 50)"><path d="M50 50 V8 M50 24 L40 14 M50 24 L60 14 M50 36 L43 29 M50 36 L57 29"/></g>';
    return s+'</g>';
  }
  /* Dessins du site (ceux du Memory, js/jeux/miel-fleche.js) : trèfle et pot de miel, tracés sur 64 × 64. */
  var F='<path transform="translate(32 33) scale(.9)@" d="M0 0C-14 -10 -13 -25 0 -16C13 -25 14 -10 0 0Z"/>';
  var TREFLE='<g fill="#2f7a52" stroke="#1f4d3a" stroke-width="2" stroke-linejoin="round">'+F.replace("@","")+F.replace("@"," rotate(120)")+F.replace("@"," rotate(240)")+'</g><path d="M32 33Q31 47 37 58" fill="none" stroke="#1f4d3a" stroke-width="3.5" stroke-linecap="round"/>';
  var POT='<rect x="17" y="22" width="30" height="32" rx="8" fill="#f7c531" stroke="#142b05" stroke-width="2.5"/><rect x="19" y="13" width="26" height="10" rx="3" fill="#d16fd6" stroke="#142b05" stroke-width="2.5"/><rect x="22" y="31" width="20" height="13" rx="3" fill="#f3f4e7" stroke="#142b05" stroke-width="2"/><path d="M28 37.5h8" stroke="#142b05" stroke-width="2.5" stroke-linecap="round"/>';
  /* La marguerite du site : celle de l’animation de transition (#transition .fleur), copiée telle quelle. */
  function margueriteUri(){
    var f=document.querySelector("#transition .fleur svg");
    if(!f)return "";
    try{var c=f.cloneNode(true);c.setAttribute("xmlns","http://www.w3.org/2000/svg");c.setAttribute("width","456");c.setAttribute("height","456");c.removeAttribute("focusable");
      return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(c));}catch(e){return "";}
  }
  var STICKERS=[
    {id:"abeille",nom:"Abeille",png:1,vw:360,vh:274,bw:240},
    {id:"coccinelle",nom:"Coccinelle",img:"cocci",vw:720,vh:548,bw:240},   /* l’image de la Pollinisation (POLLEN.coccinelle) */
    {id:"sapin",nom:"Sapin",dyn:"sapin",vw:260,vh:300,bw:300,svg:""},      /* le sapin de la case 1, tel que tu l’as décoré (reconstruit à chaque ouverture) */
    {id:"des",nom:"Dés",vw:150,vh:110,bw:240,svg:de(8,40,62,5,-10)+de(78,8,62,3,14)},
    {id:"cartes",nom:"Cartes",vw:170,vh:100,bw:300,svg:carte(-38,-18,"D","k","#a30f35")+carte(0,0,"R","p","#142b05")+carte(38,18,"A","c","#a30f35")},
    {id:"crepe",nom:"Crêpe de Noël",vw:110,vh:100,bw:210,svg:
      '<ellipse cx="55" cy="84" rx="50" ry="13" fill="#fff" stroke="#142b05" stroke-width="3"/><ellipse cx="55" cy="82" rx="36" ry="8" fill="none" stroke="#d9dac8" stroke-width="2"/>'+
      '<path d="M55 14 L14 74 Q55 94 96 74 Z" fill="#f1bc62" stroke="#142b05" stroke-width="3" stroke-linejoin="round"/>'+
      '<path d="M55 14 L36 82 M55 14 L74 82" stroke="#c98a35" stroke-width="2.5" fill="none"/>'+
      '<g fill="#d9973f"><circle cx="48" cy="52" r="3"/><circle cx="64" cy="60" r="3.4"/><circle cx="40" cy="68" r="2.6"/><circle cx="72" cy="72" r="2.6"/></g>'+
      '<path d="M32 62 Q42 52 50 63 T68 61 T82 64" stroke="#6b3a1e" stroke-width="4" stroke-linecap="round" fill="none"/>'+
      '<g fill="#fff" opacity=".95"><circle cx="55" cy="38" r="2.2"/><circle cx="47" cy="44" r="2"/><circle cx="63" cy="46" r="2.2"/><circle cx="38" cy="58" r="2"/><circle cx="74" cy="66" r="2"/><circle cx="55" cy="72" r="2.2"/></g>'+
      '<path d="M55 16 C44 4 34 10 38 20 C45 24 52 22 55 16Z" fill="#2f7d4a" stroke="#1f4d3a" stroke-width="2"/><path d="M55 16 C66 4 76 10 72 20 C65 24 58 22 55 16Z" fill="#2f7d4a" stroke="#1f4d3a" stroke-width="2"/>'+
      '<g fill="#e5392f" stroke="#142b05" stroke-width="1.5"><circle cx="55" cy="20" r="4.5"/><circle cx="48" cy="24" r="3.8"/><circle cx="62" cy="24" r="3.8"/></g>'},
    {id:"villiers",nom:"Métro Villiers",vw:240,vh:100,bw:380,svg:
      '<rect x="3" y="3" width="234" height="94" rx="10" fill="#0b2d63" stroke="#142b05" stroke-width="3"/>'+
      '<rect x="11" y="11" width="218" height="78" rx="6" fill="none" stroke="#fff" stroke-width="3"/>'+
      '<circle cx="45" cy="50" r="17" fill="#0064b0" stroke="#fff" stroke-width="2.5"/><text x="45" y="58" text-anchor="middle" font-family="'+ARIAL+'" font-weight="700" font-size="22" fill="#fff">2</text>'+
      '<circle cx="87" cy="50" r="17" fill="#9f9825" stroke="#fff" stroke-width="2.5"/><text x="87" y="58" text-anchor="middle" font-family="'+ARIAL+'" font-weight="700" font-size="22" fill="#fff">3</text>'+
      '<text x="165" y="61" text-anchor="middle" font-family="'+ARIAL+'" font-weight="700" font-size="31" fill="#fff">Villiers</text>'},
    {id:"salade",nom:"Salade de fruits",vw:120,vh:110,bw:220,svg:
      '<g stroke="#142b05" stroke-width="2"><circle cx="30" cy="68" r="9" fill="#e5392f"/><circle cx="52" cy="74" r="10" fill="#ff9f2e"/><circle cx="76" cy="69" r="9" fill="#8bc34a"/><circle cx="92" cy="74" r="8" fill="#f7dc5b"/><circle cx="64" cy="86" r="8" fill="#9b59b6"/><circle cx="38" cy="86" r="8" fill="#f7dc5b"/></g>'+
      '<path d="M12 52 H108 Q108 102 60 102 Q12 102 12 52Z" fill="#bfeaf2" fill-opacity=".55" stroke="#142b05" stroke-width="3" stroke-linejoin="round"/>'+
      '<ellipse cx="60" cy="52" rx="48" ry="7" fill="none" stroke="#142b05" stroke-width="3"/>'+
      '<g stroke="#142b05" stroke-width="2"><circle cx="34" cy="44" r="10" fill="#e5392f"/><circle cx="57" cy="38" r="11" fill="#ff9f2e"/><circle cx="57" cy="38" r="6" fill="#ffc46b" stroke="none"/><circle cx="80" cy="42" r="11" fill="#8bc34a"/><circle cx="80" cy="42" r="6" fill="#d7ec9c" stroke="none"/><circle cx="62" cy="50" r="8" fill="#f7dc5b"/><circle cx="22" cy="53" r="5" fill="#3b5bdb"/><circle cx="96" cy="51" r="5" fill="#3b5bdb"/><circle cx="46" cy="28" r="6" fill="#3b5bdb"/></g>'+
      '<g fill="#f7dc5b"><circle cx="31" cy="41" r="1.4"/><circle cx="37" cy="46" r="1.4"/><circle cx="35" cy="38" r="1.4"/></g><g fill="#142b05"><circle cx="76" cy="40" r="1.3"/><circle cx="84" cy="42" r="1.3"/><circle cx="80" cy="47" r="1.3"/></g>'+
      '<path d="M66 28 C70 14 84 14 88 20 C82 28 72 30 66 28Z" fill="#2f7d4a" stroke="#1f4d3a" stroke-width="2"/>'},
    {id:"trefle",nom:"Trèfle",vw:64,vh:64,bw:150,svg:TREFLE},
    {id:"coeur",nom:"Cœur",vw:100,vh:100,bw:150,svg:'<path transform="translate(50 52) scale(3.9)" d="'+CO+'" fill="#f4a6b8" stroke="#142b05" stroke-width=".85" stroke-linejoin="round"/>'},
    {id:"fleur",nom:"Fleur",dyn:"marguerite",vw:228,vh:228,bw:170,svg:'<circle cx="114" cy="114" r="40" fill="#f4a6b8" stroke="#142b05" stroke-width="6"/>'},   /* la marguerite du site */
    {id:"etoile",nom:"Étoile",vw:100,vh:100,bw:130,svg:etoile()},
    {id:"flocon",nom:"Flocon",vw:100,vh:100,bw:150,svg:flocon()},
    {id:"miel",nom:"Pot de miel",vw:64,vh:64,bw:150,svg:POT}
  ];
  var DEF={};STICKERS.forEach(function(s){DEF[s.id]=s;});

  function srcAbeille(){
    var src="",b=document.querySelector("#transition .bee");
    if(b)src=b.getAttribute("src")||"";
    if(!src&&window.POLLEN)src=POLLEN.orig||"";
    return src||"ABEILLE_TRANSPARENTE.png";
  }
  /* Le sapin de la case 1 : on copie le dessin vivant de la case (#sp-svg : arbre, pot, étoile, guirlandes, décorations, cadeaux), tel que tu l’as décoré.
     Les couleurs et les styles de la case 1 sont réécrits ici, car une image n’hérite pas de la feuille de style de la page. Sans la case 1, un petit sapin tout simple prend sa place. */
  function sapinSecours(){
    var t="";[[150,200,200,2],[150,150,164,1],[150,102,128,0]].forEach(function(a){
      t+='<path d="M150 '+(a[1]-62)+'L'+(150+a[2]/2)+' '+a[1]+'Q'+(150+a[2]/4)+' '+(a[1]+16)+' 150 '+(a[1]+4)+'Q'+(150-a[2]/4)+' '+(a[1]+16)+' '+(150-a[2]/2)+' '+a[1]+'Z" fill="#2e6b4c" stroke="#142b05" stroke-width="2.5" stroke-linejoin="round"/>';});
    return {vw:260,vh:300,svg:'<g transform="translate(-20 20)"><rect x="138" y="196" width="24" height="24" fill="#8a5a38" stroke="#142b05" stroke-width="2.5"/>'+t+
      '<path d="M100 220L108 252L192 252L200 220Z" fill="#f7c531" stroke="#142b05" stroke-width="2.5"/><rect x="92" y="206" width="116" height="15" rx="5" fill="#d16fd6" stroke="#142b05" stroke-width="2.5"/>'+
      '<polygon points="150,36 154,48 167,48 157,56 161,68 150,61 139,68 143,56 133,48 146,48" fill="#f7c531" stroke="#142b05" stroke-width="2.5" stroke-linejoin="round"/></g>'};
  }
  function construireSapin(d){
    var arbre=document.getElementById("sp-arbre"),sv=document.getElementById("sp-svg"),g=arbre&&arbre.parentNode,r;
    if(!g||!sv||!arbre.children.length){r=sapinSecours();d.vw=r.vw;d.vh=r.vh;d.svg=r.svg;return;}
    var etages=arbre.children.length,haut=Math.round(290-(etages-1)*34-74-34),x0=130,w=260,bas=362,ser=new XMLSerializer(),corps=ser.serializeToString(g),defs="",df=sv.querySelector("defs");
    if(df)Array.prototype.forEach.call(df.children,function(e){
      var id=e.getAttribute("id");
      if(id==="sp-flou"||(id&&corps.indexOf("#"+id+'"')>=0))defs+=ser.serializeToString(e);
    });
    d.vw=w;d.vh=bas-haut;
    d.svg='<defs>'+defs+'</defs><style>svg{--ink:#142b05}path,rect,polygon{stroke-linejoin:round}'+
      '.sp-led .sp-amp{fill:#cfcabb}.sp-led .sp-halo{fill:var(--c);opacity:0}.sp-on .sp-led .sp-amp{fill:var(--c)}.sp-on .sp-led .sp-halo{opacity:.55}'+
      '.sp-fil{fill:none;stroke:var(--ink);stroke-width:1.6;stroke-linecap:round}</style>'+
      '<g transform="translate('+(-x0)+' '+(-haut)+')">'+corps.replace(/ xmlns="[^"]*"/g,"")+'</g>';
  }
  function srcSticker(d){
    if(d.png)return srcAbeille();
    if(d.img==="cocci"&&window.POLLEN&&POLLEN.coccinelle)return POLLEN.coccinelle;
    if(d.dyn==="sapin")construireSapin(d);
    if(d.dyn==="marguerite"){var u=margueriteUri();if(u)return u;}
    return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 '+d.vw+' '+d.vh+'" width="'+d.vw*6+'" height="'+d.vh*6+'">'+d.svg+'</svg>');
  }

  /* ===================== ÉTAT ===================== */
  var objs=[],bg=Object.assign({},FOND0);
  var outil="deplacer",couleur="#1f4d3a",taille=14,police="poppins";
  var sel=null,actif=null,drag=null,td=null,bloqueJusqua=0;
  var hist=[],hpos=-1,tSave=0,tKey=0,tEff=0,effArme=false;
  var layer=document.createElement("canvas"),work=document.createElement("canvas");
  layer.width=work.width=W;layer.height=work.height=H;
  var lctx=layer.getContext("2d"),wctx=work.getContext("2d");
  var dirty=false,layerDirty=true;
  var imgs={};
  var statut=sec.querySelector(".af-statut");
  var refresh=[];

  /* ===================== OUTILS ===================== */
  function dist(a,b){return Math.sqrt((a.x-b.x)*(a.x-b.x)+(a.y-b.y)*(a.y-b.y));}
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function alea(seed){seed=seed|0;seed=(seed+0x6D2B79F5)|0;var t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;}
  function K(){var r=cv.getBoundingClientRect();return r.width?W/r.width:1;} /* pixels d’écran → unités de la feuille */
  function pt(e){var r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*W/(r.width||W),y:(e.clientY-r.top)*H/(r.height||H)};}
  function dire(t){if(statut)statut.textContent=t;}
  function demander(){if(!dirty){dirty=true;requestAnimationFrame(dessiner);}}
  function r1(v){return Math.round(v*10)/10;}

  /* ===================== IMAGES DES AUTOCOLLANTS ===================== */
  STICKERS.forEach(function(d){
    var im=new Image();
    im.onload=function(){layerDirty=true;demander();};
    im.src=srcSticker(d);
    imgs[d.id]=im;
  });
  function ratio(d){var im=imgs[d.id];return((d.png||d.img)&&im&&im.naturalWidth)?im.naturalHeight/im.naturalWidth:d.vh/d.vw;}

  /* ===================== DIMENSIONS ===================== */
  function fontStr(f,fs){
    if(f==="baskerville")return"italic 400 "+fs+"px 'Libre Baskerville',Georgia,serif";
    if(f==="caveat")return"500 "+fs+"px Caveat,'Comic Sans MS',cursive";
    return"700 "+fs+"px Poppins,'Helvetica Neue',Arial,sans-serif";
  }
  function dims(o){
    if(o.k==="text"){ctx.save();ctx.font=fontStr(o.font,o.fs);var w=ctx.measureText(o.text).width;ctx.restore();return{w:w,h:o.fs*1.3};}
    var d=DEF[o.id],w=d.bw*o.s;return{w:w,h:w*ratio(d)};
  }

  /* ===================== DESSIN : FOND ===================== */
  function dessinerFond(c){
    c.save();
    c.globalAlpha=1;c.fillStyle=bg.c1;c.fillRect(0,0,W,H);
    var m=bg.m,x,y,i,j,g;
    if(m==="degrade"){g=c.createLinearGradient(0,0,W*.6,H);g.addColorStop(0,bg.c1);g.addColorStop(1,bg.c2);c.fillStyle=g;c.fillRect(0,0,W,H);}
    else if(m==="pois"){c.fillStyle=bg.c2;c.globalAlpha=.7;for(j=0;j*90<H+90;j++)for(i=0;i*90<W+90;i++){c.beginPath();c.arc(i*90+(j%2?45:0),j*90,15,0,6.2832);c.fill();}}
    else if(m==="rayures"){c.fillStyle=bg.c2;c.globalAlpha=.6;for(x=0;x<W;x+=100)c.fillRect(x,0,50,H);}
    else if(m==="ruche"){
      var r=62,w=Math.sqrt(3)*r,a;
      c.strokeStyle=bg.c2;c.lineWidth=5;c.globalAlpha=.8;c.lineJoin="round";
      for(j=-1;j*1.5*r<H+r*2;j++)for(i=-1;i*w<W+w;i++){
        var cx=i*w+(j%2?w/2:0),cy=j*1.5*r;
        c.beginPath();for(a=0;a<6;a++){var an=Math.PI/6+a*Math.PI/3,px=cx+r*Math.cos(an),py=cy+r*Math.sin(an);a?c.lineTo(px,py):c.moveTo(px,py);}
        c.closePath();c.stroke();
      }
    }
    else if(m==="etoiles"){
      c.fillStyle=bg.c2;c.globalAlpha=.85;
      for(i=0;i<46;i++){
        x=alea(i*3+1)*W;y=alea(i*3+2)*H;var s=8+alea(i*3+3)*20;
        c.beginPath();for(j=0;j<8;j++){var an2=-Math.PI/2+j*Math.PI/4,rr=j%2?s*.28:s;j?c.lineTo(x+rr*Math.cos(an2),y+rr*Math.sin(an2)):c.moveTo(x+rr*Math.cos(an2),y+rr*Math.sin(an2));}
        c.closePath();c.fill();
      }
    }
    c.restore();
  }

  /* ===================== DESSIN : TRAITS ===================== */
  function tracer(c,s){
    var p=s.pts,n=p.length/2,t=s.tool,sz=s.size,i,k;
    if(!n)return;
    c.save();c.lineCap="round";c.lineJoin="round";
    c.strokeStyle=s.color;c.fillStyle=s.color;
    if(t==="spray"){
      for(i=0;i<n;i++)for(k=0;k<14;k++){
        var a=alea(s.seed+i*131+k*7)*6.2832,rr=sz*1.7*Math.sqrt(alea(s.seed+i*977+k*13+5));
        c.fillRect(p[2*i]+rr*Math.cos(a),p[2*i+1]+rr*Math.sin(a),2.4,2.4);
      }
      c.restore();return;
    }
    if(t==="gomme"){c.globalCompositeOperation="destination-out";c.strokeStyle="#000";c.lineWidth=sz*2;}
    else if(t==="crayon"){c.globalAlpha=.88;c.lineWidth=Math.max(1.5,sz*.3);}
    else if(t==="pinceau"){c.lineWidth=sz*1.3;c.shadowColor=s.color;c.shadowBlur=sz*.7;}
    else if(t==="surligneur"){c.globalAlpha=.38;c.lineWidth=sz*3;c.lineCap="square";}
    else c.lineWidth=sz;
    c.beginPath();c.moveTo(p[0],p[1]);
    if(n===1)c.lineTo(p[0]+.01,p[1]);
    else{
      for(i=1;i<n-1;i++)c.quadraticCurveTo(p[2*i],p[2*i+1],(p[2*i]+p[2*i+2])/2,(p[2*i+1]+p[2*i+3])/2);
      c.lineTo(p[2*(n-1)],p[2*(n-1)+1]);
    }
    c.stroke();
    c.restore();
  }

  /* ===================== DESSIN : AUTOCOLLANTS ET TEXTES ===================== */
  function dessinerItem(c,o){
    c.save();c.translate(o.x,o.y);c.rotate(o.r||0);
    if(o.k==="text"){c.font=fontStr(o.font,o.fs);c.fillStyle=o.color;c.textAlign="center";c.textBaseline="middle";c.fillText(o.text,0,0);}
    else{
      var d=dims(o),im=imgs[o.id];
      if(o.f)c.scale(-1,1);
      if(im&&im.complete&&im.naturalWidth)c.drawImage(im,-d.w/2,-d.h/2,d.w,d.h);
    }
    c.restore();
  }
  function refaireCalque(){
    lctx.clearRect(0,0,W,H);
    objs.forEach(function(o){if(o.k==="stroke")tracer(lctx,o);else dessinerItem(lctx,o);});
    layerDirty=false;
  }

  /* ===================== SÉLECTION ===================== */
  function geom(o){
    var d=dims(o),k=K(),pad=10*k,hw=d.w/2+pad,hh=d.h/2+pad,cs=Math.cos(o.r||0),sn=Math.sin(o.r||0);
    function P(lx,ly){return{x:o.x+lx*cs-ly*sn,y:o.y+lx*sn+ly*cs};}
    return{corners:[P(-hw,-hh),P(hw,-hh),P(hw,hh),P(-hw,hh)],top:P(0,-hh),ro:P(0,-hh-38*k),sc:P(hw,hh)};
  }
  function poignees(o){
    var g=geom(o),k=K();
    ctx.save();
    ctx.strokeStyle="#d16fd6";ctx.lineWidth=2.5*k;ctx.setLineDash([8*k,6*k]);
    ctx.beginPath();g.corners.forEach(function(c,i){if(i)ctx.lineTo(c.x,c.y);else ctx.moveTo(c.x,c.y);});ctx.closePath();ctx.stroke();
    ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(g.top.x,g.top.y);ctx.lineTo(g.ro.x,g.ro.y);ctx.stroke();
    [g.ro,g.sc].forEach(function(h,i){
      ctx.beginPath();ctx.arc(h.x,h.y,14*k,0,6.2832);ctx.fillStyle=i?"#f7dc5b":"#ffffff";ctx.fill();
      ctx.lineWidth=3*k;ctx.strokeStyle="#142b05";ctx.stroke();
      ctx.lineWidth=2.4*k;ctx.lineCap="round";ctx.beginPath();
      if(i){ctx.moveTo(h.x-5*k,h.y+5*k);ctx.lineTo(h.x+5*k,h.y-5*k);ctx.moveTo(h.x+5*k,h.y-5*k);ctx.lineTo(h.x+1*k,h.y-5*k);ctx.moveTo(h.x+5*k,h.y-5*k);ctx.lineTo(h.x+5*k,h.y-1*k);ctx.moveTo(h.x-5*k,h.y+5*k);ctx.lineTo(h.x-1*k,h.y+5*k);ctx.moveTo(h.x-5*k,h.y+5*k);ctx.lineTo(h.x-5*k,h.y+1*k);}
      else{ctx.arc(h.x,h.y,6*k,.6,5.3);}
      ctx.stroke();
    });
    ctx.restore();
  }
  function toucher(p){
    for(var i=objs.length-1;i>=0;i--){
      var o=objs[i];if(o.k==="stroke")continue;
      var d=dims(o),dx=p.x-o.x,dy=p.y-o.y,c=Math.cos(-(o.r||0)),s=Math.sin(-(o.r||0)),lx=dx*c-dy*s,ly=dx*s+dy*c;
      if(Math.abs(lx)<=d.w/2+8&&Math.abs(ly)<=d.h/2+8)return o;
    }
    return null;
  }

  /* ===================== RENDU ===================== */
  function dessiner(){
    dirty=false;
    if(layerDirty)refaireCalque();
    dessinerFond(ctx);
    if(actif){wctx.clearRect(0,0,W,H);wctx.drawImage(layer,0,0);tracer(wctx,actif);ctx.drawImage(work,0,0);}
    else ctx.drawImage(layer,0,0);
    if(sel)poignees(sel);
  }

  /* ===================== HISTORIQUE ET SAUVEGARDE ===================== */
  function snap(){return{o:objs.map(function(o){return Object.assign({},o);}),b:Object.assign({},bg)};}
  function majBarre(){
    $("af-annuler").disabled=hpos<=0;
    $("af-refaire").disabled=hpos>=hist.length-1;
  }
  function sauver(){
    clearTimeout(tSave);
    tSave=setTimeout(function(){try{localStorage.setItem(CLE,JSON.stringify({o:objs,b:bg}));}catch(e){}},300);
  }
  function commit(){
    hist=hist.slice(0,hpos+1);hist.push(snap());
    if(hist.length>MAXH)hist.shift();
    hpos=hist.length-1;
    sauver();majBarre();
  }
  function restaurer(s){
    objs=s.o.map(function(o){return Object.assign({},o);});bg=Object.assign({},s.b);
    sel=null;layerDirty=true;majFondUI();majSel();demander();
  }
  function annuler(){if(hpos>0){hpos--;restaurer(hist[hpos]);sauver();majBarre();}}
  function refaire(){if(hpos<hist.length-1){hpos++;restaurer(hist[hpos]);sauver();majBarre();}}
  function charger(){
    try{
      var j=JSON.parse(localStorage.getItem(CLE)||"null");
      if(!j||!Array.isArray(j.o))return;
      objs=j.o.filter(function(o){
        if(!o||typeof o!=="object")return false;
        if(o.k==="stroke")return Array.isArray(o.pts)&&typeof o.tool==="string";
        if(o.k==="item")return !!DEF[o.id];
        if(o.k==="text")return typeof o.text==="string";
        return false;
      });
      if(j.b&&typeof j.b==="object")bg={m:String(j.b.m||"uni"),c1:String(j.b.c1||FOND0.c1),c2:String(j.b.c2||FOND0.c2)};
    }catch(e){objs=[];bg=Object.assign({},FOND0);}
  }

  /* ===================== ACTIONS SUR L’ÉLÉMENT SÉLECTIONNÉ ===================== */
  function majSel(){
    var bar=$("af-sel");
    bar.hidden=!sel;
    $("af-miroir").hidden=!(sel&&sel.k==="item");
    if(sel&&sel.k==="text"){
      var inp=$("af-texte");
      if(document.activeElement!==inp)inp.value=sel.text;
      police=sel.font;majPolice();
      couleur=sel.color;majPalettes();majApercu();
    }
  }
  function echelle(f){if(!sel)return;if(sel.k==="text")sel.fs=clamp(sel.fs*f,16,600);else sel.s=clamp(sel.s*f,.15,5);}
  function supprimer(){if(!sel)return;objs.splice(objs.indexOf(sel),1);sel=null;layerDirty=true;commit();majSel();demander();dire("Retiré de la feuille.");}
  function devant(){if(!sel)return;objs.push(objs.splice(objs.indexOf(sel),1)[0]);layerDirty=true;commit();demander();}
  function derriere(){if(!sel)return;objs.unshift(objs.splice(objs.indexOf(sel),1)[0]);layerDirty=true;commit();demander();}
  function miroir(){if(!sel||sel.k!=="item")return;sel.f=sel.f?0:1;layerDirty=true;commit();demander();}
  function dupliquer(){
    if(!sel)return;
    var c=Object.assign({},sel);c.x=Math.min(W-20,c.x+45);c.y=Math.min(H-20,c.y+45);
    objs.push(c);sel=c;layerDirty=true;commit();majSel();demander();
  }

  /* ===================== AJOUTS ===================== */
  function choisirOutil(o){
    outil=o;
    Array.prototype.forEach.call(sec.querySelectorAll("[data-outil]"),function(b){b.setAttribute("aria-pressed",b.getAttribute("data-outil")===o?"true":"false");});
    cv.setAttribute("data-outil",o);
    if(o!=="deplacer"){sel=null;majSel();demander();}
    majApercu();
  }
  function ajouterSticker(id,x,y){
    if(!DEF[id])return;
    var o={k:"item",id:id,x:clamp(x,40,W-40),y:clamp(y,40,H-40),s:1,r:0,f:0};
    objs.push(o);sel=o;layerDirty=true;
    choisirOutil("deplacer");commit();majSel();demander();
    dire("Posé ! Déplace-le du doigt ou de la souris, agrandis-le avec la poignée jaune, tourne-le avec le rond du haut.");
  }
  function ajouterTexte(){
    var inp=$("af-texte"),t=(inp.value||"").trim();
    if(!t){dire("Écris d’abord quelque chose dans la case.");inp.focus();return;}
    var o={k:"text",text:t,font:police,color:couleur,x:W/2+(Math.random()-.5)*60,y:H/2+(Math.random()-.5)*120,fs:110,r:0},w;
    w=dims(o).w;if(w>W*.85)o.fs=Math.max(24,Math.floor(o.fs*W*.85/w));
    objs.push(o);sel=o;layerDirty=true;
    choisirOutil("deplacer");commit();majSel();demander();
    dire("Texte posé. Tu peux le déplacer, l’agrandir, le tourner, ou changer sa couleur et sa police.");
  }

  /* ===================== POINTEUR SUR LA FEUILLE ===================== */
  cv.addEventListener("pointerdown",function(e){
    if(e.button>0||drag)return;
    var p=pt(e);
    if(outil==="deplacer"){
      if(sel){
        var g=geom(sel),R=22*K();
        if(dist(p,g.ro)<R)drag={mode:"rot",o:sel};
        else if(dist(p,g.sc)<R)drag={mode:"sca",o:sel,d0:Math.max(12,dist(p,{x:sel.x,y:sel.y})),v0:sel.k==="text"?sel.fs:sel.s};
      }
      if(!drag){
        var h=toucher(p);
        if(h){sel=h;drag={mode:"dep",o:h,dx:h.x-p.x,dy:h.y-p.y};}
        else sel=null;
      }
      if(drag){drag.pid=e.pointerId;drag.moved=false;try{cv.setPointerCapture(e.pointerId);}catch(x){}}
      majSel();demander();
    }else{
      sel=null;majSel();
      actif={k:"stroke",tool:outil,color:couleur,size:taille,pts:[p.x,p.y],seed:Math.floor(Math.random()*1e9)};
      drag={mode:"dessin",pid:e.pointerId};
      try{cv.setPointerCapture(e.pointerId);}catch(x){}
      demander();
    }
    e.preventDefault();
  });
  cv.addEventListener("pointermove",function(e){
    if(!drag||e.pointerId!==drag.pid)return;
    if(drag.mode==="dessin"){
      var evs=(e.getCoalescedEvents&&e.getCoalescedEvents())||[];
      if(!evs.length)evs=[e];
      var mini=actif.tool==="spray"?5:1.5;
      evs.forEach(function(ev){
        var p=pt(ev),n=actif.pts.length;
        if(Math.abs(p.x-actif.pts[n-2])+Math.abs(p.y-actif.pts[n-1])>=mini)actif.pts.push(p.x,p.y);
      });
    }else{
      var q=pt(e),o=drag.o;
      drag.moved=true;
      if(drag.mode==="dep"){o.x=clamp(q.x+drag.dx,0,W);o.y=clamp(q.y+drag.dy,0,H);}
      else if(drag.mode==="rot"){
        var an=Math.atan2(q.y-o.y,q.x-o.x)+Math.PI/2,pas=Math.PI/12,pr=Math.round(an/pas)*pas;
        o.r=Math.abs(an-pr)<.06?pr:an;
      }else if(drag.mode==="sca"){
        var f=dist(q,{x:o.x,y:o.y})/drag.d0;
        if(o.k==="text")o.fs=clamp(drag.v0*f,16,600);else o.s=clamp(drag.v0*f,.15,5);
      }
      layerDirty=true;
    }
    demander();
  });
  function fin(e){
    if(!drag||e.pointerId!==drag.pid)return;
    var d=drag;drag=null;
    if(d.mode==="dessin"){
      var s=actif;actif=null;
      s.pts=s.pts.map(r1);
      objs.push(s);tracer(lctx,s);commit();
    }else if(d.moved){layerDirty=true;commit();}
    demander();
  }
  cv.addEventListener("pointerup",fin);
  cv.addEventListener("pointercancel",fin);
  cv.addEventListener("contextmenu",function(e){e.preventDefault();});

  /* ===================== CLAVIER SUR LA FEUILLE ===================== */
  cv.addEventListener("keydown",function(e){
    var mod=e.ctrlKey||e.metaKey,k=e.key;
    if(mod&&(k==="z"||k==="Z")){e.preventDefault();if(e.shiftKey)refaire();else annuler();return;}
    if(mod&&(k==="y"||k==="Y")){e.preventDefault();refaire();return;}
    if(!sel)return;
    var pas=e.shiftKey?40:10,ok=true;
    if(k==="ArrowLeft")sel.x=clamp(sel.x-pas,0,W);
    else if(k==="ArrowRight")sel.x=clamp(sel.x+pas,0,W);
    else if(k==="ArrowUp")sel.y=clamp(sel.y-pas,0,H);
    else if(k==="ArrowDown")sel.y=clamp(sel.y+pas,0,H);
    else if(k==="+"||k==="=")echelle(1.1);
    else if(k==="-")echelle(1/1.1);
    else if(k==="["){sel.r=(sel.r||0)-.0873;}
    else if(k==="]"){sel.r=(sel.r||0)+.0873;}
    else if(k==="Delete"||k==="Backspace"){e.preventDefault();supprimer();return;}
    else ok=false;
    if(ok){e.preventDefault();layerDirty=true;demander();clearTimeout(tKey);tKey=setTimeout(commit,450);}
  });

  /* ===================== BOÎTE À OUTILS : ONGLETS ===================== */
  var onglets=Array.prototype.slice.call(sec.querySelectorAll(".af-onglet"));
  function ouvrirOnglet(b,focus){
    onglets.forEach(function(o){
      var on=o===b;o.setAttribute("aria-selected",on?"true":"false");o.tabIndex=on?0:-1;
      $(o.getAttribute("aria-controls")).hidden=!on;
    });
    if(focus)b.focus();
  }
  onglets.forEach(function(b,i){
    b.addEventListener("click",function(){ouvrirOnglet(b,false);});
    b.addEventListener("keydown",function(e){
      var n=-1;
      if(e.key==="ArrowRight")n=(i+1)%onglets.length;else if(e.key==="ArrowLeft")n=(i+onglets.length-1)%onglets.length;
      else if(e.key==="Home")n=0;else if(e.key==="End")n=onglets.length-1;
      if(n>=0){e.preventDefault();ouvrirOnglet(onglets[n],true);}
    });
  });

  /* ===================== BOÎTE À OUTILS : AUTOCOLLANTS (glisser-déposer) ===================== */
  var tray=$("af-tray");
  STICKERS.forEach(function(d){
    var b=document.createElement("button");b.type="button";b.className="af-tuile";b.setAttribute("data-id",d.id);
    b.setAttribute("aria-label",d.nom+" : l’ajouter à la feuille");
    var im=document.createElement("img");im.alt="";im.src=srcSticker(d);im.draggable=false;d.tuile=im;
    var sp=document.createElement("span");sp.textContent=d.nom;
    b.appendChild(im);b.appendChild(sp);tray.appendChild(b);
  });
  /* Le sapin suit la case 1 : on le redessine à chaque arrivée sur l’affiche (et au chargement). */
  function majSapin(){
    var d=DEF.sapin,u=srcSticker(d);
    if(imgs.sapin)imgs.sapin.src=u;
    if(d.tuile)d.tuile.src=u;
  }
  window.addEventListener("hashchange",function(){if(location.hash==="#affiche")majSapin();});
  if(location.hash==="#affiche")majSapin();
  tray.addEventListener("pointerdown",function(e){
    var b=e.target.closest&&e.target.closest("button[data-id]");
    if(!b||e.button>0||td)return;
    td={id:b.getAttribute("data-id"),x0:e.clientX,y0:e.clientY,pid:e.pointerId,ghost:null,b:b};
    try{b.setPointerCapture(e.pointerId);}catch(x){}
  });
  tray.addEventListener("pointermove",function(e){
    if(!td||e.pointerId!==td.pid)return;
    if(!td.ghost&&Math.abs(e.clientX-td.x0)+Math.abs(e.clientY-td.y0)>10){
      var g=document.createElement("img");g.src=td.b.querySelector("img").src;g.alt="";g.className="af-fantome";
      document.body.appendChild(g);td.ghost=g;
    }
    if(td.ghost){td.ghost.style.left=(e.clientX-40)+"px";td.ghost.style.top=(e.clientY-40)+"px";}
  });
  function finTray(e,annule){
    if(!td||e.pointerId!==td.pid)return;
    var t=td;td=null;
    if(!t.ghost)return;
    t.ghost.parentNode.removeChild(t.ghost);
    bloqueJusqua=Date.now()+500;
    if(annule)return;
    var r=cv.getBoundingClientRect();
    if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)ajouterSticker(t.id,(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height);
    else dire("Dépose l’autocollant sur la feuille pour le poser.");
  }
  tray.addEventListener("pointerup",function(e){finTray(e,false);});
  tray.addEventListener("pointercancel",function(e){finTray(e,true);});
  tray.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest("button[data-id]");
    if(!b||Date.now()<bloqueJusqua)return;
    ajouterSticker(b.getAttribute("data-id"),W/2+(Math.random()-.5)*160,H/2+(Math.random()-.5)*240);
  });

  /* ===================== BOÎTE À OUTILS : PALETTES ===================== */
  function palette(host,get,set,nom){
    COUL.forEach(function(c){
      var b=document.createElement("button");b.type="button";b.className="af-pastille";b.style.background=c[0];
      b.setAttribute("data-c",c[0]);b.setAttribute("aria-label",nom+" : "+c[1]);
      b.addEventListener("click",function(){set(c[0],true);});
      host.appendChild(b);
    });
    var l=document.createElement("label"),sp=document.createElement("span"),inp=document.createElement("input");
    l.className="af-perso";sp.textContent="Autre";inp.type="color";inp.setAttribute("aria-label",nom+" : choisir une autre couleur");
    inp.addEventListener("input",function(){set(inp.value,false);});
    inp.addEventListener("change",function(){set(inp.value,true);});
    l.appendChild(sp);l.appendChild(inp);host.appendChild(l);
    function maj(){
      var v=String(get()).toLowerCase();
      Array.prototype.forEach.call(host.querySelectorAll(".af-pastille"),function(b){b.setAttribute("aria-pressed",b.getAttribute("data-c")===v?"true":"false");});
      inp.value=/^#[0-9a-f]{6}$/.test(v)?v:"#000000";
    }
    refresh.push(maj);maj();
  }
  function majPalettes(){refresh.forEach(function(f){f();});}
  function setCouleur(c,fin){
    couleur=c;
    if(sel&&sel.k==="text"){sel.color=c;layerDirty=true;if(fin)commit();}
    majPalettes();majApercu();demander();
  }
  function setFond(cle,v,fin){
    bg[cle]=v;majFondUI();demander();
    if(fin)commit();
  }
  palette($("af-pal-dessin"),function(){return couleur;},setCouleur,"Couleur");
  palette($("af-pal-texte"),function(){return couleur;},setCouleur,"Couleur du texte");
  palette($("af-pal-c1"),function(){return bg.c1;},function(c,f){setFond("c1",c,f);},"Couleur du fond");
  palette($("af-pal-c2"),function(){return bg.c2;},function(c,f){setFond("c2",c,f);},"Deuxième couleur");

  /* ===================== BOÎTE À OUTILS : OUTILS DE DESSIN ===================== */
  Array.prototype.forEach.call(sec.querySelectorAll("[data-outil]"),function(b){
    b.addEventListener("click",function(){choisirOutil(b.getAttribute("data-outil"));});
  });
  var ap=$("af-apercu");
  function majApercu(){
    if(!ap)return;
    var c=ap.getContext("2d"),w=ap.width,h=ap.height,pts=[],i,t=outil==="deplacer"?"feutre":outil,sc=.6;
    c.clearRect(0,0,w,h);c.fillStyle="#f3f4e7";c.fillRect(0,0,w,h);
    for(i=0;i<=40;i++)pts.push(20+i*(w-40)/40,h/2+Math.sin(i/40*6.2832)*h*.26);
    if(t==="gomme"){tracer(c,{k:"stroke",tool:"feutre",color:couleur,size:h*.5,pts:[14,h/2,w-14,h/2]});}
    tracer(c,{k:"stroke",tool:t,color:couleur,size:taille*sc,pts:pts,seed:7});
  }
  $("af-taille").addEventListener("input",function(){taille=+this.value;majApercu();});

  /* ===================== BOÎTE À OUTILS : FOND ===================== */
  function majFondUI(){
    Array.prototype.forEach.call(sec.querySelectorAll("[data-motif]"),function(b){b.setAttribute("aria-pressed",b.getAttribute("data-motif")===bg.m?"true":"false");});
    $("af-bloc-c2").hidden=bg.m==="uni";
    majPalettes();
  }
  Array.prototype.forEach.call(sec.querySelectorAll("[data-motif]"),function(b){
    b.addEventListener("click",function(){bg.m=b.getAttribute("data-motif");majFondUI();demander();commit();});
  });

  /* ===================== BOÎTE À OUTILS : TEXTE ===================== */
  function majPolice(){Array.prototype.forEach.call(sec.querySelectorAll("[data-police]"),function(b){b.setAttribute("aria-pressed",b.getAttribute("data-police")===police?"true":"false");});}
  Array.prototype.forEach.call(sec.querySelectorAll("[data-police]"),function(b){
    b.addEventListener("click",function(){
      police=b.getAttribute("data-police");majPolice();
      if(sel&&sel.k==="text"){sel.font=police;layerDirty=true;commit();demander();}
    });
  });
  $("af-texte").addEventListener("input",function(){
    if(sel&&sel.k==="text"){sel.text=this.value||" ";layerDirty=true;demander();}
  });
  $("af-texte").addEventListener("change",function(){if(sel&&sel.k==="text")commit();});
  $("af-texte").addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();if(!(sel&&sel.k==="text"))ajouterTexte();}});
  $("af-ajout-texte").addEventListener("click",ajouterTexte);

  /* ===================== BARRES DE BOUTONS ===================== */
  $("af-devant").addEventListener("click",devant);
  $("af-derriere").addEventListener("click",derriere);
  $("af-miroir").addEventListener("click",miroir);
  $("af-dupliquer").addEventListener("click",dupliquer);
  $("af-suppr").addEventListener("click",supprimer);
  $("af-annuler").addEventListener("click",annuler);
  $("af-refaire").addEventListener("click",refaire);
  $("af-effacer").addEventListener("click",function(){
    var b=this;
    if(!effArme){
      effArme=true;b.textContent="Sûre ? Touche encore";
      tEff=setTimeout(function(){effArme=false;b.textContent="Tout effacer";},4000);
      return;
    }
    clearTimeout(tEff);effArme=false;b.textContent="Tout effacer";
    objs=[];bg=Object.assign({},FOND0);sel=null;layerDirty=true;
    commit();majFondUI();majSel();demander();dire("Feuille vierge. À toi de jouer !");
  });
  $("af-enreg").addEventListener("click",function(){
    try{
      if(layerDirty)refaireCalque();
      var ex=document.createElement("canvas");ex.width=W;ex.height=H;
      var ec=ex.getContext("2d");dessinerFond(ec);ec.drawImage(layer,0,0);
      ex.toBlob(function(b){
        if(!b){dire("L’image n’a pas pu être créée.");return;}
        var u=URL.createObjectURL(b),a=document.createElement("a");
        a.href=u;a.download="affiche-voyageuse.png";document.body.appendChild(a);a.click();document.body.removeChild(a);
        setTimeout(function(){URL.revokeObjectURL(u);},4000);
        dire("Ton affiche est enregistrée : tu la retrouveras dans tes téléchargements (ou tes photos).");
      },"image/png");
    }catch(e){dire("L’enregistrement n’a pas fonctionné sur cet appareil.");}
  });

  /* ===================== DÉMARRAGE ===================== */
  charger();
  hist=[snap()];hpos=0;
  choisirOutil("deplacer");
  ouvrirOnglet(onglets[0],false);
  majFondUI();majPolice();majSel();majBarre();majApercu();
  try{
    if(document.fonts&&document.fonts.load){
      Promise.all([document.fonts.load("700 40px Poppins"),document.fonts.load("italic 400 40px 'Libre Baskerville'"),document.fonts.load("500 40px Caveat")]).then(function(){layerDirty=true;demander();},function(){});
    }
  }catch(e){}
  demander();
})();
