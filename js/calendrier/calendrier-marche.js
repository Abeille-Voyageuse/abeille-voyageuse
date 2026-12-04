/* Case 5 du calendrier de l’Avent : « Le marché de Noël d’Ines », mini-jeu de gestion.
   Au centre de la place : le sapin de la case 1, copié en lecture seule depuis les dessins de sa page (état gardé dans « abeille-sapin »).
   On construit jusqu’à 6 chalets différents, on les améliore, on décore la place, puis on « ouvre le marché » 40 s :
   les visiteurs demandent un produit, on touche le chalet qui le vend (ou la touche 1 à 6) avant qu’ils s’impatientent.
   Progression gardée sur l’appareil (clé « abeille-marche »). L’ouverture de la case (date, clic) est gérée par js/jeux/miel-fleche.js. */
(function(){
  var sec=document.getElementById("marche");if(!sec)return;
  var $=function(i){return document.getElementById(i);},CLE="abeille-marche",SV=$("mc-svg"),NS="http://www.w3.org/2000/svg";
  /* ----- panneau à onglets (même principe que le sapin de la case 1) ----- */
  (function(){
    var pan=sec.querySelector(".mc-panneau");if(!pan)return;
    pan.innerHTML='<div class="mc-panneau-in">'
      +'<div class="jeu-score" role="group" aria-label="Ton marché"><span>Pots <b id="mc-pots">80</b></span><span>Jour <b id="mc-jour">1</b></span><span>Étoiles <b id="mc-etoiles">☆☆☆☆☆</b></span></div>'
      +'<div class="mc-haut"><button type="button" class="sn-btn" id="mc-go">Ouvrir le marché</button><div class="jeu-score" role="group" aria-label="Journée en cours"><span>Temps <b id="mc-temps">–</b></span><span>Servis <b id="mc-servis">–</b></span></div></div>'
      +'<p class="sp-phrase" id="mc-msg" aria-live="polite"></p>'
      +'<div class="sp-onglets" role="tablist" aria-label="Catégories du marché">'
      +'<button type="button" role="tab" class="sp-onglet" id="mc-t-chalets" aria-controls="mc-v-chalets" aria-selected="true">Chalets</button>'
      +'<button type="button" role="tab" class="sp-onglet" id="mc-t-deco" aria-controls="mc-v-deco" aria-selected="false" tabindex="-1">Décos</button>'
      +'<button type="button" role="tab" class="sp-onglet" id="mc-t-regles" aria-controls="mc-v-regles" aria-selected="false" tabindex="-1">Règles</button></div>'
      +'<div class="sp-vues">'
      +'<div class="sp-vue" role="tabpanel" id="mc-v-chalets" aria-labelledby="mc-t-chalets"><div id="mc-chalets"></div></div>'
      +'<div class="sp-vue" role="tabpanel" id="mc-v-deco" aria-labelledby="mc-t-deco" hidden><div class="sp-ligne" id="mc-deco"></div></div>'
      +'<div class="sp-vue" role="tabpanel" id="mc-v-regles" aria-labelledby="mc-t-regles" hidden><p class="sn-aide">Ouvre le marché pendant 40 secondes : les visiteurs demandent un produit, touche le bon chalet (ou la touche 1 à 6 de ton clavier) avant qu’ils ne s’impatientent. Plus ton chalet est amélioré, plus il rapporte. Ton sapin de la case 1 trône au milieu de la place.</p><div class="sp-bas"><button type="button" class="sd-btn" id="mc-recom">Recommencer</button></div></div>'
      +'</div></div>';
    var TAB=["chalets","deco","regles"];
    function onglet(n,focus){
      TAB.forEach(function(k){
        var t=$("mc-t-"+k),v=$("mc-v-"+k),on=k===n;
        t.setAttribute("aria-selected",on?"true":"false");t.setAttribute("tabindex",on?"0":"-1");v.hidden=!on;
      });
      if(focus)$("mc-t-"+n).focus();
    }
    TAB.forEach(function(k,i){
      var t=$("mc-t-"+k);
      t.addEventListener("click",function(){onglet(k,false);});
      t.addEventListener("keydown",function(e){
        var j=e.key==="ArrowRight"?(i+1)%TAB.length:e.key==="ArrowLeft"?(i+TAB.length-1)%TAB.length:e.key==="Home"?0:e.key==="End"?TAB.length-1:-1;
        if(j<0)return;
        e.preventDefault();onglet(TAB[j],true);
      });
    });
  })();
  /* ----- données (modifiables ici) ----- */
  var INK="#142b05";
  var CH={miel:{n:"Miel & Cire"},choco:{n:"Chocolat chaud"},basque:{n:"Gâteau basque"},marron:{n:"Marrons grillés"},trefle:{n:"Trèfle d’Irlande"},peluche:{n:"Peluches"}},ORD=Object.keys(CH);
  var TOITS=["#e8523f","#1f4d3a","#d16fd6","#3f63a8"];
  /* emplacements des 6 chalets : [x, y du sol, échelle] ; devant à l’extérieur, au fond près du sapin */
  var SL=[[66,350,1],[186,308,.84],[66,240,.66],[574,350,1],[454,308,.84],[574,240,.66]],VX=[150,235,320,405,490],PRIX=30,DUREE=40000;
  var DECO={lum:{n:"Guirlandes lumineuses",p:25},neige:{n:"Neige qui tombe (+1 pot par vente)",p:15},bzzz:{n:"Bzzz en renfort",p:35}};
  var LEDC=["#f4a6b8","#f7dc5b","#00dcf9","#d16fd6","#8bd96b"];
  var VENDEURS=["#d16fd6","#3f63a8","#e8523f","#2e6b4c","#f7c531","#f4a6b8"];
  /* visiteurs : manteau, bonnet/écharpe, peau */
  var GENS=[{c:"#3f63a8",h:"#e8523f",s:"#f3c9a0"},{c:"#d16fd6",h:"#f7c531",s:"#d9a273"},{c:"#e8523f",h:"#1f4d3a",s:"#f7d6b5"},{c:"#1f4d3a",h:"#f4a6b8",s:"#a8714a"},{c:"#f4a6b8",h:"#3f63a8",s:"#f3c9a0"},{c:"#f7c531",h:"#d16fd6",s:"#d9a273"},{c:"#8a5a38",h:"#e8352b",s:"#f7d6b5"},{c:"#2e6b4c",h:"#f7dc5b",s:"#a8714a"}];
  /* ----- dessins SVG, dans le style du sapin de la case 1 (aplats, contour encre) ----- */
  function si(c,w){return ' fill="'+c+'" stroke="'+INK+'" stroke-width="'+(w||2.2)+'" stroke-linejoin="round"';}
  var FLOCON="M0 -15V15M-13 -7.5L13 7.5M-13 7.5L13 -7.5";
  var ICO={
    miel:function(){return '<path d="M-13 -7Q-16 7 -12 13Q0 17 12 13Q16 7 13 -7Z"'+si("#f7c531")+'/><rect x="-14" y="-16" width="28" height="9" rx="3"'+si("#d16fd6")+'/><ellipse cx="0" cy="4" rx="7" ry="5" fill="#fff6a8" stroke="'+INK+'" stroke-width="1.2"/>';},
    choco:function(){return '<path d="M10 -4H14Q19 -4 19 2Q19 8 10 8" fill="none" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round"/><path d="M-12 -8H10V8Q10 14 4 14H-6Q-12 14 -12 8Z"'+si("#f3f4e7")+'/><rect x="-10" y="-8" width="18" height="5" fill="#8a5a38"/><path d="M-6 -12Q-9 -15 -6 -18M2 -12Q-1 -15 2 -18" stroke="'+INK+'" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".55"/>';},
    basque:function(){return '<ellipse cx="0" cy="4" rx="15" ry="9"'+si("#b8860b")+'/><ellipse cx="0" cy="0" rx="15" ry="9"'+si("#e6bf4f")+'/><path d="M-8 -5L8 5M-3 -7L11 1M-11 -1L3 7M8 -5L-8 5M3 -7L-11 1M11 -1L-3 7" stroke="#b8860b" stroke-width="1.4" fill="none"/>';},
    marron:function(){return '<path d="M0 -13C-11 -11-14 5-8 11Q0 15 8 11C14 5 11 -11 0 -13Z"'+si("#8a5a38")+'/><path d="M-5 -2C-6 4-4 9 0 10" stroke="#b9835a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M-3.5 -11.5Q0 -16 3.5 -11.5Q0 -9.5 -3.5 -11.5Z"'+si("#e6bf4f",1.6)+'/>';},
    trefle:function(){var l="",r;for(r=0;r<360;r+=90)l+='<path d="M0 0C-10 -6-8 -16 0 -11C8 -16 10 -6 0 0Z" transform="rotate('+r+')"'+si("#8bd96b",1.8)+'/>';return '<path d="M0 0Q3 9 9 14" stroke="'+INK+'" stroke-width="2.2" fill="none" stroke-linecap="round"/>'+l;},
    peluche:function(){return '<circle cx="-10" cy="-10" r="5.5"'+si("#b9835a",2)+'/><circle cx="10" cy="-10" r="5.5"'+si("#b9835a",2)+'/><circle cx="0" cy="-2" r="12"'+si("#b9835a")+'/><ellipse cx="0" cy="3" rx="6" ry="4.6" fill="#f3d3b0" stroke="'+INK+'" stroke-width="1.4"/><ellipse cx="0" cy="1" rx="2" ry="1.4" fill="'+INK+'"/><circle cx="-4.6" cy="-4.6" r="1.4" fill="'+INK+'"/><circle cx="4.6" cy="-4.6" r="1.4" fill="'+INK+'"/><path d="M0 12L-8 18L-8 8ZM0 12L8 18L8 8Z"'+si("#d16fd6",1.8)+'/>';}
  };
  function ico(t,px,cl){return '<svg class="mc-ico'+(cl?" "+cl:"")+'" viewBox="-20 -20 40 40" width="'+px+'" height="'+px+'" aria-hidden="true" focusable="false">'+ICO[t]()+'</svg>';}
  function pot(){return ico("miel",20,"mc-pot");}
  function icoDeco(k){
    var im=window.POLLEN&&POLLEN.orig,c;
    if(k==="lum")c='<path d="M-3 -16H3" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="0" cy="-3" rx="9" ry="11"'+si("#f7dc5b")+'/><rect x="-5" y="7" width="10" height="7" rx="1.5"'+si("#cfcabb",2)+'/>';
    else if(k==="neige")c='<g fill="none" stroke-linecap="round"><path d="'+FLOCON+'" stroke="'+INK+'" stroke-width="6"/><path d="'+FLOCON+'" stroke="#bfe6ff" stroke-width="3"/></g>';
    else c=im?'<image href="'+im+'" x="-20" y="-15.2" width="40" height="30.4"/>':'<ellipse cx="0" cy="2" rx="9" ry="11"'+si("#f7c531")+'/><path d="M-8 0Q0 4 8 0" stroke="'+INK+'" stroke-width="3" fill="none"/><circle cx="0" cy="-10" r="6.5"'+si("#f7c531")+'/>';
    return '<svg class="mc-ico" viewBox="-20 -20 40 40" width="22" height="22" aria-hidden="true" focusable="false">'+c+'</svg>';
  }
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
  /* ----- le sapin de la case 1 : on copie, en lecture seule, les dessins déjà construits par sa page (celui enregistré sur l’appareil) ----- */
  function chemin(i,moitie){
    var base=290-i*34,apex=base-74,w=214-i*30,r=150+w/2,k=4,seg=w/k,n=moitie?k/2:k,x0,x1,j,d="M150 "+apex+"L"+r+" "+(base-6);
    for(j=0;j<n;j++){x0=r-j*seg;x1=r-(j+1)*seg;d+="Q"+((x0+x1)/2)+" "+(base+12)+" "+x1+" "+(base-6);}
    return d+"Z";
  }
  function sapinSecours(){
    var h='<rect x="138" y="292" width="24" height="24"'+si("#8a5a38",2.5)+'/>',i;
    for(i=0;i<3;i++)h+='<path d="'+chemin(i)+'"'+si("#2e6b4c",2.5)+'/>';
    return h+'<path d="M100 320L108 352L192 352L200 320Z"'+si("#f7c531",2.5)+'/><rect x="92" y="306" width="116" height="15" rx="5"'+si("#d16fd6",2.5)+'/>';
  }
  function sapinCopie(){
    var ids=["sp-tronc","sp-arbre","sp-pot","sp-cadeaux","sp-guir2","sp-deco","sp-ornements","sp-etoile"],h="",d="",vu=false,df=$("sp-svg")&&$("sp-svg").querySelector("defs");
    ids.forEach(function(id){
      var s=$(id),c;if(!s)return;
      if(s.firstChild)vu=true;
      c=s.cloneNode(true);
      [c].concat([].slice.call(c.querySelectorAll("*"))).forEach(function(e){
        ["id","tabindex","role","aria-label"].forEach(function(a){e.removeAttribute(a);});
        if(e.classList)["sp-orn","sp-sel","sp-nouv","sp-cad"].forEach(function(k){e.classList.remove(k);});
      });
      h+=c.outerHTML;
    });
    if(df)[].slice.call(df.children).forEach(function(e){if(e.tagName.toLowerCase()!=="filter")d+=e.outerHTML;});
    function ren(t){return t.replace(/sp-flou/g,"mc-flou").replace(/sp-i-/g,"mc-i-").replace(/sp-fl-/g,"mc-fl-");}
    return vu?{h:ren(h),d:ren(d)}:null;
  }
  /* ----- le décor : nuit, maisons, lampadaires, neige ----- */
  function etoile5(cx,cy,R,r){var p=[],i,a,q;for(i=0;i<10;i++){a=-Math.PI/2+i*Math.PI/5;q=i%2?r:R;p.push((cx+q*Math.cos(a)).toFixed(1)+","+(cy+q*Math.sin(a)).toFixed(1));}return p.join(" ");}
  function ampoule(x,y,i){return '<ellipse class="mc-lamp" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" rx="3" ry="4" fill="'+LEDC[i%5]+'" stroke="'+INK+'" stroke-width="1.2" style="animation-delay:-'+((i%4)*.45).toFixed(2)+'s"/>';}
  function lampe(x){
    return '<circle cx="'+x+'" cy="112" r="28" fill="rgba(247,220,91,.15)"/><path d="M'+x+' 120V250" stroke="'+INK+'" stroke-width="8" stroke-linecap="round"/><path d="M'+x+' 120V250" stroke="#4a5b80" stroke-width="3.5" stroke-linecap="round"/>'
      +'<polygon points="'+(x-11)+',102 '+x+',92 '+(x+11)+',102"'+si("#2b3d66",2.2)+'/><rect x="'+(x-7)+'" y="101" width="14" height="19" rx="3"'+si("#f7dc5b",2.2)+'/>';
  }
  function decor(){
    var h='',i,c,r,x,y,t;
    [[40,30],[120,70],[200,25],[330,38],[420,22],[500,76],[590,30],[260,14],[160,120],[470,130],[610,100],[30,110]].forEach(function(q){h+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="2" fill="#fff6a8" opacity=".8"/>';});
    h+='<path d="M557.9 26.1A22 22 0 1 0 576.0 57.1A18 18 0 1 1 557.9 26.1Z"'+si("#f7dc5b",2.5)+'/>';
    /* maisons de la ville, en silhouette, fenêtres allumées */
    [[0,62,98],[58,52,80],[106,70,118],[172,56,92],[224,70,104],[290,60,76],[346,70,100],[412,56,88],[464,72,120],[532,50,84],[578,62,106]].forEach(function(m,k){
      var top=238-m[2],cols=Math.floor((m[1]-12)/18),rows=Math.floor((m[2]-16)/26);
      h+='<rect x="'+m[0]+'" y="'+top+'" width="'+m[1]+'" height="'+m[2]+'" fill="'+(k%2?"#243a70":"#1b2d5c")+'" stroke="#0d1b38" stroke-width="2.5"/>';
      h+=k%2?'<polygon points="'+(m[0]-2)+','+top+' '+(m[0]+m[1]/2)+','+(top-14)+' '+(m[0]+m[1]+2)+','+top+'" fill="#16264a" stroke="#0d1b38" stroke-width="2.5" stroke-linejoin="round"/>'
            :'<polygon points="'+(m[0]-3)+','+top+' '+(m[0]+m[1]/2)+','+(top-26)+' '+(m[0]+m[1]+3)+','+top+'" fill="#16264a" stroke="#0d1b38" stroke-width="2.5" stroke-linejoin="round"/>';
      for(r=0;r<rows;r++)for(c=0;c<cols;c++)h+='<rect x="'+(m[0]+10+c*18)+'" y="'+(top+12+r*26)+'" width="9" height="13" fill="'+(((m[0]+c*7+r*3)%3)?"#f7c531":"#2f4a82")+'" stroke="#0d1b38" stroke-width="1.4"/>';
    });
    h+=lampe(16)+lampe(624);
    /* la neige au sol */
    h+='<path d="M0 238Q90 226 180 236T360 234T540 236T640 230V380H0Z" fill="#f4f8ff" stroke="'+INK+'" stroke-width="2.5"/><path d="M0 306Q160 292 320 304T640 300V380H0Z" fill="#e3edfa"/>';
    if(etat.de.lum){
      h+='<path d="M16 112Q320 196 624 112" fill="none" stroke="#fff6a8" stroke-width="1.5" opacity=".6"/>';
      for(i=0;i<17;i++){t=i/16;x=16+608*t;y=112+168*t*(1-t);h+=ampoule(x,y+5,i);}
    }
    return h;
  }
  function barrique(x,y){
    return '<g transform="translate('+x+' '+y+')" aria-hidden="true"><path d="M-11 -26Q-15 -13 -11 0H11Q15 -13 11 -26Z"'+si("#b9835a",2.2)+'/><path d="M-13 -18H13M-13 -8H13" stroke="'+INK+'" stroke-width="2.2"/><ellipse cx="0" cy="-26" rx="11" ry="3.5"'+si("#8a5a38",2)+'/></g>';
  }
  /* ----- les chalets ----- */
  function chalet(s){
    var c=etat.ch[s],C=CH[c.t],p=SL[s],rt=TOITS[c.r],i,x,h;
    h='<g class="mc-ch" data-s="'+s+'" tabindex="0" role="button" aria-label="Chalet '+(s+1)+' : '+C.n+', niveau '+c.n+'. Servir un visiteur." transform="translate('+p[0]+' '+p[1]+') scale('+p[2]+')">'
      +'<ellipse cx="0" cy="2" rx="54" ry="6" fill="#dbe6f5"/>'
      +'<rect x="-40" y="-66" width="80" height="66"'+si("#b9835a",2.5)+'/>'
      +'<rect x="-30" y="-58" width="60" height="38" fill="#fff6a8" stroke="'+INK+'" stroke-width="2"/>'
      /* vendeur au bonnet de Noël */
      +'<path d="M-9 -20Q-9 -34 0 -34Q9 -34 9 -20Z"'+si(VENDEURS[ORD.indexOf(c.t)%VENDEURS.length],2)+'/><circle cx="0" cy="-40" r="6.5"'+si("#f3c9a0",2)+'/>'
      +'<path d="M-7 -42Q-5 -53 5 -51Q8 -46 7 -42Z"'+si("#e8352b",1.6)+'/><rect x="-8" y="-43" width="16" height="4" rx="2"'+si("#f3f4e7",1.4)+'/><circle cx="5" cy="-52" r="2.6"'+si("#f3f4e7",1.3)+'/>'
      +'<circle cx="-2.4" cy="-38.5" r=".9" fill="'+INK+'"/><circle cx="2.4" cy="-38.5" r=".9" fill="'+INK+'"/>'
      /* produits sur le comptoir */
      +'<g transform="translate(-20 -30) scale(.52)">'+ICO[c.t]()+'</g><g transform="translate(20 -30) scale(.52)">'+ICO[c.t]()+'</g>'
      +'<rect x="-42" y="-22" width="84" height="22"'+si("#8a5a38",2.2)+'/><path d="M-21 -22V0M21 -22V0" stroke="#6b4328" stroke-width="1.4"/>'
      +'<circle cx="0" cy="-11" r="8"'+si("#fffdf3",2)+'/><text x="0" y="-7" text-anchor="middle" font-size="11" font-weight="700" fill="'+INK+'">'+(s+1)+'</text>';
    /* auvent rayé */
    for(i=0;i<7;i++){x=-42+i*12;h+='<path d="M'+x+' -64H'+(x+12)+'V-56Q'+(x+6)+' -49 '+x+' -56Z"'+si(i%2?"#fffdf3":rt,1.8)+'/>';}
    /* toit, couvert de neige */
    h+='<polygon points="-52,-62 0,-100 52,-62"'+si(rt,2.5)+'/>'
      +'<path d="M-47 -65L0 -97L47 -65" fill="none" stroke="'+INK+'" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M-47 -65L0 -97L47 -65" fill="none" stroke="#f4f8ff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>';
    for(i=0;i<c.n;i++)h+='<polygon points="'+etoile5((i-(c.n-1)/2)*14,-74,6,2.8)+'"'+si("#f7c531",1.5)+'/>';
    if(etat.de.lum)for(i=0;i<9;i++){x=-44+i*11;h+=ampoule(x,-97+.68*Math.abs(x)+10,i);}
    return h+'</g>';
  }
  function vide(s){
    var p=SL[s];
    return '<g transform="translate('+p[0]+' '+p[1]+') scale('+p[2]+')" aria-hidden="true" opacity=".8"><path d="M-48 -62L0 -98L48 -62V0H-48Z" fill="rgba(191,208,234,.08)" stroke="#bfd0ea" stroke-width="2.5" stroke-dasharray="6 5" stroke-linejoin="round"/><path d="M0 -50V-26M-12 -38H12" stroke="#bfd0ea" stroke-width="3.5" stroke-linecap="round"/></g>';
  }
  function scene(){
    var h=decor(),i,x,y,t,im=window.POLLEN&&POLLEN.orig,sap=sapinCopie(),d='<filter id="mc-flou" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3.2"/></filter>';
    [2,5,1,4].forEach(function(s){h+=etat.ch[s]?chalet(s):vide(s);});
    h+=barrique(230,340);
    if(sap){d+=sap.d;h+='<g aria-hidden="true" transform="translate(320 340) scale(.72) translate(-150 -352)">'+sap.h+'</g>';}
    else h+='<g aria-hidden="true" transform="translate(320 340) scale(.72) translate(-150 -352)">'+sapinSecours()+'</g>';
    [0,3].forEach(function(s){h+=etat.ch[s]?chalet(s):vide(s);});
    if(etat.de.neige)for(i=0;i<34;i++)h+='<circle class="sp-flo" cx="'+((i*89)%640+4)+'" cy="0" r="'+(1.5+(i%3)*.8).toFixed(1)+'" fill="#fff" stroke="rgba(90,140,200,.6)" stroke-width=".8" style="animation-duration:'+(6+(i%5)*1.8).toFixed(1)+'s;animation-delay:-'+((i*1.3)%9).toFixed(1)+'s;transform:translateY('+((i*83)%380)+'px)"/>';
    if(etat.de.bzzz&&im)h+='<image class="mc-bzzz" href="'+im+'" x="470" y="60" width="46" height="35"/>';
    $("mc-defs").innerHTML=d;
    $("mc-fixe").innerHTML=h;
    SV.setAttribute("aria-label","Marché de Noël : "+Object.keys(etat.ch).length+" chalet(s) autour du sapin");
  }
  function personne(G,k){
    return '<g transform="scale('+k+')"><rect x="-7" y="-10" width="5.5" height="10" rx="1.5"'+si("#2b2416",1.6)+'/><rect x="1.5" y="-10" width="5.5" height="10" rx="1.5"'+si("#2b2416",1.6)+'/>'
      +'<path d="M-10 -9Q-12 -30 0 -32Q12 -30 10 -9Z"'+si(G.c)+'/><rect x="-7" y="-33" width="14" height="5" rx="2.5"'+si(G.h,1.6)+'/>'
      +'<circle cx="0" cy="-40" r="7"'+si(G.s)+'/><path d="M-7.5 -42Q-7 -53 0 -53Q7 -53 7.5 -42Z"'+si(G.h,2)+'/><circle cx="0" cy="-54" r="2.8"'+si("#f3f4e7",1.5)+'/>'
      +'<circle cx="-2.4" cy="-39.5" r=".9" fill="'+INK+'"/><circle cx="2.4" cy="-39.5" r=".9" fill="'+INK+'"/></g>';
  }
  function visiteurs(){
    $("mc-vis").innerHTML=jeu?jeu.vis.map(function(v){
      var f=Math.max(0,v.reste/v.total),k=(v.g===3||v.g===7)?.82:1;
      return '<g transform="translate('+VX[v.pos]+' 372)">'+personne(GENS[v.g],k)
        +'<path d="M-4 -64H4L0 -58Z"'+si("#fffdf3",2)+'/><rect x="-18" y="-92" width="36" height="29" rx="9"'+si("#fffdf3",2)+'/><path d="M-3 -64.5H3" stroke="#fffdf3" stroke-width="3"/>'
        +'<g transform="translate(0 -78) scale(.62)">'+ICO[v.w]()+'</g>'
        +'<rect x="-15" y="-101" width="30" height="4" rx="2" fill="rgba(0,0,0,.3)"/><rect x="-15" y="-101" width="'+(30*f).toFixed(1)+'" height="4" rx="2" fill="'+(f>.5?"#8bd96b":f>.25?"#f7c531":"#e8523f")+'"/></g>';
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
      if(!c)h+='<div class="mc-rang"><span>'+ico(t,28)+" "+CH[t].n+'</span><button type="button" class="sd-btn" data-a="b" data-t="'+t+'"'+(run||l<0||etat.p<PRIX?" disabled":"")+'>Construire · '+PRIX+" "+pot()+'</button></div>';
      else{pr=c.n<3?20+c.n*20:0;
        h+='<div class="mc-rang mc-b"><span>'+ico(t,28)+" "+CH[t].n+" · n°"+(s+1)+" · "+"★".repeat(c.n)+'</span><button type="button" class="sd-btn" data-a="u" data-s="'+s+'"'+(run||!pr||etat.p<pr?" disabled":"")+'>'+(pr?"Améliorer · "+pr+" "+pot():"Niveau max")+'</button><button type="button" class="sd-btn" data-a="r" data-s="'+s+'"'+(run?" disabled":"")+' aria-label="Changer la couleur du toit du chalet '+(s+1)+'">Toit</button></div>';}
    });
    $("mc-chalets").innerHTML=h;h="";
    Object.keys(DECO).forEach(function(k){var d=DECO[k],on=!!etat.de[k];
      h+='<button type="button" class="sd-btn" data-a="d" data-k="'+k+'" aria-pressed="'+(on?"true":"false")+'"'+(on||run||etat.p<d.p?" disabled":"")+'>'+icoDeco(k)+" "+d.n+(on?" ✓":" · "+d.p+" "+pot())+'</button>';});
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
    jeu.vis.push({pos:libres[Math.floor(Math.random()*libres.length)],w:w,g:Math.floor(Math.random()*GENS.length),reste:t,total:t});
  }
  function servir(s,auto){
    var c=etat.ch[s],cible=null,g;
    if(!c||!jeu)return false;
    jeu.vis.forEach(function(v){if(v.w===c.t&&(!cible||v.reste<cible.reste))cible=v;});
    if(!cible){if(!auto)msg("Personne ne demande « "+CH[c.t].n+" » pour l’instant.");return false;}
    g=5+3*c.n+(etat.de.neige?1:0)+(!auto&&cible.reste>cible.total*.5?2:0);
    jeu.vis.splice(jeu.vis.indexOf(cible),1);jeu.serv++;jeu.gain+=g;etat.p+=g;sauver();
    msg((auto?"Bzzz a servi un visiteur : +":"Servi ! +")+g+(g>1?" pots":" pot"));scores();visiteurs();return true;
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
    msg("Jour "+(etat.j-1)+" terminé : "+b.serv+" visiteur"+(b.serv>1?"s":"")+" servi"+(b.serv>1?"s":"")+", "+b.manq+" reparti"+(b.manq>1?"s":"")+" déçu"+(b.manq>1?"s":"")+", +"+b.gain+(b.gain>1?" pots.":" pot.")+(etoiles()>avant?" Une étoile de plus pour ton marché !":"")+" Construis, améliore ou décore, puis rouvre.");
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
  SV.setAttribute("viewBox","0 0 640 380");SV.style.setProperty("--ink",INK);
  SV.innerHTML='<defs id="mc-defs"></defs><g id="mc-fixe"></g><g id="mc-vis" pointer-events="none" aria-hidden="true"></g>';
  refaire();entrer();
})();
