/* Case 5 du calendrier de l’Avent : « Le marché de Noël d’Ines », mini-jeu de gestion.
   Au centre de la place : le sapin de la case 1, relu (en lecture seule) dans localStorage « abeille-sapin ».
   On construit jusqu’à 6 chalets différents, on les améliore, on décore la place, puis on « ouvre le marché » 40 s :
   les visiteurs demandent un produit, on touche le chalet qui le vend (ou la touche 1 à 6) avant qu’ils s’impatientent.
   Progression gardée sur l’appareil (clé « abeille-marche »). L’ouverture de la case (date, clic) est gérée par js/jeux/miel-fleche.js. */
(function(){
  var sec=document.getElementById("marche");if(!sec)return;
  var $=function(i){return document.getElementById(i);},CLE="abeille-marche",SV=$("mc-svg"),NS="http://www.w3.org/2000/svg";
  /* ----- données (modifiables ici) ----- */
  var CH={miel:{n:"Miel & Cire",e:"🍯"},choco:{n:"Chocolat chaud",e:"☕"},basque:{n:"Gâteau basque",e:"🥧"},marron:{n:"Marrons grillés",e:"🌰"},trefle:{n:"Trèfle d’Irlande",e:"🍀"},peluche:{n:"Peluches",e:"🧸"}},ORD=Object.keys(CH);
  var TOITS=["#e8523f","#1f4d3a","#d16fd6","#3f63a8"],SL=[[70,205],[150,250],[70,300],[450,205],[370,250],[450,300]],VX=[150,205,260,315,370],PRIX=30,DUREE=40000;
  var DECO={lum:{n:"Guirlandes lumineuses",e:"💡",p:25},neige:{n:"Neige qui tombe (+1 pot par vente)",e:"❄️",p:15},bzzz:{n:"Bzzz en renfort",e:"🐝",p:35}};
  var GENS=["🧑","👩","👨","🧒","👵","🧓","👧","🧑‍🎄"];
  /* sapin de la case 1 (mêmes essences, pots, LED, ornements) */
  var ESS={vert:["#2e6b4c","#1f4d3a"],givre:["#9fd0c0","#6fa898"],rose:["#f4a6b8","#e07f9c"],bleu:["#3f63a8","#2b467f"],neige:["#eef4fa","#c3d3e6"],violet:["#b07cd6","#8c55b8"],or:["#e6bf4f","#c49a2c"],rouge:["#e8523f","#b8372b"]};
  var POT={miel:["#f7c531","#d16fd6"],rose:["#f4a6b8","#1f4d3a"],bois:["#b9835a","#8a5a38"],coccinelle:["#e8352b","#2b2416"],delft:["#f8fbff","#1f4fb0"],or:["#e6bf4f","#b8860b"],violet:["#b07cd6","#f7c531"]};
  var LED={multi:["#f4a6b8","#f7dc5b","#00dcf9","#d16fd6","#8bd96b"],chaud:["#ffe9a8","#ffd36b","#fff3c9"],rose:["#f4a6b8","#ff7fa8","#ffc4d6"],glace:["#bfeaff","#7fd0ff","#e6f7ff","#8fb4ff"],feu:["#ff5a44","#ffb030","#f7dc5b"]};
  var SOM={etoile:"⭐",coeur:"❤️",flocon:"❄️",abeille:"🐝",coccinelle:"🐞"};
  var ORN={abeille:"🐝",coccinelle:"🐞",flocon:"❄️",marguerite:"🌼",champignon:"🍄",pomme:"🌰",canne:"🍬",pain:"🍪",miel:"🍯",coeur:"❤️",etoile:"⭐",cloche:"🔔",noeud:"🎀",cadeau:"🎁",bonnet:"🎅"};
  var BOULES={rouge:"#e8352b",doree:"#f7c531",bleue:"#3b7de0",rose:"#f4a6b8",violette:"#d16fd6",argent:"#dfe4ec"};
  /* ----- état ----- */
  var etat={p:80,j:1,ch:{},de:{},sv:0},jeu=null,timer=0,dernier=0,confirme=0;
  try{
    var b=JSON.parse(localStorage.getItem(CLE)||"null");
    if(b&&typeof b==="object"){
      if(isFinite(b.p))etat.p=Math.max(0,b.p|0);if(b.j>=1)etat.j=b.j|0;if(b.sv>=0)etat.sv=b.sv|0;
      if(b.ch&&typeof b.ch==="object")Object.keys(b.ch).forEach(function(k){var c=b.ch[k];if(SL[k]&&c&&CH[c.t])etat.ch[k]={t:c.t,r:(c.r|0)%4,n:Math.min(3,Math.max(1,(c.n|0)||1))};});
      if(b.de)Object.keys(DECO).forEach(function(k){if(b.de[k]===true)etat.de[k]=true;});
    }
  }catch(e){}
  function sauver(){try{localStorage.setItem(CLE,JSON.stringify(etat));}catch(e){}}
  function msg(t){$("mc-msg").textContent=t;}
  function actif(){return location.hash==="#marche";}
  function etoiles(){return Math.min(5,Math.floor(etat.sv/25));}
  function slotDe(t){for(var s=0;s<SL.length;s++)if(etat.ch[s]&&etat.ch[s].t===t)return s;return -1;}
  function libre(){for(var s=0;s<SL.length;s++)if(!etat.ch[s])return s;return -1;}
  /* ----- le sapin de la case 1, relu ----- */
  function lireSapin(){
    var S={t:3,e:"vert",p:"miel",s:"etoile",g:false,l:false,lp:"multi",o:[]};
    try{
      var a=JSON.parse(localStorage.getItem("abeille-sapin")||"null");
      if(a&&typeof a==="object"){
        if(a.t>=2&&a.t<=6)S.t=a.t|0;if(ESS[a.e])S.e=a.e;if(POT[a.p])S.p=a.p;
        if(SOM[a.s]||a.s==="aucun")S.s=a.s;else if(a.s===false)S.s="aucun";
        if(a.g===true){S.g=true;if(a.l===true)S.l=true;}if(LED[a.lp])S.lp=a.lp;
        if(Array.isArray(a.o))a.o.slice(0,40).forEach(function(v){if(v&&(ORN[v.k]||/^boule-/.test(v.k))&&isFinite(v.x)&&isFinite(v.y))S.o.push({k:v.k,x:+v.x,y:+v.y});});
      }
    }catch(e){}
    return S;
  }
  function chemin(i,moitie){
    var base=290-i*34,apex=base-74,w=214-i*30,r=150+w/2,k=4,seg=w/k,n=moitie?k/2:k,x0,x1,j,d="M150 "+apex+"L"+r+" "+(base-6);
    for(j=0;j<n;j++){x0=r-j*seg;x1=r-(j+1)*seg;d+="Q"+((x0+x1)/2)+" "+(base+12)+" "+x1+" "+(base-6);}
    return d+"Z";
  }
  function sapinSvg(S){
    var E=ESS[S.e],P=POT[S.p],cols=LED[S.lp],idx=0,i,j,base,y0,hw,sag,x0,x2,cy,n,t,u,x,y,h='<rect x="138" y="292" width="24" height="24" fill="#8a5a38" stroke="#142b05" stroke-width="2.5"/>';
    for(i=0;i<S.t;i++)h+='<path d="'+chemin(i)+'" fill="'+E[0]+'"/><path d="'+chemin(i,1)+'" fill="'+E[1]+'" opacity=".5"/><path d="'+chemin(i)+'" fill="none" stroke="#142b05" stroke-width="2.5"/>';
    h+='<path d="M100 320L108 352L192 352L200 320Z" fill="'+P[0]+'" stroke="#142b05" stroke-width="2.5"/><rect x="92" y="306" width="116" height="15" rx="5" fill="'+P[1]+'" stroke="#142b05" stroke-width="2.5"/>';
    if(S.g)for(i=0;i<S.t;i++){
      base=290-i*34;y0=base-22;hw=((214-i*30)/2)*((y0-(base-74))/68)*.92;sag=9+hw*.08;x0=150-hw;x2=150+hw;cy=y0+2*sag;n=Math.max(3,Math.round(hw*2/20));
      for(j=0;j<n;j++){t=(j+.5)/n;u=1-t;x=u*u*x0+2*u*t*150+t*t*x2;y=u*u*y0+2*u*t*cy+t*t*y0;
        h+='<circle cx="'+x.toFixed(1)+'" cy="'+(y+4).toFixed(1)+'" r="4.4" fill="'+(S.l?cols[idx++%cols.length]:"#cfcabb")+'" stroke="#142b05" stroke-width="1.3"'+(S.l?' class="mc-lamp"':'')+'/>';}
    }
    S.o.forEach(function(o){
      if(/^boule-/.test(o.k))h+='<circle cx="'+o.x+'" cy="'+(o.y+24)+'" r="12" fill="'+(BOULES[o.k.slice(6)]||"#e8352b")+'" stroke="#142b05" stroke-width="2"/>';
      else h+='<text x="'+o.x+'" y="'+(o.y+30)+'" text-anchor="middle" font-size="26">'+ORN[o.k]+'</text>';
    });
    if(S.s!=="aucun")h+='<text x="150" y="'+(290-(S.t-1)*34-74+8)+'" text-anchor="middle" font-size="34">'+SOM[S.s]+'</text>';
    return h;
  }
  /* ----- la scène ----- */
  function chalet(s){
    var c=etat.ch[s],C=CH[c.t],p=SL[s];
    return '<g class="mc-ch" data-s="'+s+'" tabindex="0" role="button" aria-label="Chalet '+(s+1)+' : '+C.n+', niveau '+c.n+'. Servir un visiteur." transform="translate('+p[0]+' '+p[1]+')">'
      +'<rect x="-34" y="-46" width="68" height="46" fill="#8a5a38" stroke="#142b05" stroke-width="2.5"/><rect x="-27" y="-40" width="54" height="24" rx="2" fill="#fff6a8" stroke="#142b05" stroke-width="2"/>'
      +'<rect x="-34" y="-16" width="68" height="7" fill="#6b4328" stroke="#142b05" stroke-width="2"/><text y="-21" text-anchor="middle" font-size="19">'+C.e+'</text>'
      +'<polygon points="-42,-46 0,-78 42,-46" fill="'+TOITS[c.r]+'" stroke="#142b05" stroke-width="2.5" stroke-linejoin="round"/>'
      +'<text y="-54" text-anchor="middle" font-size="11" fill="#fff6a8">'+"★".repeat(c.n)+'</text>'
      +'<circle cx="-34" cy="-46" r="9" fill="#fffdf3" stroke="#142b05" stroke-width="2"/><text x="-34" y="-42" text-anchor="middle" font-size="11" font-weight="700" fill="#142b05">'+(s+1)+'</text></g>';
  }
  function vide(s){var p=SL[s];return '<g transform="translate('+p[0]+' '+p[1]+')" aria-hidden="true"><rect x="-34" y="-46" width="68" height="46" rx="6" fill="none" stroke="#bfd0ea" stroke-width="2" stroke-dasharray="5 5" opacity=".6"/><text y="-17" text-anchor="middle" font-size="22" fill="#bfd0ea" opacity=".7">＋</text></g>';}
  function scene(){
    var h='<ellipse cx="260" cy="340" rx="290" ry="62" fill="#f4f8ff"/>',i,p,im=window.POLLEN&&POLLEN.orig;
    [[40,30],[120,60],[200,25],[330,40],[420,20],[490,70],[260,12]].forEach(function(q){h+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="2" fill="#fff6a8" opacity=".8"/>';});
    [0,3,1,4,2,5].forEach(function(s){h+=etat.ch[s]?chalet(s):vide(s);});
    h+='<g aria-hidden="true" transform="translate(260 262) scale(.55) translate(-150 -352)">'+sapinSvg(lireSapin())+'</g>';
    if(etat.de.lum){h+='<path d="M10 90Q260 150 510 90" fill="none" stroke="#fff6a8" stroke-width="1.5" opacity=".6" aria-hidden="true"/>';
      for(i=0;i<15;i++){p=i/14;h+='<circle class="mc-lamp" cx="'+(10+500*p).toFixed(1)+'" cy="'+(90+60*p*(1-p)*2+2).toFixed(1)+'" r="4.5" fill="'+LED.multi[i%5]+'" style="animation-delay:-'+((i%4)*.45).toFixed(2)+'s"/>';}}
    if(etat.de.neige)for(i=0;i<30;i++)h+='<circle class="sp-flo" cx="'+((i*89)%520+4)+'" cy="0" r="'+(1.5+(i%3)*.8).toFixed(1)+'" fill="#fff" style="animation-duration:'+(6+(i%5)*1.8).toFixed(1)+'s;animation-delay:-'+((i*1.3)%9).toFixed(1)+'s;transform:translateY('+((i*83)%340)+'px)"/>';
    if(etat.de.bzzz&&im)h+='<image class="mc-bzzz" href="'+im+'" x="400" y="40" width="46" height="35"/>';
    $("mc-fixe").innerHTML=h;
    SV.setAttribute("aria-label","Marché de Noël : "+Object.keys(etat.ch).length+" chalet(s) autour du sapin");
  }
  function visiteurs(){
    $("mc-vis").innerHTML=jeu?jeu.vis.map(function(v){
      var f=Math.max(0,v.reste/v.total);
      return '<g transform="translate('+VX[v.pos]+' 322)"><text text-anchor="middle" font-size="26">'+v.g+'</text><rect x="-17" y="-56" width="34" height="24" rx="8" fill="#fffdf3" stroke="#142b05" stroke-width="2"/><text text-anchor="middle" y="-39" font-size="16">'+CH[v.w].e+'</text><rect x="-15" y="-28" width="30" height="4" rx="2" fill="rgba(0,0,0,.3)"/><rect x="-15" y="-28" width="'+(30*f).toFixed(1)+'" height="4" rx="2" fill="'+(f>.5?"#8bd96b":f>.25?"#f7c531":"#e8523f")+'"/></g>';
    }).join(""):"";
  }
  /* ----- panneau ----- */
  function scores(){
    var n=etoiles();
    $("mc-pots").textContent=etat.p;$("mc-jour").textContent=etat.j;$("mc-etoiles").textContent="★".repeat(n)+"☆".repeat(5-n);
    $("mc-temps").textContent=jeu?Math.max(0,Math.ceil(jeu.reste/1000))+" s":"–";$("mc-servis").textContent=jeu?jeu.serv:"–";
    $("mc-go").disabled=!!jeu;
  }
  function panneau(){
    var run=!!jeu,h="",l=libre();
    ORD.forEach(function(t){
      var s=slotDe(t),c=s>=0?etat.ch[s]:null,pr;
      if(!c)h+='<div class="mc-rang"><span>'+CH[t].e+" "+CH[t].n+'</span><button type="button" class="sd-btn" data-a="b" data-t="'+t+'"'+(run||l<0||etat.p<PRIX?" disabled":"")+'>Construire · '+PRIX+' 🍯</button></div>';
      else{pr=c.n<3?20+c.n*20:0;
        h+='<div class="mc-rang"><span>'+CH[t].e+" "+CH[t].n+" · n°"+(s+1)+" · "+"★".repeat(c.n)+'</span><button type="button" class="sd-btn" data-a="u" data-s="'+s+'"'+(run||!pr||etat.p<pr?" disabled":"")+'>'+(pr?"Améliorer · "+pr+" 🍯":"Niveau max")+'</button><button type="button" class="sd-btn" data-a="r" data-s="'+s+'"'+(run?" disabled":"")+' aria-label="Changer la couleur du toit du chalet '+(s+1)+'">Toit</button></div>';}
    });
    $("mc-chalets").innerHTML=h;h="";
    Object.keys(DECO).forEach(function(k){var d=DECO[k],on=!!etat.de[k];
      h+='<button type="button" class="sd-btn" data-a="d" data-k="'+k+'" aria-pressed="'+(on?"true":"false")+'"'+(on||run||etat.p<d.p?" disabled":"")+'>'+d.e+" "+d.n+(on?" ✓":" · "+d.p+" 🍯")+'</button>';});
    $("mc-deco").innerHTML=h;scores();
  }
  function refaire(){scene();panneau();visiteurs();}
  /* ----- le jeu ----- */
  function pose(){
    var libres=[],pool=[],t,w;
    VX.forEach(function(_,i){if(!jeu.vis.some(function(v){return v.pos===i;}))libres.push(i);});
    if(!libres.length)return;
    ORD.forEach(function(t){var k=slotDe(t)>=0?3:1;while(k--)pool.push(t);});
    w=pool[Math.floor(Math.random()*pool.length)];
    t=9000*(etat.de.lum?1.3:1)*(.85+Math.random()*.3);
    jeu.vis.push({pos:libres[Math.floor(Math.random()*libres.length)],w:w,g:GENS[Math.floor(Math.random()*GENS.length)],reste:t,total:t});
  }
  function servir(s,auto){
    var c=etat.ch[s],cible=null,g;
    if(!c||!jeu)return false;
    jeu.vis.forEach(function(v){if(v.w===c.t&&(!cible||v.reste<cible.reste))cible=v;});
    if(!cible){if(!auto)msg("Personne ne demande « "+CH[c.t].n+" » pour l’instant.");return false;}
    g=5+3*c.n+(etat.de.neige?1:0)+(!auto&&cible.reste>cible.total*.5?2:0);
    jeu.vis.splice(jeu.vis.indexOf(cible),1);jeu.serv++;jeu.gain+=g;etat.p+=g;sauver();
    msg((auto?"Bzzz a servi un visiteur : +":"Servi ! +")+g+" 🍯");scores();visiteurs();return true;
  }
  function aider(){
    var l=jeu.vis.slice().sort(function(a,b){return a.reste-b.reste;}),i,s;
    for(i=0;i<l.length;i++){s=slotDe(l[i].w);if(s>=0){servir(s,true);return;}}
  }
  function tick(){
    if(!jeu)return;
    var now=performance.now(),dt=Math.min(500,now-dernier);dernier=now;
    jeu.reste-=dt;
    jeu.vis=jeu.vis.filter(function(v){v.reste-=dt;if(v.reste<=0){jeu.manq++;return false;}return true;});
    jeu.proch-=dt;
    if(jeu.reste>3000&&jeu.proch<=0){pose();jeu.proch=Math.max(1100,2600-etat.j*140)*(.8+Math.random()*.4);}
    if(etat.de.bzzz){jeu.aide-=dt;if(jeu.aide<=0){jeu.aide=6000;aider();}}
    if(jeu.reste<=0){fin();return;}
    scores();visiteurs();
  }
  function fin(){
    var b=jeu,avant=etoiles();
    clearInterval(timer);timer=0;jeu=null;
    etat.sv+=b.serv;etat.j++;sauver();
    msg("Jour "+(etat.j-1)+" terminé : "+b.serv+" visiteur"+(b.serv>1?"s":"")+" servi"+(b.serv>1?"s":"")+", "+b.manq+" reparti"+(b.manq>1?"s":"")+" déçu"+(b.manq>1?"s":"")+", +"+b.gain+" 🍯."+(etoiles()>avant?" Une étoile de plus pour ton marché !":"")+" Construis, améliore ou décore, puis rouvre.");
    if(etoiles()>avant&&window.abeilleReussite)abeilleReussite();
    refaire();
  }
  function lancer(){
    if(jeu)return;
    if(!Object.keys(etat.ch).length){msg("Construis d’abord un chalet.");return;}
    jeu={reste:DUREE,vis:[],proch:600,serv:0,manq:0,gain:0,aide:6000};
    dernier=performance.now();timer=setInterval(tick,200);
    msg("Le marché est ouvert ! Touche le chalet qui vend ce que demande le visiteur (ou la touche 1 à 6).");
    panneau();visiteurs();
  }
  /* ----- commandes ----- */
  $("mc-go").addEventListener("click",lancer);
  $("mc-chalets").addEventListener("click",function(e){
    var bt=e.target.closest("button[data-a]"),a,s,l,c,pr;if(!bt||jeu)return;
    a=bt.getAttribute("data-a");s=+bt.getAttribute("data-s");
    if(a==="b"){l=libre();if(l<0||etat.p<PRIX)return;etat.p-=PRIX;etat.ch[l]={t:bt.getAttribute("data-t"),r:l%4,n:1};msg(CH[etat.ch[l].t].n+" : le chalet n°"+(l+1)+" est construit.");}
    else if(a==="u"){c=etat.ch[s];pr=c&&c.n<3?20+c.n*20:0;if(!pr||etat.p<pr)return;etat.p-=pr;c.n++;msg("Chalet n°"+(s+1)+" amélioré : il rapporte plus par vente.");}
    else if(a==="r"&&etat.ch[s])etat.ch[s].r=(etat.ch[s].r+1)%4;
    sauver();refaire();
  });
  $("mc-deco").addEventListener("click",function(e){
    var bt=e.target.closest("button[data-a=d]"),d;if(!bt||jeu)return;
    d=DECO[bt.getAttribute("data-k")];if(!d||etat.de[bt.getAttribute("data-k")]||etat.p<d.p)return;
    etat.p-=d.p;etat.de[bt.getAttribute("data-k")]=true;msg(d.n.split(" (")[0]+" : installé !");sauver();refaire();
  });
  SV.addEventListener("click",function(e){var c=e.target.closest(".mc-ch");if(c)servir(+c.getAttribute("data-s"));});
  SV.addEventListener("keydown",function(e){
    var c=e.target.closest&&e.target.closest(".mc-ch");
    if(c&&(e.key==="Enter"||e.key===" ")){e.preventDefault();servir(+c.getAttribute("data-s"));}
  });
  document.addEventListener("keydown",function(e){
    if(!actif()||!jeu||e.ctrlKey||e.metaKey||e.altKey||!/^[1-6]$/.test(e.key))return;
    servir(+e.key-1);
  });
  $("mc-recom").addEventListener("click",function(){
    var bt=$("mc-recom");
    if(!confirme){confirme=setTimeout(function(){confirme=0;bt.textContent="Recommencer";},3500);bt.textContent="Sûr ? Reclique pour tout effacer";return;}
    clearTimeout(confirme);confirme=0;bt.textContent="Recommencer";
    if(timer){clearInterval(timer);timer=0;}jeu=null;etat={p:80,j:1,ch:{},de:{},sv:0};sauver();msg("Nouvelle place, tout est à construire.");refaire();
  });
  /* ----- entrée / sortie de la page (la case n’existe qu’à partir du 5 décembre, minuit) ----- */
  function pause(){if(timer){clearInterval(timer);timer=0;}}
  function reprendre(){if(jeu&&!timer){dernier=performance.now();timer=setInterval(tick,200);}}
  function entrer(){
    if(!actif()){pause();return;}
    if(!window.caseOuverte)return;
    window.caseOuverte(5).then(function(o){
      if(!actif())return;
      if(!o){location.hash="#a-venir";return;}
      refaire();
      if(jeu){reprendre();msg("Reprise du marché.");}
      else if(!$("mc-msg").textContent)msg("Bienvenue sur la place du marché ! Construis tes chalets, puis ouvre le marché.");
    });
  }
  window.addEventListener("hashchange",entrer);
  document.addEventListener("visibilitychange",function(){if(document.hidden)pause();else if(actif())reprendre();});
  SV.innerHTML='<g id="mc-fixe"></g><g id="mc-vis" pointer-events="none" aria-hidden="true"></g>';
  refaire();entrer();
})();
