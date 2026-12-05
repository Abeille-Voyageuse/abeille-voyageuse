/* Case 5 du calendrier de l’Avent : « Le marché de Noël d’Ines », mini-jeu de gestion.
   Au centre de la place : le sapin de la case 1, copié en lecture seule depuis les dessins de sa page (état gardé dans « abeille-sapin »).
   On construit jusqu’à 6 chalets par place (places supplémentaires achetées en pots, chalets déplaçables), on les améliore, on décore la place, puis on « ouvre le marché » 40 s :
   les visiteurs arrivent à pied, demandent un produit, on touche le chalet qui le vend (ou la touche 1 à 6) avant qu’ils s’impatientent.
   Nouveautés : visiteurs particuliers (famille, généreux, patient), petits événements (coup de foule, pluie de flocons),
   nouveaux produits à débloquer avec les étoiles du marché, mode « détente » sans chrono, son discret facultatif,
   lumières qui s’allument à l’ouverture, neige qui s’accumule sur les toits, Bzzz qui se pose, clins d’œil cachés (étoile du sapin, lune).
   Décos : guirlandes, neige, Bzzz en renfort, boîte aux lettres du Père Noël (pots chaque jour), brasero (patience aux chalets niveau 1), drapeaux irlandais et basque, boîte à musique (air de cloches à chaque étoile), feux d’artifice (jours de record).
   Progression gardée sur l’appareil (clé « abeille-marche »). L’ouverture de la case (date, clic) est gérée par js/jeux/miel-fleche.js. */
(function(){
  var sec=document.getElementById("marche");if(!sec)return;
  var $=function(i){return document.getElementById(i);},CLE="abeille-marche",SV=$("mc-svg"),NS="http://www.w3.org/2000/svg";
  var reduit=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  /* ----- barre de jeu (sous la scène), sélecteur de places (au-dessus) et menu à onglets (même principe que le sapin de la case 1) ----- */
  var ONGLET=function(){},BOITE_POTS=10;
  (function(){
    var pan=sec.querySelector(".mc-panneau"),hud=$("mc-hud");if(!pan||!hud)return;
    hud.innerHTML='<div class="jeu-score" role="group" aria-label="Ton marché"><span>Pots <b id="mc-pots">80</b></span><span>Jour <b id="mc-jour">1</b></span><span>Étoiles <b id="mc-etoiles">☆☆☆☆☆</b></span></div>'
      +'<div class="mc-prog"><span id="mc-prog-t"></span><div class="mc-barre" id="mc-barre" role="progressbar" aria-labelledby="mc-prog-t" aria-valuemin="0" aria-valuemax="25" aria-valuenow="0"><i id="mc-barre-i"></i></div></div>'
      +'<div class="mc-haut"><button type="button" class="sn-btn" id="mc-go">Ouvrir le marché</button><div class="jeu-score" role="group" aria-label="Journée en cours"><span>Temps <b id="mc-temps">–</b></span><span>Servis <b id="mc-servis">–</b></span><span>Record <b id="mc-rec">0</b></span></div></div>'
      +'<p class="sp-phrase" id="mc-msg" aria-live="polite"></p>';
    pan.innerHTML='<div class="mc-panneau-in">'
      +'<div class="jeu-score mc-pan-haut" role="group" aria-label="Tes pots"><span>Pots <b class="mc-pc">80</b></span></div>'
      +'<div class="sp-onglets" role="tablist" aria-label="Menu du marché">'
      +'<button type="button" role="tab" class="sp-onglet" id="mc-t-chalets" aria-controls="mc-v-chalets" aria-selected="true">Chalets</button>'
      +'<button type="button" role="tab" class="sp-onglet" id="mc-t-places" aria-controls="mc-v-places" aria-selected="false" tabindex="-1">Places</button>'
      +'<button type="button" role="tab" class="sp-onglet" id="mc-t-deco" aria-controls="mc-v-deco" aria-selected="false" tabindex="-1">Décos</button>'
      +'<button type="button" role="tab" class="sp-onglet" id="mc-t-options" aria-controls="mc-v-options" aria-selected="false" tabindex="-1">Options</button></div>'
      +'<div class="sp-vues">'
      +'<div class="sp-vue" role="tabpanel" id="mc-v-chalets" aria-labelledby="mc-t-chalets"><div id="mc-chalets"></div></div>'
      +'<div class="sp-vue" role="tabpanel" id="mc-v-places" aria-labelledby="mc-t-places" hidden><div id="mc-places"></div></div>'
      +'<div class="sp-vue" role="tabpanel" id="mc-v-deco" aria-labelledby="mc-t-deco" hidden><div class="sp-ligne" id="mc-deco"></div>'
      +'<p class="sn-aide"><b>Guirlandes</b> : visiteurs 30 % plus patients. <b>Brasero</b> : 40 % de patience en plus, mais seulement pour les visiteurs qui ne demandent que des produits de chalets de niveau 1 (cumulable avec les guirlandes). <b>Boîte aux lettres du Père Noël</b> : '+BOITE_POTS+' pots au début de chaque journée. <b>Drapeaux irlandais et basque</b> : juste pour le plaisir des yeux. <b>Boîte à musique</b> : un petit air de cloches à chaque étoile gagnée (elle suit l’option Son). <b>Feux d’artifice</b> : à la fermeture d’une journée record (pas en mode « mouvement réduit »).</p></div>'
      +'<div class="sp-vue" role="tabpanel" id="mc-v-options" aria-labelledby="mc-t-options" hidden>'
      +'<div class="sp-ligne mc-opts"><button type="button" class="sd-btn" id="mc-detente" aria-pressed="false">Mode détente</button><button type="button" class="sd-btn" id="mc-son" aria-pressed="false">Son</button></div>'
      +'<p class="sn-aide">Ouvre le marché pendant 40 secondes : les visiteurs arrivent à pied et demandent un produit. Touche le bon chalet (ou la touche 1 à 6 de ton clavier : les numéros de la place affichée) avant qu’ils ne s’impatientent. Plus ton chalet est amélioré, plus il rapporte. Ton sapin de la case 1 trône au milieu de la première place.</p>'
      +'<p class="sn-aide"><b>Places</b> : chaque place a ses 6 emplacements. Tu peux en débloquer de nouvelles avec des pots (onglet Places). Une journée se joue sur la place affichée : les visiteurs n’y demandent que les produits de ses chalets, et tu changes de place entre deux journées.</p>'
      +'<p class="sn-aide"><b>Déplacer un chalet</b> : bouton « Déplacer » sur le chalet, puis touche un emplacement dans la scène. Libre, le chalet s’y installe ; occupé, les deux chalets s’échangent. Tu peux changer de place avant de toucher l’emplacement. C’est gratuit.</p>'
      +'<p class="sn-aide"><b>Visiteurs particuliers</b> : la famille commande deux produits et laisse un bonus, le généreux (haut-de-forme) laisse un pourboire, le grand-père à la barbe blanche est très patient.</p>'
      +'<p class="sn-aide"><b>Étoiles</b> : chaque tranche de 25 visiteurs servis donne une étoile et débloque de nouveaux produits (vin chaud, nougat, bougies, boules de verre, chalet Bzzz, MielMory, carte à gratter). Chaque place a ses 6 emplacements : tu peux démolir un chalet pour en construire un autre.</p>'
      +'<p class="sn-aide"><b>Mode détente</b> : pas de chrono, personne ne s’impatiente, tu fermes le marché quand tu veux. Les pots et les étoiles comptent quand même.</p>'
      +'<p class="sn-aide"><b>Petits secrets</b> : touche le sommet du sapin, la lune, ou Bzzz quand il se pose sur un toit.</p>'
      +'<div class="sp-bas"><button type="button" class="sd-btn" id="mc-recom">Recommencer</button></div></div>'
      +'</div></div>';
    var TAB=["chalets","places","deco","options"];
    function onglet(n,focus){
      TAB.forEach(function(k){
        var t=$("mc-t-"+k),v=$("mc-v-"+k),on=k===n;
        t.setAttribute("aria-selected",on?"true":"false");t.setAttribute("tabindex",on?"0":"-1");v.hidden=!on;
      });
      if(focus)$("mc-t-"+n).focus();
    }
    ONGLET=onglet;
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
  /* n : nom · e : étoiles nécessaires · b : bonus de pots par vente · prix : coût de construction */
  var CH={
    miel:{n:"Miel & Cire",e:0,b:0,prix:30},choco:{n:"Chocolat chaud",e:0,b:0,prix:30},basque:{n:"Gâteau basque",e:0,b:0,prix:30},
    marron:{n:"Marrons grillés",e:0,b:0,prix:30},trefle:{n:"Trèfle d’Irlande",e:0,b:0,prix:30},peluche:{n:"Peluches",e:0,b:0,prix:30},
    vin:{n:"Vin chaud",e:1,b:1,prix:40},nougat:{n:"Nougat",e:2,b:1,prix:40},bougies:{n:"Bougies",e:2,b:1,prix:40},
    boules:{n:"Boules de verre",e:3,b:2,prix:50},bzzz:{n:"Chalet Bzzz",e:3,b:2,prix:50},
    memory:{n:"MielMory",e:4,b:2,prix:50},gratter:{n:"Carte à gratter",e:5,b:1,prix:60}
  },ORD=Object.keys(CH);
  var TOITS=["#e8523f","#1f4d3a","#d16fd6","#3f63a8"];
  /* emplacements des 6 chalets : [x, y du sol, échelle] ; devant à l’extérieur, au fond près du sapin */
  var SL=[[66,350,1],[186,308,.84],[66,240,.66],[574,350,1],[454,308,.84],[574,240,.66]],VX=[150,235,320,405,490],DUREE=40000,VIT=150,JOURS_NEIGE=10,NSL=6;
  /* places du marché : n : nom · p : prix en pots (0 = acquise) · ciel : dégradé du fond · m : couleurs des maisons. Chaque place a NSL emplacements (les 6 ci-dessus). Prix modifiables ici. */
  var PL=[
    {n:"Place du sapin",p:0,ciel:["#0d1b38","#223763"],m:["#243a70","#1b2d5c"]},
    {n:"Allée du bonhomme de neige",p:200,ciel:["#1c1240","#3d2d68"],m:["#3a2c72","#2b2060"]},
    {n:"Patinoire",p:350,ciel:["#0a2c3c","#1f5d70"],m:["#1f5a78","#174a64"]},
    {n:"Fontaine de miel",p:500,ciel:["#2b1708","#6e4220"],m:["#7a4a2a","#5e3820"]}
  ];
  var DECO={lum:{n:"Guirlandes lumineuses",p:25},neige:{n:"Neige qui tombe (+1 pot par vente)",p:15},bzzz:{n:"Bzzz en renfort",p:35},
    boite:{n:"Boîte aux lettres du Père Noël (+10 pots par jour)",p:60},brasero:{n:"Brasero (visiteurs plus patients aux chalets niveau 1)",p:40},drapeaux:{n:"Drapeaux irlandais et basque",p:20},
    musique:{n:"Boîte à musique (air de cloches à chaque étoile)",p:25},feux:{n:"Feux d’artifice (jours de record)",p:45}};
  /* réglages des nouvelles décos : pots donnés par la boîte aux lettres à chaque journée, multiplicateur de patience du brasero (guirlandes : ×1,3) */
  var BRASERO_PAT=1.4;
  var LEDC=["#f4a6b8","#f7dc5b","#00dcf9","#d16fd6","#8bd96b"];
  var VENDEURS=["#d16fd6","#3f63a8","#e8523f","#2e6b4c","#f7c531","#f4a6b8"];
  /* visiteurs : manteau, bonnet/écharpe, peau */
  var GENS=[{c:"#3f63a8",h:"#e8523f",s:"#f3c9a0"},{c:"#d16fd6",h:"#f7c531",s:"#d9a273"},{c:"#e8523f",h:"#1f4d3a",s:"#f7d6b5"},{c:"#1f4d3a",h:"#f4a6b8",s:"#a8714a"},{c:"#f4a6b8",h:"#3f63a8",s:"#f3c9a0"},{c:"#f7c531",h:"#d16fd6",s:"#d9a273"},{c:"#8a5a38",h:"#e8352b",s:"#f7d6b5"},{c:"#2e6b4c",h:"#f7dc5b",s:"#a8714a"}];
  var GRANDPERE={c:"#6b5a8e",h:"#cfd8e3",s:"#f3c9a0"};
  var BOUCHE={n:"M-1.8 -35.2H1.8",ok:"M-2.8 -36.4Q0 -33.6 2.8 -36.4",bad:"M-2.8 -34.2Q0 -37 2.8 -34.2"};
  /* ----- dessins SVG, dans le style du sapin de la case 1 (aplats, contour encre) ----- */
  function si(c,w){return ' fill="'+c+'" stroke="'+INK+'" stroke-width="'+(w||2.2)+'" stroke-linejoin="round"';}
  var FLOCON="M0 -15V15M-13 -7.5L13 7.5M-13 7.5L13 -7.5";
  function etoile5(cx,cy,R,r){var p=[],i,a,q;for(i=0;i<10;i++){a=-Math.PI/2+i*Math.PI/5;q=i%2?r:R;p.push((cx+q*Math.cos(a)).toFixed(1)+","+(cy+q*Math.sin(a)).toFixed(1));}return p.join(" ");}
  /* petite abeille dessinée à la main (visage à gauche), utilisée quand l’image de Bzzz n’est pas disponible */
  function abeilleVec(){
    return '<g class="mc-aile"><ellipse cx="-2" cy="-9" rx="5.5" ry="9" transform="rotate(-22 -2 -9)" fill="#e8f6ff" fill-opacity=".9" stroke="'+INK+'" stroke-width="1.4"/><ellipse cx="5" cy="-9" rx="5.5" ry="9" transform="rotate(22 5 -9)" fill="#e8f6ff" fill-opacity=".9" stroke="'+INK+'" stroke-width="1.4"/></g>'
      +'<path d="M11 1L19 3L11 5Z"'+si("#2b2416",1.4)+'/><ellipse cx="2" cy="2" rx="12" ry="8.5"'+si("#f7c531",2)+'/>'
      +'<path d="M-2 -5.8V9.8M5 -5.6V9.6" stroke="'+INK+'" stroke-width="3.2"/><circle cx="-11" cy="1" r="6"'+si("#f7c531",2)+'/>'
      +'<circle cx="-13.2" cy="-.4" r="1.1" fill="'+INK+'"/><path d="M-14.4 3.2Q-12.6 5 -10.6 3.2" stroke="'+INK+'" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M-12 -4.5Q-15 -10 -18 -9M-9 -5Q-9 -11 -12 -13" stroke="'+INK+'" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
  }
  function abeilleMarkup(){var im=window.POLLEN&&POLLEN.orig;return im?'<image href="'+im+'" x="-20" y="-15" width="40" height="30.4"/>':abeilleVec();}
  var ICO={
    miel:function(){return '<path d="M-13 -7Q-16 7 -12 13Q0 17 12 13Q16 7 13 -7Z"'+si("#f7c531")+'/><rect x="-14" y="-16" width="28" height="9" rx="3"'+si("#d16fd6")+'/><ellipse cx="0" cy="4" rx="7" ry="5" fill="#fff6a8" stroke="'+INK+'" stroke-width="1.2"/>';},
    choco:function(){return '<path d="M10 -4H14Q19 -4 19 2Q19 8 10 8" fill="none" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round"/><path d="M-12 -8H10V8Q10 14 4 14H-6Q-12 14 -12 8Z"'+si("#f3f4e7")+'/><rect x="-10" y="-8" width="18" height="5" fill="#8a5a38"/><path d="M-6 -12Q-9 -15 -6 -18M2 -12Q-1 -15 2 -18" stroke="'+INK+'" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".55"/>';},
    basque:function(){return '<ellipse cx="0" cy="4" rx="15" ry="9"'+si("#b8860b")+'/><ellipse cx="0" cy="0" rx="15" ry="9"'+si("#e6bf4f")+'/><path d="M-8 -5L8 5M-3 -7L11 1M-11 -1L3 7M8 -5L-8 5M3 -7L-11 1M11 -1L-3 7" stroke="#b8860b" stroke-width="1.4" fill="none"/>';},
    marron:function(){return '<path d="M0 -13C-11 -11-14 5-8 11Q0 15 8 11C14 5 11 -11 0 -13Z"'+si("#8a5a38")+'/><path d="M-5 -2C-6 4-4 9 0 10" stroke="#b9835a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M-3.5 -11.5Q0 -16 3.5 -11.5Q0 -9.5 -3.5 -11.5Z"'+si("#e6bf4f",1.6)+'/>';},
    trefle:function(){var l="",r;for(r=0;r<360;r+=90)l+='<path d="M0 0C-10 -6-8 -16 0 -11C8 -16 10 -6 0 0Z" transform="rotate('+r+')"'+si("#8bd96b",1.8)+'/>';return '<path d="M0 0Q3 9 9 14" stroke="'+INK+'" stroke-width="2.2" fill="none" stroke-linecap="round"/>'+l;},
    peluche:function(){return '<circle cx="-10" cy="-10" r="5.5"'+si("#b9835a",2)+'/><circle cx="10" cy="-10" r="5.5"'+si("#b9835a",2)+'/><circle cx="0" cy="-2" r="12"'+si("#b9835a")+'/><ellipse cx="0" cy="3" rx="6" ry="4.6" fill="#f3d3b0" stroke="'+INK+'" stroke-width="1.4"/><ellipse cx="0" cy="1" rx="2" ry="1.4" fill="'+INK+'"/><circle cx="-4.6" cy="-4.6" r="1.4" fill="'+INK+'"/><circle cx="4.6" cy="-4.6" r="1.4" fill="'+INK+'"/><path d="M0 12L-8 18L-8 8ZM0 12L8 18L8 8Z"'+si("#d16fd6",1.8)+'/>';},
    /* nouveaux produits, à débloquer avec les étoiles */
    vin:function(){return '<path d="M-5 -13Q-8 -17 -5 -20M2 -13Q-1 -17 2 -20" stroke="'+INK+'" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".5"/><path d="M10 -4H14Q19 -4 19 2Q19 8 10 8" fill="none" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round"/><path d="M-12 -8H10V8Q10 14 4 14H-6Q-12 14 -12 8Z"'+si("#f3f4e7")+'/><path d="M-10.4 -5.5H8.4V8Q8.4 12 4 12H-6Q-10.4 12 -10.4 8Z" fill="#9b1c3a"/><circle cx="8" cy="-9" r="5.4"'+si("#f3a33a",1.8)+'/><path d="M8 -14.4V-3.6M2.6 -9H13.4" stroke="#fff0c2" stroke-width="1"/><path d="M-3 -17L-9 -4" stroke="#8a5a38" stroke-width="2.6" stroke-linecap="round"/>';},
    nougat:function(){return '<rect x="-14" y="-1" width="28" height="13" rx="2.5"'+si("#fff3d6")+'/><rect x="-10" y="-12" width="24" height="11" rx="2.5"'+si("#fffaf0")+'/><circle cx="-7" cy="5" r="2" fill="#8bd96b" stroke="'+INK+'" stroke-width=".9"/><circle cx="3" cy="7" r="2" fill="#e8352b" stroke="'+INK+'" stroke-width=".9"/><circle cx="9" cy="3.5" r="2" fill="#8bd96b" stroke="'+INK+'" stroke-width=".9"/><circle cx="-3" cy="-6.5" r="2" fill="#e8352b" stroke="'+INK+'" stroke-width=".9"/><circle cx="6" cy="-6" r="2" fill="#8bd96b" stroke="'+INK+'" stroke-width=".9"/>';},
    bougies:function(){return '<ellipse cx="0" cy="14" rx="16" ry="3.5"'+si("#cfcabb",1.8)+'/><rect x="-6" y="-4" width="12" height="18" rx="2"'+si("#e8523f")+'/><rect x="-15" y="5" width="8" height="9" rx="1.5"'+si("#f3f4e7",1.8)+'/><rect x="8" y="2" width="8" height="12" rx="1.5"'+si("#f4a6b8",1.8)+'/><path d="M0 -4V-8M-11 5V2M12 2V-1" stroke="'+INK+'" stroke-width="1.4" stroke-linecap="round"/><path d="M0 -19Q6 -12 0 -8Q-6 -12 0 -19Z"'+si("#f7c531",1.6)+'/><path d="M0 -15Q2.5 -12 0 -10Q-2.5 -12 0 -15Z" fill="#fff6a8"/><path d="M-11 -5Q-8 -1 -11 2Q-14 -1 -11 -5Z"'+si("#f7c531",1.2)+'/><path d="M12 -8Q15 -4 12 -1Q9 -4 12 -8Z"'+si("#f7c531",1.2)+'/>';},
    boules:function(){return '<path d="M0 -10Q0 -17 5 -16" stroke="'+INK+'" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="0" cy="3" r="12"'+si("#d16fd6")+'/><path d="M-11.3 .5Q0 8 11.3 .5" stroke="#f7dc5b" stroke-width="3.2" fill="none"/><path d="M-11.8 4Q0 11 11.8 4" stroke="#f7dc5b" stroke-width="1.4" fill="none"/><rect x="-4" y="-11" width="8" height="5" rx="1.2"'+si("#cfcabb",1.6)+'/><path d="M-7 -3Q-8 -8 -3 -9" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".75"/><polygon points="'+etoile5(7,8,3.2,1.4)+'" fill="#fff6a8"/>';},
    bzzz:function(){return '<g transform="scale(.82) translate(-1 2)">'+abeilleVec()+'</g>';},
    memory:function(){return '<g transform="rotate(-9 -6 0)"><rect x="-17" y="-12" width="16" height="22" rx="2.5"'+si("#f7c531",2)+'/><polygon points="-9,-5 -5,-2.6 -5,2.2 -9,4.6 -13,2.2 -13,-2.6" fill="#fff6a8" stroke="'+INK+'" stroke-width="1.2"/></g><g transform="rotate(8 7 0)"><rect x="-1" y="-10" width="17" height="22" rx="2.5"'+si("#fffdf3",2)+'/><rect x="3.5" y="-4" width="8" height="9" rx="2"'+si("#f7c531",1.4)+'/><rect x="3" y="-7" width="9" height="4" rx="1.5"'+si("#d16fd6",1.4)+'/></g>';},
    gratter:function(){return '<rect x="-16" y="-11" width="32" height="22" rx="3.5"'+si("#d16fd6")+'/><rect x="-11" y="-5" width="22" height="11" rx="2"'+si("#cfcabb",1.6)+'/><path d="M-9 4L-3 -3M-4 5L2 -2M1 5L7 -2" stroke="#8d8978" stroke-width="1.3" stroke-linecap="round"/><path d="M-4 -3L10 -3L10 5L-4 5Z" fill="#fff6a8"/><polygon points="'+etoile5(3,1,4.6,2)+'"'+si("#f7c531",1.3)+'/><circle cx="-12" cy="-8" r="1.3" fill="#fff6a8"/><circle cx="12" cy="-8" r="1.3" fill="#fff6a8"/>';}
  };
  function ico(t,px,cl){return '<svg class="mc-ico'+(cl?" "+cl:"")+'" viewBox="-20 -20 40 40" width="'+px+'" height="'+px+'" aria-hidden="true" focusable="false">'+ICO[t]()+'</svg>';}
  function pot(){return ico("miel",20,"mc-pot");}
  function icoDeco(k){
    var im=window.POLLEN&&POLLEN.orig,c;
    if(k==="lum")c='<path d="M-3 -16H3" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="0" cy="-3" rx="9" ry="11"'+si("#f7dc5b")+'/><rect x="-5" y="7" width="10" height="7" rx="1.5"'+si("#cfcabb",2)+'/>';
    else if(k==="neige")c='<g fill="none" stroke-linecap="round"><path d="'+FLOCON+'" stroke="'+INK+'" stroke-width="6"/><path d="'+FLOCON+'" stroke="#bfe6ff" stroke-width="3"/></g>';
    else if(k==="boite")c='<rect x="-2.5" y="2" width="5" height="14"'+si("#8a5a38",1.8)+'/><path d="M-12 -2Q-12 -15 0 -15Q12 -15 12 -2V7H-12Z"'+si("#e8352b",2)+'/><rect x="-12" y="3" width="24" height="3.6"'+si("#fffdf3",1.4)+'/><rect x="-7" y="-4" width="14" height="3" rx="1.2" fill="'+INK+'"/><polygon points="'+etoile5(0,-9,3.4,1.5)+'"'+si("#f7c531",1)+'/>';
    else if(k==="brasero")c='<path d="M-9 6L-12 16M9 6L12 16" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round"/><path d="M-13 2Q-12 13 0 14Q12 13 13 2Z"'+si("#4a4a52",2)+'/><path d="M-5 1Q-9 -9 -2 -15Q-2 -8 1 -7Q0 -12 5 -18Q10 -9 6 1Z"'+si("#f3a33a",1.8)+'/><path d="M-1.5 1Q-3 -4 0 -8Q3 -4 1.5 1Z" fill="#f7dc5b"/>';
    else if(k==="drapeaux")c='<path d="M-13 -16V17" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round"/><rect x="-12" y="-14" width="7" height="12" fill="#169b62"/><rect x="-5" y="-14" width="6" height="12" fill="#fffdf3"/><rect x="1" y="-14" width="7" height="12" fill="#ff883e"/><rect x="-12" y="-14" width="20" height="12" fill="none" stroke="'+INK+'" stroke-width="1.6"/><rect x="-12" y="2" width="20" height="12" fill="#d52b1e"/><path d="M-12 2L8 14M8 2L-12 14" stroke="#009b48" stroke-width="2"/><path d="M-2 2V14M-12 8H8" stroke="#fffdf3" stroke-width="2"/><rect x="-12" y="2" width="20" height="12" fill="none" stroke="'+INK+'" stroke-width="1.6"/>';
    else if(k==="musique")c='<rect x="-14" y="2" width="28" height="13" rx="2"'+si("#b9835a",2)+'/><path d="M-14 2L-10 -3H10L14 2Z"'+si("#d9a273",2)+'/><circle cx="8" cy="8.5" r="2.4"'+si("#f7c531",1.2)+'/><path d="M2 -5V-15L9 -17" stroke="'+INK+'" stroke-width="2.2" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-5" rx="3.4" ry="2.5"'+si("#f7dc5b",1.4)+'/>';
    else if(k==="feux")c='<g fill="none" stroke-linecap="round"><path d="M0 -15V-5M0 5V15M-15 0H-5M5 0H15M-10.5 -10.5L-4 -4M10.5 10.5L4 4M10.5 -10.5L4 -4M-10.5 10.5L-4 4" stroke="'+INK+'" stroke-width="6"/><path d="M0 -15V-5M0 5V15M-15 0H-5M5 0H15M-10.5 -10.5L-4 -4M10.5 10.5L4 4M10.5 -10.5L4 -4M-10.5 10.5L-4 4" stroke="#f7dc5b" stroke-width="3"/></g>';
    else c=im?'<image href="'+im+'" x="-20" y="-15.2" width="40" height="30.4"/>':'<g transform="scale(.9)">'+abeilleVec()+'</g>';
    return '<svg class="mc-ico" viewBox="-20 -20 40 40" width="22" height="22" aria-hidden="true" focusable="false">'+c+'</svg>';
  }
  /* ----- état ----- */
  var etat={p:80,j:1,ch:{},de:{},sv:0,dt:false,so:false,rec:0,cj:0,bl:0,pl:1,cp:0},dep=null,jeu=null,foule=[],raf=0,dernier=0,confirme=0,cadeau=null,traineau=null,pluieG=null;
  try{
    var b=JSON.parse(localStorage.getItem(CLE)||"null");
    if(b&&typeof b==="object"){
      if(isFinite(b.p))etat.p=Math.max(0,b.p|0);if(b.j>=1)etat.j=b.j|0;if(b.sv>=0)etat.sv=b.sv|0;
      if(b.rec>=0)etat.rec=b.rec|0;if(b.cj>=0)etat.cj=b.cj|0;if(b.bl>=0)etat.bl=b.bl|0;
      if(b.pl>=1)etat.pl=Math.min(PL.length,b.pl|0);if(b.cp>=0)etat.cp=Math.min(etat.pl-1,b.cp|0);
      etat.dt=b.dt===true;etat.so=b.so===true;
      if(b.ch&&typeof b.ch==="object")Object.keys(b.ch).forEach(function(k){var c=b.ch[k];if(k>=0&&k<etat.pl*NSL&&c&&CH[c.t])etat.ch[k]={t:c.t,r:(c.r|0)%4,n:Math.min(3,Math.max(1,(c.n|0)||1))};});
      if(b.de)Object.keys(DECO).forEach(function(k){if(b.de[k]===true)etat.de[k]=true;});
    }
  }catch(e){}
  function sauver(){try{localStorage.setItem(CLE,JSON.stringify(etat));}catch(e){}}
  function msg(t){$("mc-msg").textContent=t;}
  function actif(){return location.hash==="#marche";}
  function etoiles(){return Math.min(5,Math.floor(etat.sv/25));}
  function debloque(t){return etoiles()>=CH[t].e;}
  /* emplacements : numéro global s = place × 6 + numéro local (0 à 5) ; une sauvegarde d’avant les places reste valable (tout est sur la place 1) */
  function loc(s){return s%NSL;}
  function plc(s){return Math.floor(s/NSL);}
  function slotDe(t,p){var s,b=(p===undefined?etat.cp:p)*NSL;for(s=b;s<b+NSL;s++)if(etat.ch[s]&&etat.ch[s].t===t)return s;return -1;}
  function libre(p){var s,b=(p===undefined?etat.cp:p)*NSL;for(s=b;s<b+NSL;s++)if(!etat.ch[s])return s;return -1;}
  function nbCh(p){var n=0,s;for(s=p*NSL;s<(p+1)*NSL;s++)if(etat.ch[s])n++;return n;}
  function dupli(t,p,ex){var s;for(s=p*NSL;s<(p+1)*NSL;s++)if(ex.indexOf(s)<0&&etat.ch[s]&&etat.ch[s].t===t)return true;return false;}
  function epaisseur(){return Math.min(1,(etat.j-1)/JOURS_NEIGE);}
  function s1(n){return n>1?"s":"";}
  /* ----- son discret, facultatif (synthétisé, rien à télécharger) ----- */
  var AC=null,MG=null,amb=null;
  function ac(){
    if(!etat.so)return null;
    if(!AC){
      var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
      try{AC=new C();MG=AC.createGain();MG.gain.value=.55;MG.connect(AC.destination);}catch(e){AC=null;return null;}
    }
    if(AC.state==="suspended"&&AC.resume)AC.resume().catch(function(){});
    return AC;
  }
  function cloche(f,t0,vol,dur){
    var a=ac(),t;if(!a)return;t=a.currentTime+(t0||0);dur=dur||1.1;vol=vol||.05;
    [[1,1],[2.4,.35],[3.9,.15]].forEach(function(p){
      var o=a.createOscillator(),g=a.createGain(),d=dur/(1+(p[0]-1)*.35);
      o.type="sine";o.frequency.value=f*p[0];
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol*p[1],t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
      o.connect(g);g.connect(MG);o.start(t);o.stop(t+d+.05);
    });
  }
  function sonBzzz(){
    var a=ac(),t,o,g,f,l,lg;if(!a)return;t=a.currentTime;
    o=a.createOscillator();g=a.createGain();f=a.createBiquadFilter();l=a.createOscillator();lg=a.createGain();
    o.type="sawtooth";o.frequency.setValueAtTime(190,t);o.frequency.linearRampToValueAtTime(235,t+.18);o.frequency.linearRampToValueAtTime(170,t+.36);
    f.type="lowpass";f.frequency.value=900;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045,t+.04);g.gain.setValueAtTime(.045,t+.28);g.gain.linearRampToValueAtTime(0,t+.4);
    l.frequency.value=34;lg.gain.value=.025;l.connect(lg);lg.connect(g.gain);
    o.connect(f);f.connect(g);g.connect(MG);o.start(t);l.start(t);o.stop(t+.45);l.stop(t+.45);
  }
  function sonVente(){cloche(880,0,.045,.9);}
  function sonPourboire(){cloche(1320,0,.04,.5);cloche(1760,.09,.04,.7);}
  function sonOuvre(){cloche(523,0,.05,1.4);cloche(659,.22,.05,1.4);cloche(784,.44,.05,1.8);}
  function sonFerme(){cloche(523,0,.04,1.4);cloche(392,.3,.04,1.8);}
  function sonEtoile(){
    if(etat.de.musique){
      /* boîte à musique : un petit air de cloches (il ne joue que si l’option Son est active) */
      [[784,0,.9],[988,.2,.9],[1175,.4,.9],[988,.62,.9],[1318,.84,.9],[1175,1.06,.9],[1568,1.3,2.2]].forEach(function(n){cloche(n[0],n[1],.045,n[2]);});
      if(etat.so)flotte("♪",230,296,"#f7dc5b");
    }else{cloche(784,0,.05,1);cloche(988,.14,.05,1);cloche(1318,.28,.05,1.6);}
  }
  function sonPop(){
    var a=ac(),t,bf,d,i,s,f,g;if(!a)return;
    t=a.currentTime;bf=a.createBuffer(1,Math.floor(a.sampleRate*.3),a.sampleRate);d=bf.getChannelData(0);
    for(i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);
    s=a.createBufferSource();f=a.createBiquadFilter();g=a.createGain();s.buffer=bf;f.type="bandpass";f.frequency.value=1400;f.Q.value=.8;
    g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+.3);s.connect(f);f.connect(g);g.connect(MG);s.start(t);
  }
  function sonRate(){var a=ac(),t,o,g;if(!a)return;t=a.currentTime;o=a.createOscillator();g=a.createGain();o.type="triangle";o.frequency.setValueAtTime(330,t);o.frequency.exponentialRampToValueAtTime(250,t+.22);g.gain.setValueAtTime(.025,t);g.gain.exponentialRampToValueAtTime(.0001,t+.25);o.connect(g);g.connect(MG);o.start(t);o.stop(t+.28);}
  /* ambiance : un murmure de foule très bas, qui monte à l’ouverture et s’éteint à la fermeture */
  function ambiance(on){
    var bf,d,i,s,f,g,l,lg,a;
    if(!on){
      if(amb){a=amb;amb=null;try{a.g.gain.setTargetAtTime(0,AC.currentTime,.4);setTimeout(function(){try{a.s.stop();a.l.stop();}catch(e){}},1800);}catch(e){}}
      return;
    }
    if(amb||!ac())return;
    bf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);d=bf.getChannelData(0);for(i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    s=AC.createBufferSource();f=AC.createBiquadFilter();g=AC.createGain();l=AC.createOscillator();lg=AC.createGain();
    s.buffer=bf;s.loop=true;f.type="bandpass";f.frequency.value=480;f.Q.value=.7;
    g.gain.value=0;g.gain.setTargetAtTime(.02,AC.currentTime,.8);
    l.frequency.value=.23;lg.gain.value=.007;l.connect(lg);lg.connect(g.gain);
    s.connect(f);f.connect(g);g.connect(MG);s.start();l.start();amb={s:s,g:g,l:l};
  }
  /* ----- le sapin de la case 1 : on copie, en lecture seule, les dessins déjà construits par sa page (celui enregistré sur l’appareil) ----- */
  function lireSapin(){
    var r={t:3,g:false},s;
    try{s=JSON.parse(localStorage.getItem("abeille-sapin")||"null");if(s&&typeof s==="object"){if(s.t>=2&&s.t<=6)r.t=s.t|0;r.g=s.g===true;}}catch(e){}
    return r;
  }
  function chemin(i,moitie){
    var base=290-i*34,apex=base-74,w=214-i*30,r=150+w/2,k=4,seg=w/k,n=moitie?k/2:k,x0,x1,j,d="M150 "+apex+"L"+r+" "+(base-6);
    for(j=0;j<n;j++){x0=r-j*seg;x1=r-(j+1)*seg;d+="Q"+((x0+x1)/2)+" "+(base+12)+" "+x1+" "+(base-6);}
    return d+"Z";
  }
  /* guirlande LED de secours : pour les sapins qui n’en ont pas encore, afin que le marché ait ses lumières (mêmes formules que la case 1) */
  function guirlandeSecours(t){
    var h="",i,j,idx=0,base,y0,w,hw,sag,x0,x2,cy,n,tt,u,x,y;
    for(i=0;i<t;i++){
      base=290-i*34;y0=base-22;w=214-i*30;hw=(w/2)*((y0-(base-74))/68)*.92;sag=9+hw*.08;x0=150-hw;x2=150+hw;cy=y0+2*sag;
      h+='<path d="M'+x0.toFixed(1)+' '+y0+'Q150 '+cy.toFixed(1)+' '+x2.toFixed(1)+' '+y0+'" fill="none" stroke="'+INK+'" stroke-width="1.6" stroke-linecap="round"/>';
      n=Math.max(3,Math.round(hw*2/20));
      for(j=0;j<n;j++){
        tt=(j+.5)/n;u=1-tt;x=u*u*x0+2*u*tt*150+tt*tt*x2;y=u*u*y0+2*u*tt*cy+tt*tt*y0;
        h+='<g class="sp-led" style="--c:'+LEDC[idx%5]+'"><circle class="sp-halo" cx="'+x.toFixed(1)+'" cy="'+(y+4).toFixed(1)+'" r="9" filter="url(#mc-flou)" style="animation-delay:'+((idx%4)*.45).toFixed(2)+'s"/><rect x="'+(x-1.4).toFixed(1)+'" y="'+(y-1).toFixed(1)+'" width="2.8" height="3.4" fill="'+INK+'"/><ellipse class="sp-amp" cx="'+x.toFixed(1)+'" cy="'+(y+4.2).toFixed(1)+'" rx="3.3" ry="4.4" stroke="'+INK+'" stroke-width="1.3"/></g>';
        idx++;
      }
    }
    return h;
  }
  /* zone sensible du sommet du sapin (clin d’œil caché) : un grand rond invisible autour de l’étoile */
  function zoneEtoile(t){return '<g class="mc-star" tabindex="0" role="button" aria-label="Le sommet du sapin"><circle cx="150" cy="'+(290-(t-1)*34-74+2)+'" r="26" fill="transparent"/></g>';}
  function sapinSecours(S){
    var h='<rect x="138" y="292" width="24" height="24"'+si("#8a5a38",2.5)+'/>',i;
    for(i=0;i<3;i++)h+='<path d="'+chemin(i)+'"'+si("#2e6b4c",2.5)+'/>';
    h+='<path d="M100 320L108 352L192 352L200 320Z"'+si("#f7c531",2.5)+'/><rect x="92" y="306" width="116" height="15" rx="5"'+si("#d16fd6",2.5)+'/>';
    return h+'<g>'+guirlandeSecours(3)+'</g><polygon points="'+etoile5(150,152,16,7)+'"'+si("#f7c531",2.5)+'/>'+zoneEtoile(3);
  }
  function sapinCopie(S){
    var ids=["sp-tronc","sp-arbre","sp-pot","sp-cadeaux","sp-guir2","sp-deco","sp-ornements","sp-etoile"],h="",d="",vu=false,df=$("sp-svg")&&$("sp-svg").querySelector("defs");
    ids.forEach(function(id){
      var s=$(id),c;if(!s)return;
      if(s.firstChild)vu=true;
      c=s.cloneNode(true);
      [c].concat([].slice.call(c.querySelectorAll("*"))).forEach(function(e){
        ["id","tabindex","role","aria-label"].forEach(function(a){e.removeAttribute(a);});
        if(e.classList)["sp-orn","sp-sel","sp-nouv","sp-cad","sp-on"].forEach(function(k){e.classList.remove(k);});
      });
      if(id==="sp-deco"&&!S.g)h+='<g>'+guirlandeSecours(S.t)+'</g>';
      h+=c.outerHTML;
      if(id==="sp-etoile")h+=zoneEtoile(S.t);
    });
    if(df)[].slice.call(df.children).forEach(function(e){if(e.tagName.toLowerCase()!=="filter")d+=e.outerHTML;});
    function ren(t){return t.replace(/sp-flou/g,"mc-flou").replace(/sp-i-/g,"mc-i-").replace(/sp-fl-/g,"mc-fl-");}
    return vu?{h:ren(h),d:ren(d)}:null;
  }
  /* ----- le décor : nuit, maisons, lampadaires, neige ----- */
  function ampoule(x,y,i){return '<ellipse class="mc-lamp" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" rx="3" ry="4" fill="'+LEDC[i%5]+'" stroke="'+INK+'" stroke-width="1.2" style="animation-delay:-'+((i%4)*.45).toFixed(2)+'s"/>';}
  /* lampadaire : le halo et la flaque de lumière s’intensifient à l’ouverture (classe mc-ouvert sur le svg) et s’adoucissent à la fermeture */
  function lampe(x){
    return '<circle class="mc-lh" cx="'+x+'" cy="112" r="28" fill="rgba(247,220,91,.3)"/><path d="M'+x+' 120V250" stroke="'+INK+'" stroke-width="8" stroke-linecap="round"/><path d="M'+x+' 120V250" stroke="#4a5b80" stroke-width="3.5" stroke-linecap="round"/>'
      +'<polygon points="'+(x-11)+',102 '+x+',92 '+(x+11)+',102"'+si("#2b3d66",2.2)+'/><rect class="mc-lv" x="'+(x-7)+'" y="101" width="14" height="19" rx="3"'+si("#f7dc5b",2.2)+'/>';
  }
  function flaque(x){return '<ellipse class="mc-lp" cx="'+x+'" cy="252" rx="48" ry="9" fill="rgba(255,236,150,.45)"/>';}
  function decor(){
    var h='',i,c,r,x,y,t,ep=epaisseur(),nw=(2.5+ep*7).toFixed(1);
    [[40,30],[120,70],[200,25],[330,38],[420,22],[500,76],[590,30],[260,14],[160,120],[470,130],[610,100],[30,110]].forEach(function(q){h+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="2" fill="#fff6a8" opacity=".8"/>';});
    h+='<g class="mc-lune" tabindex="0" role="button" aria-label="La lune"><path d="M557.9 26.1A22 22 0 1 0 576.0 57.1A18 18 0 1 1 557.9 26.1Z"'+si("#f7dc5b",2.5)+'/><circle cx="566" cy="42" r="30" fill="transparent"/></g>';
    /* maisons de la ville, en silhouette, fenêtres allumées ; la neige s’accumule sur leurs toits au fil des jours */
    [[0,62,98],[58,52,80],[106,70,118],[172,56,92],[224,70,104],[290,60,76],[346,70,100],[412,56,88],[464,72,120],[532,50,84],[578,62,106]].forEach(function(m,k){
      var top=238-m[2],cols=Math.floor((m[1]-12)/18),rows=Math.floor((m[2]-16)/26),pt;
      h+='<rect x="'+m[0]+'" y="'+top+'" width="'+m[1]+'" height="'+m[2]+'" fill="'+(k%2?PL[etat.cp].m[0]:PL[etat.cp].m[1])+'" stroke="#0d1b38" stroke-width="2.5"/>';
      pt=k%2?(m[0]-2)+','+top+' '+(m[0]+m[1]/2)+','+(top-14)+' '+(m[0]+m[1]+2)+','+top:(m[0]-3)+','+top+' '+(m[0]+m[1]/2)+','+(top-26)+' '+(m[0]+m[1]+3)+','+top;
      h+='<polygon points="'+pt+'" fill="#16264a" stroke="#0d1b38" stroke-width="2.5" stroke-linejoin="round"/>';
      h+='<polyline points="'+pt+'" fill="none" stroke="#f4f8ff" stroke-width="'+nw+'" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/>';
      for(r=0;r<rows;r++)for(c=0;c<cols;c++)h+='<rect x="'+(m[0]+10+c*18)+'" y="'+(top+12+r*26)+'" width="9" height="13" fill="'+(((m[0]+c*7+r*3)%3)?"#f7c531":"#2f4a82")+'" stroke="#0d1b38" stroke-width="1.4"/>';
    });
    h+=lampe(16)+lampe(624);
    if(etat.de.drapeaux)h+=drapeau(16,1,true)+drapeau(624,-1,false);
    /* la neige au sol (puis, par-dessus, les flaques de lumière des lampadaires) */
    h+='<path d="M0 238Q90 226 180 236T360 234T540 236T640 230V380H0Z" fill="#f4f8ff" stroke="'+INK+'" stroke-width="2.5"/><path d="M0 306Q160 292 320 304T640 300V380H0Z" fill="#e3edfa"/>'+flaque(16)+flaque(624);
    if(etat.de.lum){
      h+='<path d="M16 112Q320 196 624 112" fill="none" stroke="#fff6a8" stroke-width="1.5" opacity=".6"/>';
      for(i=0;i<17;i++){t=i/16;x=16+608*t;y=112+168*t*(1-t);h+=ampoule(x,y+5,i);}
    }
    return h;
  }
  /* ----- nouvelles décorations ----- */
  /* drapeau accroché à un bras de lampadaire (irlandais à gauche, basque à droite) ; il flotte doucement */
  function drapeau(x,sens,irl){
    var w=34,x0=sens>0?x+5:x-5-w,y0=138,f;
    if(irl)f='<rect x="0" y="0" width="12" height="22" fill="#169b62"/><rect x="11.5" y="0" width="11.5" height="22" fill="#fffdf3"/><rect x="22.5" y="0" width="11.5" height="22" fill="#ff883e"/>';
    else f='<rect width="34" height="22" fill="#d52b1e"/><path d="M0 0L34 22M34 0L0 22" stroke="#009b48" stroke-width="3.4"/><path d="M17 0V22M0 11H34" stroke="#fffdf3" stroke-width="3.4"/>';
    return '<g aria-hidden="true"><path d="M'+x+' '+(y0-1)+'H'+(sens>0?x0+w:x0)+'" stroke="'+INK+'" stroke-width="2.2" stroke-linecap="round"/>'
      +'<g class="mc-drap '+(sens>0?"mc-drap-g":"mc-drap-d")+'"><svg x="'+x0+'" y="'+y0+'" width="34" height="22" viewBox="0 0 34 22">'+f+'</svg>'
      +'<rect x="'+x0+'" y="'+y0+'" width="34" height="22" fill="none" stroke="'+INK+'" stroke-width="1.8" stroke-linejoin="round"/></g></g>';
  }
  /* brasero : une vasque, des braises et des flammes qui dansent ; un halo chaud autour */
  function brasero(x,y){
    return '<g transform="translate('+x+' '+y+')" aria-hidden="true"><circle class="mc-brase" cx="0" cy="-24" r="36" fill="rgba(255,150,60,.18)"/><ellipse cx="0" cy="2" rx="17" ry="4" fill="#dbe6f5"/>'
      +'<path d="M-9 -14L-13 0M9 -14L13 0" stroke="'+INK+'" stroke-width="3" stroke-linecap="round"/>'
      +'<path d="M-16 -23Q-15 -9 0 -8Q15 -9 16 -23Z"'+si("#4a4a52",2.2)+'/><ellipse cx="0" cy="-23" rx="16" ry="4"'+si("#2b2b33",2)+'/><ellipse cx="0" cy="-23.4" rx="11.5" ry="2.6" fill="#e8523f"/>'
      +'<g class="mc-flam"><path d="M-7 -24Q-11 -34 -3 -41Q-3 -33 1 -32Q0 -38 6 -45Q11 -35 7 -24Z"'+si("#f3a33a",1.8)+'/><path d="M-2.5 -24Q-4 -30 0 -35Q4 -30 2.5 -24Z" fill="#f7dc5b"/></g></g>';
  }
  /* boîte aux lettres du Père Noël : drapeau levé et lettre qui dépasse tant que la surprise du jour n’a pas été prise à l’ouverture du marché */
  function boiteAuxLettres(x,y,att){
    return '<g transform="translate('+x+' '+y+')" aria-hidden="true"><ellipse cx="0" cy="2" rx="17" ry="4" fill="#dbe6f5"/>'
      +'<rect x="-2.5" y="-24" width="5" height="25"'+si("#8a5a38",2)+'/>'
      +'<g transform="translate(16.5 -28) rotate('+(att?0:90)+')"><path d="M0 0V-18"'+' stroke="'+INK+'" stroke-width="2.2" stroke-linecap="round"/><path d="M0 -18H11V-11H0Z"'+si("#f7c531",1.5)+'/></g>'
      +'<path d="M-14 -34Q-14 -53 0 -53Q14 -53 14 -34V-22H-14Z"'+si("#e8352b",2.2)+'/><rect x="-14" y="-27" width="28" height="4.6"'+si("#fffdf3",1.6)+'/>'
      +(att?'<rect x="-5.5" y="-43" width="11" height="8" transform="rotate(-8 0 -39)"'+si("#fffdf3",1.2)+'/>':'')
      +'<rect x="-8" y="-37" width="16" height="3.6" rx="1.5" fill="'+INK+'"/><polygon points="'+etoile5(0,-44,3.8,1.7)+'"'+si("#f7c531",1.1)+'/>'
      +'<path d="M-13 -46Q-8 -57 0 -56Q8 -57 13 -46Q7 -49 0 -48.5Q-7 -49 -13 -46Z" fill="#f4f8ff" stroke="'+INK+'" stroke-width="1.6" stroke-linejoin="round"/></g>';
  }
  /* boîte à musique, posée sur le tonneau */
  function boiteMusique(x,y){
    return '<g transform="translate('+x+' '+y+')" aria-hidden="true"><rect x="-9" y="-9" width="18" height="9" rx="1.5"'+si("#b9835a",1.8)+'/><path d="M-9 -9L-6.5 -13H6.5L9 -9Z"'+si("#d9a273",1.8)+'/>'
      +'<circle cx="5" cy="-4.4" r="1.6"'+si("#f7c531",1)+'/><path d="M-2 -15V-23L4 -24.5" stroke="'+INK+'" stroke-width="1.8" fill="none" stroke-linecap="round"/><ellipse cx="-3.4" cy="-14.6" rx="2.6" ry="2"'+si("#f7dc5b",1.2)+'/></g>';
  }
  function barrique(x,y){
    return '<g transform="translate('+x+' '+y+')" aria-hidden="true"><path d="M-11 -26Q-15 -13 -11 0H11Q15 -13 11 -26Z"'+si("#b9835a",2.2)+'/><path d="M-13 -18H13M-13 -8H13" stroke="'+INK+'" stroke-width="2.2"/><ellipse cx="0" cy="-26" rx="11" ry="3.5"'+si("#8a5a38",2)+'/></g>';
  }
  /* ----- les chalets ----- */
  function chalet(s){
    var c=etat.ch[s],C=CH[c.t],p=SL[loc(s)],rt=TOITS[c.r],i,x,h,ep=epaisseur(),ex=ep*7,w,yl;
    h='<g class="mc-ch'+(dep===s?' mc-src':'')+'" data-s="'+s+'" tabindex="0" role="button" aria-label="Chalet '+(loc(s)+1)+' : '+C.n+', niveau '+c.n+'. Servir un visiteur." transform="translate('+p[0]+' '+p[1]+') scale('+p[2]+')">'
      +'<ellipse cx="0" cy="2" rx="54" ry="6" fill="#dbe6f5"/>'
      +'<rect x="-40" y="-66" width="80" height="66"'+si("#b9835a",2.5)+'/>'
      +'<rect x="-30" y="-58" width="60" height="38" fill="#fff6a8" stroke="'+INK+'" stroke-width="2"/>'
      /* vendeur au bonnet de Noël (il saute ou envoie un cœur quand il vend) */
      +'<g class="mc-vend"><path d="M-9 -20Q-9 -34 0 -34Q9 -34 9 -20Z"'+si(VENDEURS[ORD.indexOf(c.t)%VENDEURS.length],2)+'/><circle cx="0" cy="-40" r="6.5"'+si("#f3c9a0",2)+'/>'
      +'<path d="M-7 -42Q-5 -53 5 -51Q8 -46 7 -42Z"'+si("#e8352b",1.6)+'/><rect x="-8" y="-43" width="16" height="4" rx="2"'+si("#f3f4e7",1.4)+'/><circle cx="5" cy="-52" r="2.6"'+si("#f3f4e7",1.3)+'/>'
      +'<circle cx="-2.4" cy="-38.5" r=".9" fill="'+INK+'"/><circle cx="2.4" cy="-38.5" r=".9" fill="'+INK+'"/><path d="M-2.2 -36.3Q0 -34.6 2.2 -36.3" stroke="'+INK+'" stroke-width=".9" fill="none" stroke-linecap="round"/></g>'
      /* produits sur le comptoir */
      +'<g transform="translate(-20 -30) scale(.52)">'+ICO[c.t]()+'</g><g transform="translate(20 -30) scale(.52)">'+ICO[c.t]()+'</g>'
      +'<rect x="-42" y="-22" width="84" height="22"'+si("#8a5a38",2.2)+'/><path d="M-21 -22V0M21 -22V0" stroke="#6b4328" stroke-width="1.4"/>'
      +'<circle cx="0" cy="-11" r="8"'+si("#fffdf3",2)+'/><text x="0" y="-7" text-anchor="middle" font-size="11" font-weight="700" fill="'+INK+'">'+(loc(s)+1)+'</text>';
    /* auvent rayé */
    for(i=0;i<7;i++){x=-42+i*12;h+='<path d="M'+x+' -64H'+(x+12)+'V-56Q'+(x+6)+' -49 '+x+' -56Z"'+si(i%2?"#fffdf3":rt,1.8)+'/>';}
    /* toit, couvert de neige : de plus en plus épaisse au fil des jours, même sans la décoration « neige » */
    h+='<polygon points="-52,-62 0,-100 52,-62"'+si(rt,2.5)+'/>'
      +'<path d="M-47 -65L0 -97L47 -65" fill="none" stroke="'+INK+'" stroke-width="'+(13+ex*1.6).toFixed(1)+'" stroke-linecap="round" stroke-linejoin="round"/><path d="M-47 -65L0 -97L47 -65" fill="none" stroke="#f4f8ff" stroke-width="'+(9+ex*1.6).toFixed(1)+'" stroke-linecap="round" stroke-linejoin="round"/>';
    if(ep>.12){w=8+ep*20;yl=-97+.68*w;h+='<path d="M'+(-w).toFixed(1)+' '+yl.toFixed(1)+'Q'+(-w*.35).toFixed(1)+' '+(-100-ep*11).toFixed(1)+' 0 '+(-100-ep*10).toFixed(1)+'Q'+(w*.35).toFixed(1)+' '+(-100-ep*11).toFixed(1)+' '+w.toFixed(1)+' '+yl.toFixed(1)+'Z" fill="#f4f8ff" stroke="'+INK+'" stroke-width="1.8" stroke-linejoin="round"/>';}
    for(i=0;i<c.n;i++)h+='<polygon points="'+etoile5((i-(c.n-1)/2)*14,-74,6,2.8)+'"'+si("#f7c531",1.5)+'/>';
    if(etat.de.lum)for(i=0;i<9;i++){x=-44+i*11;h+=ampoule(x,-97+.68*Math.abs(x)+10,i);}
    return h+'</g>';
  }
  /* ----- le centre de chaque place : le sapin (place 1), puis un bonhomme de neige, une patinoire, une fontaine de miel ----- */
  function centre(i){
    var h;
    if(i===1)h='<g transform="translate(320 340) scale(1.4)" aria-hidden="true"><ellipse cx="0" cy="2" rx="40" ry="6" fill="#dbe6f5"/>'
      +'<path d="M-16 -62L-31 -50M16 -62L31 -52" stroke="#8a5a38" stroke-width="3" stroke-linecap="round"/>'
      +'<circle cx="0" cy="-20" r="22"'+si("#fffdf3",2.5)+'/><circle cx="0" cy="-54" r="16"'+si("#fffdf3",2.5)+'/><circle cx="0" cy="-78" r="12"'+si("#fffdf3",2.4)+'/>'
      +'<rect x="-14" y="-73" width="28" height="6" rx="3"'+si("#e8523f",2)+'/>'
      +'<rect x="-9" y="-103" width="18" height="14" rx="2"'+si("#2b2416",2.2)+'/><rect x="-14" y="-91" width="28" height="4" rx="2"'+si("#2b2416",2.2)+'/><rect x="-9" y="-96" width="18" height="3.5" fill="#d16fd6"/>'
      +'<circle cx="-4" cy="-80" r="1.5" fill="'+INK+'"/><circle cx="4" cy="-80" r="1.5" fill="'+INK+'"/><path d="M0 -77L12 -74L0 -72Z"'+si("#f3a33a",1.4)+'/>'
      +'<circle cx="0" cy="-60" r="1.8" fill="'+INK+'"/><circle cx="0" cy="-50" r="1.8" fill="'+INK+'"/><circle cx="0" cy="-26" r="2" fill="'+INK+'"/><circle cx="0" cy="-16" r="2" fill="'+INK+'"/></g>';
    else if(i===2)h='<g transform="translate(320 340)" aria-hidden="true"><ellipse cx="0" cy="-2" rx="84" ry="16"'+si("#9fd8f2",2.5)+'/><ellipse cx="0" cy="-3" rx="70" ry="11" fill="#d6f1fb"/>'
      +'<path d="M-50 -4Q-10 -12 40 -6M-30 3Q10 -2 56 -3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".9"/>'
      +'<g transform="translate(-26 -4)">'+personne(GENS[2],.95,"n")+'</g><g transform="translate(26 0)">'+personne(GENS[4],.85,"n")+'</g></g>';
    else h='<g transform="translate(320 340)" aria-hidden="true"><ellipse cx="0" cy="2" rx="58" ry="10"'+si("#cfcabb",2.5)+'/><path d="M-54 -6V2Q0 14 54 2V-6Z"'+si("#b9b4a2",2.2)+'/>'
      +'<ellipse cx="0" cy="-6" rx="54" ry="9"'+si("#cfcabb",2.4)+'/><ellipse cx="0" cy="-6" rx="44" ry="6.5" fill="#f7c531"/>'
      +'<rect x="-7" y="-52" width="14" height="46"'+si("#cfcabb",2.2)+'/><ellipse cx="0" cy="-54" rx="24" ry="6"'+si("#cfcabb",2.2)+'/><ellipse cx="0" cy="-55" rx="19" ry="4" fill="#f7c531"/>'
      +'<path d="M0 -58Q-30 -80 -38 -40M0 -58Q30 -80 38 -40M0 -58V-86" stroke="'+INK+'" stroke-width="5.4" fill="none" stroke-linecap="round"/>'
      +'<path d="M0 -58Q-30 -80 -38 -40M0 -58Q30 -80 38 -40M0 -58V-86" stroke="#f7c531" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="0" cy="-88" r="4"'+si("#f7c531",1.6)+'/></g>';
    return h;
  }
  /* emplacement libre ; pendant un déplacement, il devient une cible à toucher */
  function vide(s){
    var p=SL[loc(s)],d=dep!==null,n=loc(s)+1;
    return '<g class="mc-vide'+(d?' mc-cible':'')+'" data-s="'+s+'"'+(d?' tabindex="0" role="button" aria-label="Emplacement n°'+n+' libre : y déplacer le chalet"':' aria-hidden="true"')+' transform="translate('+p[0]+' '+p[1]+') scale('+p[2]+')" opacity="'+(d?1:.8)+'">'
      +'<path d="M-48 -62L0 -98L48 -62V0H-48Z" fill="'+(d?'rgba(247,220,91,.2)':'rgba(191,208,234,.08)')+'" stroke="'+(d?'#f7dc5b':'#bfd0ea')+'" stroke-width="2.5" stroke-dasharray="6 5" stroke-linejoin="round"/>'
      +(d?'<text x="0" y="-30" text-anchor="middle" font-size="20" font-weight="700" fill="#f7dc5b" stroke="'+INK+'" stroke-width="3" paint-order="stroke">'+n+'</text>':'<path d="M0 -50V-26M-12 -38H12" stroke="#bfd0ea" stroke-width="3.5" stroke-linecap="round"/>')+'</g>';
  }
  function scene(){
    var cp=etat.cp,base=cp*NSL,h=decor(),i,im=window.POLLEN&&POLLEN.orig,S=cp===0?lireSapin():null,sap=cp===0?sapinCopie(S):null,d='<filter id="mc-flou" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3.2"/></filter>',TR='<g transform="translate(320 340) scale(.72) translate(-150 -352)">';
    [2,5,1,4].forEach(function(l){var s=base+l;h+=etat.ch[s]?chalet(s):vide(s);});
    h+=barrique(230,340);
    if(etat.de.musique)h+=boiteMusique(230,314);
    if(etat.de.brasero)h+=brasero(158,348);
    if(etat.de.boite)h+=boiteAuxLettres(428,346,etat.bl!==etat.j);
    if(cp>0)h+=centre(cp);
    else if(sap){d+=sap.d;h+=TR+sap.h+'</g>';}
    else h+=TR+sapinSecours(S)+'</g>';
    [0,3].forEach(function(l){var s=base+l;h+=etat.ch[s]?chalet(s):vide(s);});
    if(etat.de.neige)for(i=0;i<34;i++)h+='<circle class="sp-flo" cx="'+((i*89)%640+4)+'" cy="0" r="'+(1.5+(i%3)*.8).toFixed(1)+'" fill="#fff" stroke="rgba(90,140,200,.6)" stroke-width=".8" style="animation-duration:'+(6+(i%5)*1.8).toFixed(1)+'s;animation-delay:-'+((i*1.3)%9).toFixed(1)+'s;transform:translateY('+((i*83)%380)+'px)"/>';
    if(etat.de.bzzz)h+=im?'<image class="mc-bzzz" href="'+im+'" x="470" y="60" width="46" height="35"/>':'<g transform="translate(490 76)"><g class="mc-bzzz">'+abeilleVec()+'</g></g>';
    $("mc-defs").innerHTML=d;
    $("mc-fixe").innerHTML=h;
    SV.classList.toggle("mc-depmode",dep!==null);
    SV.parentNode.style.background="linear-gradient("+PL[cp].ciel[0]+","+PL[cp].ciel[1]+")";
    SV.setAttribute("aria-label","Marché de Noël, place "+(cp+1)+" : "+PL[cp].n+", "+nbCh(cp)+" chalet(s)");
  }
  /* ----- les visiteurs : de vrais petits personnages, créés une fois puis déplacés à chaque image ----- */
  function personne(G,k,type){
    var h='<g transform="scale('+k+')"><rect x="-7" y="-10" width="5.5" height="10" rx="1.5"'+si("#2b2416",1.6)+'/><rect x="1.5" y="-10" width="5.5" height="10" rx="1.5"'+si("#2b2416",1.6)+'/>'
      +'<path d="M-10 -9Q-12 -30 0 -32Q12 -30 10 -9Z"'+si(G.c)+'/><rect x="-7" y="-33" width="14" height="5" rx="2.5"'+si(G.h,1.6)+'/>'
      +'<circle cx="0" cy="-40" r="7"'+si(G.s)+'/><path d="M-7.5 -42Q-7 -53 0 -53Q7 -53 7.5 -42Z"'+si(G.h,2)+'/><circle cx="0" cy="-54" r="2.8"'+si("#f3f4e7",1.5)+'/>';
    if(type==="p")h+='<path d="M-6.8 -39Q0 -22 6.8 -39Z"'+si("#eef4fa",1.4)+'/><path d="M13 -13V-1M13 -13Q13 -21 18 -20" stroke="'+INK+'" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    h+='<circle cx="-2.4" cy="-39.5" r=".9" fill="'+INK+'"/><circle cx="2.4" cy="-39.5" r=".9" fill="'+INK+'"/><path class="mc-bch" d="'+BOUCHE.n+'" fill="none" stroke="'+INK+'" stroke-width="1.1" stroke-linecap="round"/>';
    if(type==="g")h+='<ellipse cx="0" cy="-52" rx="10.5" ry="2.8"'+si("#2b2416",1.6)+'/><rect x="-6.5" y="-66" width="13" height="14" rx="1.5"'+si("#2b2416",1.8)+'/><rect x="-6.5" y="-58.5" width="13" height="3.6" fill="#f7c531" stroke="'+INK+'" stroke-width="1"/>';
    return h+'</g>';
  }
  function bulleHTML(v){
    var n=v.want.length,w=n>1?54:36,h='<path d="M-4 -64H4L0 -58Z"'+si("#fffdf3",2)+'/><rect x="'+(-w/2)+'" y="-92" width="'+w+'" height="29" rx="9"'+si("#fffdf3",2)+'/><path d="M-3 -64.5H3" stroke="#fffdf3" stroke-width="3"/>',i;
    for(i=0;i<n;i++)h+='<g transform="translate('+(n>1?(i?13:-13):0)+' -78) scale('+(n>1?.52:.62)+')">'+ICO[v.want[i]]()+'</g>';
    return h;
  }
  function creerV(v){
    var g=document.createElementNS(NS,"g"),W=v.type==="f"?24:0,cache=etat.dt?' visibility="hidden"':'';
    g.setAttribute("class","mc-vg");
    g.innerHTML='<g class="mc-corps">'+personne(v.G,v.k,v.type)+(v.type==="f"?'<g transform="translate(19 0)">'+personne(GENS[(v.g+3)%GENS.length],.6,"n")+'</g>':'')+'</g>'
      +'<g class="mc-bulle" visibility="hidden" transform="translate('+(W/2)+' 0)"><g class="mc-bi">'+bulleHTML(v)+'</g><rect x="-15" y="-101" width="30" height="4" rx="2" fill="rgba(0,0,0,.3)"'+cache+'/><rect class="mc-bar" x="-15" y="-101" width="30" height="4" rx="2" fill="#8bd96b"'+cache+'/></g>';
    v.el=g;v.corps=g.querySelector(".mc-corps");v.bulle=g.querySelector(".mc-bulle");v.bi=g.querySelector(".mc-bi");v.bar=g.querySelector(".mc-bar");
    $("mc-vis").appendChild(g);
  }
  function bouche(v,m){[].forEach.call(v.el.querySelectorAll(".mc-bch"),function(p){p.setAttribute("d",BOUCHE[m]);});}
  /* le visiteur repart vers le bord de la place le plus proche : petit sourire (servi) ou mine déçue (trop attendu) */
  function sortir(v){
    v.st="out";v.bulle.setAttribute("visibility","hidden");
    bouche(v,v.mood==="bad"?"bad":"ok");
    v.sortie=v.x<320?-60:700;v.pause=v.mood==="bad"?250:450;v.hop=v.mood==="ok";
  }
  function bouger(v,dt,now){
    var dx,pas,saut=0;
    if(v.st==="in"){
      dx=VX[v.pos]-v.x;pas=VIT*dt/1000;
      if(Math.abs(dx)<=pas){v.x=VX[v.pos];v.st="wait";v.bulle.setAttribute("visibility","visible");}
      else v.x+=dx>0?pas:-pas;
      if(v.st==="in")saut=Math.abs(Math.sin(now*.016+v.ph))*3;
    }else if(v.st==="wait"){
      if(!etat.dt){
        v.reste-=dt;
        if(v.reste<=0){if(jeu)jeu.manq++;v.mood="bad";sonRate();sortir(v);}
      }
    }else{
      if(v.pause>0){v.pause-=dt;if(v.hop)saut=Math.abs(Math.sin(now*.02+v.ph))*5;}
      else{
        dx=v.sortie-v.x;pas=VIT*dt/1000;
        if(Math.abs(dx)<=pas){v.x=v.sortie;v.fini=true;}
        else v.x+=dx>0?pas:-pas;
        saut=Math.abs(Math.sin(now*.016+v.ph))*3;
      }
    }
    v.saut=saut;
  }
  function majV(){
    var i,v,f;
    for(i=foule.length-1;i>=0;i--){
      v=foule[i];
      if(v.fini){if(v.el.parentNode)v.el.parentNode.removeChild(v.el);foule.splice(i,1);continue;}
      v.el.setAttribute("transform","translate("+v.x.toFixed(1)+" 372)");
      v.corps.setAttribute("transform","translate(0 "+(-(v.saut||0)).toFixed(1)+")");
      if(v.st==="wait"&&!etat.dt){f=Math.max(0,v.reste/v.total);v.bar.setAttribute("width",(30*f).toFixed(1));v.bar.setAttribute("fill",f>.5?"#8bd96b":f>.25?"#f7c531":"#e8523f");}
    }
  }
  function attendants(){var n=0;foule.forEach(function(v){if(v.st!=="out")n++;});return n;}
  /* ----- effets : cœurs, textes flottants, étincelles, bannière ----- */
  function ajouterFx(el,ms){$("mc-fx").appendChild(el);setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},ms);}
  function coeur(x,y){
    var g=document.createElementNS(NS,"g");g.setAttribute("transform","translate("+x.toFixed(1)+" "+y.toFixed(1)+")");
    g.innerHTML='<g class="mc-fly" style="--dx:'+Math.round(Math.random()*18-9)+'px"><path d="M0 7C-13 -3-6-13 0-6C6-13 13-3 0 7Z" fill="#e8352b" stroke="'+INK+'" stroke-width="1.8" stroke-linejoin="round"/></g>';
    ajouterFx(g,1400);
  }
  function flotte(txt,x,y,col,dx){
    var g=document.createElementNS(NS,"g");g.setAttribute("transform","translate("+x.toFixed(1)+" "+y.toFixed(1)+")");
    g.innerHTML='<g class="mc-fly" style="--dx:'+(dx||0)+'px"><text text-anchor="middle" font-size="13" font-weight="700" fill="'+(col||"#fff6a8")+'" stroke="'+INK+'" stroke-width="3" paint-order="stroke" stroke-linejoin="round">'+txt+'</text></g>';
    ajouterFx(g,1500);
  }
  function etincelles(x,y,n,col){
    var i,a,d,g;
    for(i=0;i<n;i++){
      a=i/n*2*Math.PI+Math.random()*.5;d=26+Math.random()*30;
      g=document.createElementNS(NS,"g");g.setAttribute("transform","translate("+x.toFixed(1)+" "+y.toFixed(1)+")");
      g.innerHTML='<g class="mc-etin" style="--dx:'+(Math.cos(a)*d).toFixed(1)+'px;--dy:'+(Math.sin(a)*d).toFixed(1)+'px"><polygon points="'+etoile5(0,0,5.5,2.4)+'"'+si(col||"#f7c531",1.2)+'/></g>';
      ajouterFx(g,1100);
    }
  }
  /* feux d’artifice de fin de journée record : quelques gerbes dans le ciel (rien du tout en mode « mouvement réduit ») */
  function eclat(x,y,col){
    var i,n=18,a,d,g;
    for(i=0;i<n;i++){
      a=i/n*2*Math.PI;d=44+Math.random()*30;
      g=document.createElementNS(NS,"g");g.setAttribute("transform","translate("+x.toFixed(1)+" "+y.toFixed(1)+")");
      g.innerHTML='<g class="mc-etin" style="--dx:'+(Math.cos(a)*d).toFixed(1)+'px;--dy:'+(Math.sin(a)*d+10).toFixed(1)+'px"><circle r="2.8" fill="'+col+'" stroke="'+INK+'" stroke-width="1"/></g>';
      ajouterFx(g,1100);
    }
    g=document.createElementNS(NS,"g");g.setAttribute("transform","translate("+x.toFixed(1)+" "+y.toFixed(1)+")");
    g.innerHTML='<g class="mc-etin" style="--dx:0px;--dy:0px"><circle r="9" fill="#fff6a8" opacity=".85"/></g>';ajouterFx(g,1100);
    sonPop();
  }
  function feux(){
    var i;
    if(reduit)return;
    for(i=0;i<6;i++)(function(k){setTimeout(function(){if(actif())eclat(90+Math.random()*460,48+Math.random()*80,LEDC[k%5]);},300+k*480);})(i);
  }
  function banniere(t){
    var g=document.createElementNS(NS,"g"),w=Math.round(t.length*7.4+34);
    g.setAttribute("class","mc-ban");
    g.innerHTML='<rect x="'+(320-w/2)+'" y="12" width="'+w+'" height="30" rx="15" fill="#fffdf3" stroke="'+INK+'" stroke-width="2.2"/><text x="320" y="32" text-anchor="middle" font-size="14" font-weight="700" fill="'+INK+'">'+t+'</text>';
    ajouterFx(g,3400);
  }
  /* le vendeur réagit à une vente : un petit saut, ou un cœur qui s’envole du comptoir (les deux pour les grosses ventes) */
  function reaction(s,gros){
    var p=SL[loc(s)],v=SV.querySelector('.mc-ch[data-s="'+s+'"] .mc-vend'),sauter=gros||Math.random()<.5,cr=gros||!sauter;
    if(sauter&&v&&!reduit){v.classList.remove("mc-saut");void v.getBoundingClientRect();v.classList.add("mc-saut");}
    if(cr)coeur(p[0]+(Math.random()*16-8)*p[2],p[1]-52*p[2]);
  }
  /* ----- panneau ----- */
  function prochaine(){
    var n=etoiles(),noms=[];
    if(n>=5)return "Marché 5 étoiles : bravo !";
    ORD.forEach(function(t){if(CH[t].e===n+1)noms.push(CH[t].n);});
    return "Étoile "+(n+1)+" : "+(etat.sv-25*n)+" / 25 servis"+(noms.length?" · débloque "+noms.join(", "):"");
  }
  function scores(){
    var n=etoiles(),rest=etat.sv-25*n,go=$("mc-go");
    $("mc-pots").textContent=etat.p;[].forEach.call(sec.querySelectorAll(".mc-pc"),function(e){e.textContent=etat.p;});$("mc-jour").textContent=etat.j;$("mc-etoiles").textContent="★".repeat(n)+"☆".repeat(5-n);
    $("mc-temps").textContent=jeu?(etat.dt?"∞":Math.max(0,Math.ceil(jeu.reste/1000))+" s"):"–";$("mc-servis").textContent=jeu?jeu.serv:"–";$("mc-rec").textContent=etat.rec|0;
    $("mc-prog-t").textContent=prochaine();
    $("mc-barre-i").style.width=(n>=5?100:rest/25*100)+"%";$("mc-barre").setAttribute("aria-valuenow",n>=5?25:rest);
    if(!jeu){go.textContent="Ouvrir le marché";go.disabled=false;}
    else if(etat.dt){go.textContent="Fermer le marché";go.disabled=false;}
    else{go.textContent="Marché ouvert…";go.disabled=true;}
    $("mc-detente").setAttribute("aria-pressed",etat.dt?"true":"false");$("mc-detente").disabled=!!jeu;
    $("mc-detente").textContent=etat.dt?"Mode détente : oui":"Mode détente : non";
    $("mc-son").setAttribute("aria-pressed",etat.so?"true":"false");$("mc-son").textContent=etat.so?"Son : oui":"Son : non";
  }
  function panneau(){
    var run=!!jeu,h="",l=libre(),base=etat.cp*NSL,i,s,c,t,C,pr,cd,n=nbCh(etat.cp),any=false,verr=[];
    if(dep!==null&&!etat.ch[dep])dep=null;
    if(dep!==null){cd=etat.ch[dep];h+='<div class="mc-dep-b" role="status"><span>Déplacer « '+CH[cd.t].n+' » (place '+(plc(dep)+1)+', n°'+(loc(dep)+1)+') : touche un emplacement dans la scène. S’il est occupé, les deux chalets s’échangent.</span><button type="button" class="sd-btn" data-a="c">Annuler</button></div>';}
    h+='<p class="mc-titre">'+PL[etat.cp].n+' · '+n+'/'+NSL+' chalets</p>';
    for(i=0;i<NSL;i++){
      s=base+i;c=etat.ch[s];if(!c)continue;
      t=c.t;C=CH[t];pr=c.n<3?20+c.n*20:0;
      h+='<div class="mc-rang mc-b"><span>'+ico(t,28)+" "+C.n+" · n°"+(i+1)+" · "+"★".repeat(c.n)+'</span><div class="mc-acts">'
        +'<button type="button" class="sd-btn" data-a="u" data-s="'+s+'"'+(run||!pr||etat.p<pr?" disabled":"")+'>'+(pr?"Améliorer · "+pr+" "+pot():"Niveau max")+'</button>'
        +'<button type="button" class="sd-btn" data-a="r" data-s="'+s+'"'+(run?" disabled":"")+' aria-label="Changer la couleur du toit du chalet '+(i+1)+'">Toit</button>'
        +'<button type="button" class="sd-btn" data-a="m" data-s="'+s+'" aria-pressed="'+(dep===s?"true":"false")+'"'+(run?" disabled":"")+' aria-label="'+(dep===s?"Annuler le déplacement du":"Déplacer le")+' chalet '+(i+1)+'">'+(dep===s?"Annuler":"Déplacer")+'</button>'
        +'<button type="button" class="sd-btn" data-a="x" data-s="'+s+'"'+(run?" disabled":"")+' aria-label="Démolir le chalet '+(i+1)+' et récupérer '+Math.floor(C.prix/2)+' pots">Démolir · +'+Math.floor(C.prix/2)+'</button></div></div>';
    }
    if(!n)h+='<p class="sn-aide">Aucun chalet sur cette place : construis le premier ci-dessous.</p>';
    h+='<p class="mc-titre">Construire</p>';
    if(l<0)h+='<p class="sn-aide">Cette place est pleine. Démolis ou déplace un chalet, ou passe sur une autre place.</p>';
    else ORD.forEach(function(t){
      var C=CH[t];
      if(!debloque(t)){verr.push(C.n+" ("+C.e+"★)");return;}
      if(slotDe(t)>=0)return;
      any=true;
      h+='<div class="mc-rang"><span>'+ico(t,28)+" "+C.n+'</span><button type="button" class="sd-btn" data-a="b" data-t="'+t+'"'+(run||etat.p<C.prix?" disabled":"")+'>Construire · '+C.prix+" "+pot()+'</button></div>';
    });
    if(l>=0&&!any)h+='<p class="sn-aide">Tous les produits débloqués sont déjà sur cette place.</p>';
    if(verr.length)h+='<p class="sn-aide">🔒 À débloquer avec les étoiles : '+verr.join(", ")+'.</p>';
    $("mc-chalets").innerHTML=h;h="";
    Object.keys(DECO).forEach(function(k){var d=DECO[k],on=!!etat.de[k];
      h+='<button type="button" class="sd-btn" data-a="d" data-k="'+k+'" aria-pressed="'+(on?"true":"false")+'"'+(on||run||etat.p<d.p?" disabled":"")+'>'+icoDeco(k)+" "+d.n+(on?" ✓":" · "+d.p+" "+pot())+'</button>';});
    $("mc-deco").innerHTML=h;
    panneauPlaces();nav();scores();
  }
  function panneauPlaces(){
    var h="",run=!!jeu;
    PL.forEach(function(pl,i){
      if(i<etat.pl)h+='<div class="mc-rang"><span>Place '+(i+1)+' · '+pl.n+' · '+nbCh(i)+'/'+NSL+'</span><button type="button" class="sd-btn" data-a="go" data-p="'+i+'"'+(run||i===etat.cp?" disabled":"")+'>'+(i===etat.cp?"Affichée":"Y aller")+'</button></div>';
      else if(i===etat.pl)h+='<div class="mc-rang"><span>Place '+(i+1)+' · '+pl.n+'</span><button type="button" class="sd-btn" data-a="buy" data-p="'+i+'"'+(run||etat.p<pl.p?" disabled":"")+'>Débloquer · '+pl.p+" "+pot()+'</button></div>';
      else h+='<div class="mc-rang mc-lock"><span>Place '+(i+1)+' · '+pl.n+'</span><span class="mc-verrou">🔒 après la place '+i+'</span></div>';
    });
    h+='<p class="sn-aide">Chaque place a ses 6 emplacements et son décor. Les visiteurs d’une journée ne demandent que les produits des chalets de la place affichée ; on change de place entre deux journées.</p>';
    $("mc-places").innerHTML=h;
  }
  /* sélecteur de places, au-dessus de la scène (le « ＋ » mène à l’achat de la prochaine place) */
  function nav(){
    var h="",i,a=document.activeElement,f=a&&a.closest&&a.closest("#mc-nav")?a.getAttribute("data-p"):null,b;
    for(i=0;i<PL.length;i++){
      if(i<etat.pl)h+='<button type="button" class="mc-pb" data-p="'+i+'" aria-pressed="'+(i===etat.cp?"true":"false")+'" aria-label="Place '+(i+1)+' : '+PL[i].n+'"'+(jeu&&i!==etat.cp?" disabled":"")+'>'+(i+1)+'</button>';
      else if(i===etat.pl)h+='<button type="button" class="mc-pb" data-p="'+i+'" aria-label="Débloquer la place '+(i+1)+' : '+PL[i].p+' pots"'+(jeu?" disabled":"")+'>＋</button>';
      else h+='<button type="button" class="mc-pb" disabled aria-label="Place '+(i+1)+' verrouillée">🔒</button>';
    }
    $("mc-nav").innerHTML='<span class="mc-pn">'+PL[etat.cp].n+'</span><div class="mc-pbs">'+h+'</div>';
    if(f!==null){b=$("mc-nav").querySelector('[data-p="'+f+'"]');if(b&&!b.disabled)b.focus();}
  }
  function aller(p){
    if(jeu||p<0||p>=etat.pl||p===etat.cp)return;
    etat.cp=p;
    foule.forEach(function(v){if(v.el.parentNode)v.el.parentNode.removeChild(v.el);});foule=[];
    clearTimeout(B.tm);cacherAbeille();if(actif())planAbeille(3500+Math.random()*3500);
    sauver();
    msg(PL[p].n+" : "+nbCh(p)+" chalet"+s1(nbCh(p))+" sur "+NSL+".");
    refaire();
  }
  function acheterPlace(){
    var p=etat.pl;
    if(jeu||p>=PL.length||etat.p<PL[p].p)return;
    etat.p-=PL[p].p;etat.pl++;sauver();
    aller(p);
    msg("Nouvelle place débloquée : "+PL[p].n+" ! Construis ses chalets, puis ouvre le marché.");
  }
  /* déplacer un chalet : vers un emplacement libre, ou échange avec un chalet (même place ou place affichée) */
  function poser(b){
    var a=dep,ca=etat.ch[a],cb=etat.ch[b],pa,pb,nom;
    if(a===null||!ca||jeu)return;
    if(a===b){dep=null;msg("Déplacement annulé.");refaire();return;}
    pa=plc(a);pb=plc(b);nom=CH[ca.t].n;
    if(!cb){
      if(dupli(ca.t,pb,[a,b])){msg("« "+nom+" » existe déjà sur cette place : un même produit ne s’installe qu’une fois par place.");return;}
      etat.ch[b]=ca;delete etat.ch[a];
      msg("« "+nom+" » est installé sur l’emplacement n°"+(loc(b)+1)+(pa!==pb?" de la place "+(pb+1):"")+".");
    }else{
      if(dupli(ca.t,pb,[a,b])||dupli(cb.t,pa,[a,b])){msg("Échange impossible : un même produit ne peut pas se trouver deux fois sur une place.");return;}
      etat.ch[a]=cb;etat.ch[b]=ca;
      msg("« "+nom+" » et « "+CH[cb.t].n+" » ont échangé leur emplacement.");
    }
    dep=null;sauver();refaire();
  }
  function refaire(){scene();panneau();majV();}
  /* ----- le jeu ----- */
  /* brasero : seulement si tout ce que le visiteur demande se vend dans un chalet de niveau 1 */
  function petitsChalets(want){return want.every(function(t){var s=slotDe(t);return s>=0&&etat.ch[s].n===1;});}
  function pose(){
    var libres=[],pool=[],r,type="n",want,t,x0,pos,g,G,k,rp,v;
    VX.forEach(function(_,i){if(!foule.some(function(w){return w.st!=="out"&&w.pos===i;}))libres.push(i);});
    if(!libres.length)return false;
    ORD.forEach(function(p){if(!debloque(p))return;var n=slotDe(p)>=0?3:1;while(n--)pool.push(p);});
    function choisir(){return pool[Math.floor(Math.random()*pool.length)];}
    /* visiteurs particuliers, à partir du 2e jour : famille (2 produits), généreux (pourboire), très patient */
    r=Math.random();
    if(etat.j>=2){if(r<.12)type="f";else if(r<.22)type="g";else if(r<.32)type="p";}
    want=[choisir()];if(type==="f")want.push(choisir());
    rp=Math.max(.7,1-(etat.j-1)*.02);
    t=9000*(etat.de.lum?1.3:1)*(etat.de.brasero&&petitsChalets(want)?BRASERO_PAT:1)*(.85+Math.random()*.3)*(etat.dt?1:rp)*(type==="p"?2.2:type==="f"?1.6:1);
    pos=libres[Math.floor(Math.random()*libres.length)];
    x0=pos<2?-40:pos>2?680:(Math.random()<.5?-40:680);
    g=Math.floor(Math.random()*GENS.length);G=type==="p"?GRANDPERE:GENS[g];k=(g===3||g===7)&&type!=="p"?.82:1;
    v={pos:pos,want:want,type:type,g:g,G:G,k:k,x:x0,st:"in",reste:t,total:t,ph:Math.random()*6,mood:"",pause:0,saut:0,fini:false};
    foule.push(v);creerV(v);majV();return true;
  }
  function majBulle(v){v.bi.innerHTML=bulleHTML(v);}
  function etoileGagnee(){
    var n=etoiles(),noms=[];
    ORD.forEach(function(t){if(CH[t].e===n)noms.push(CH[t].n);});
    if(jeu)jeu.etoile=true;
    sonEtoile();
    banniere("★ Nouvelle étoile !"+(noms.length?" Débloqué : "+noms[0]+(noms.length>1?" +"+(noms.length-1):""):""));
    panneau();
  }
  function servir(s,auto){
    var c=etat.ch[s],cible=null,g,P,p,fini,bonus=0,nb,detail="",avant;
    if(!c||!jeu)return false;
    foule.forEach(function(v){if(v.st==="wait"&&v.want.indexOf(c.t)>=0&&(!cible||v.reste<cible.reste))cible=v;});
    if(!cible){if(!auto)msg("Personne ne demande « "+CH[c.t].n+" » pour l’instant.");return false;}
    P=CH[c.t];
    g=5+3*c.n+P.b+(etat.de.neige?1:0)+(jeu.pluie>0?1:0)+(!auto&&!etat.dt&&cible.reste>cible.total*.5?2:0);
    if(c.t==="gratter"){if(Math.random()<.2){g+=8;detail=" Carte gagnante !";}else g=Math.max(3,g-3);}
    cible.want.splice(cible.want.indexOf(c.t),1);
    fini=!cible.want.length;
    if(fini){
      nb=cible.type==="f"?2:1;
      if(cible.type==="f"){bonus+=4;detail+=" Bonus famille +4.";}
      if(cible.type==="g"){p=6+Math.floor(Math.random()*5);bonus+=p;detail+=" Pourboire +"+p+" !";}
    }
    g+=bonus;
    jeu.gain+=g;etat.p+=g;
    p=SL[loc(s)];
    flotte("+"+g,p[0],p[1]-60*p[2],bonus?"#f7dc5b":"#fff6a8",Math.round(Math.random()*10-5));
    reaction(s,!!bonus);
    if(bonus&&cible.type==="g"){etincelles(cible.x,300,6,"#f7c531");sonPourboire();}else sonVente();
    if(fini){
      jeu.serv+=nb;avant=etoiles();etat.sv+=nb;
      cible.mood="ok";sortir(cible);
      if(etoiles()>avant)etoileGagnee();
    }else{majBulle(cible);cible.reste=Math.min(cible.total,cible.reste+3000);}
    sauver();
    msg((auto?"Bzzz a servi un visiteur : +":fini?"Servi ! +":"Un produit de servi ! +")+g+(g>1?" pots.":" pot.")+detail);
    scores();return true;
  }
  function aider(){
    var l=foule.filter(function(v){return v.st==="wait";}).sort(function(a,b){return a.reste-b.reste;}),i,j,s;
    for(i=0;i<l.length;i++)for(j=0;j<l[i].want.length;j++){s=slotDe(l[i].want[j]);if(s>=0){servir(s,true);return;}}
  }
  /* petits événements de la journée : coup de foule, ou pluie de flocons (+1 pot par vente) */
  function pluieFX(on){
    var i,h="";
    if(pluieG){if(pluieG.parentNode)pluieG.parentNode.removeChild(pluieG);pluieG=null;}
    if(!on||reduit)return;
    for(i=0;i<30;i++)h+='<circle class="mc-chute" cx="'+((i*71)%640+6)+'" cy="-8" r="'+(2.4+(i%3)*.9).toFixed(1)+'" fill="#fff" stroke="rgba(90,140,200,.7)" stroke-width="1" style="animation-duration:'+(2.2+(i%5)*.45).toFixed(2)+'s;animation-delay:-'+((i*.37)%3).toFixed(2)+'s"/>';
    pluieG=document.createElementNS(NS,"g");pluieG.innerHTML=h;$("mc-fx").appendChild(pluieG);
  }
  function declencher(ev){
    var i;
    if(ev.k==="foule"){
      jeu.rush=9000;banniere("Coup de foule !");msg("Coup de foule sur la place : les visiteurs affluent, garde ton calme !");
      for(i=0;i<2;i++)pose();
      jeu.proch=900;
    }else{
      jeu.pluie=10000;banniere("Pluie de flocons : +1 pot par vente");msg("Une pluie de flocons se met à tomber : chaque vente rapporte un pot en plus !");pluieFX(true);
    }
  }
  function avancer(dt,now){
    var i,e;
    for(i=0;i<foule.length;i++)bouger(foule[i],dt,now);
    if(jeu){
      jeu.ecoule+=dt;
      if(!etat.dt)jeu.reste-=dt;
      if(!etat.dt&&jeu.ev&&jeu.ecoule>=jeu.ev.at){e=jeu.ev;jeu.ev=null;declencher(e);}
      if(jeu.rush>0)jeu.rush-=dt;
      if(jeu.pluie>0){jeu.pluie-=dt;if(jeu.pluie<=0){pluieFX(false);msg("La pluie de flocons s’arrête.");}}
      jeu.proch-=dt;
      if((etat.dt||jeu.reste>3000)&&jeu.proch<=0){
        if(!etat.dt||attendants()<3)pose();
        jeu.proch=etat.dt?3200+Math.random()*2400:Math.max(1100,2600-etat.j*140)*(.8+Math.random()*.4)/(jeu.rush>0?2.4:1);
      }
      if(etat.de.bzzz){jeu.aide-=dt;if(jeu.aide<=0){jeu.aide=6000;aider();}}
      if(amb){jeu.cl-=dt;if(jeu.cl<=0){jeu.cl=11000+Math.random()*9000;cloche(659,0,.014,2);}}
      if(!etat.dt&&jeu.reste<=0)fin();
      else{jeu.sc+=dt;if(jeu.sc>200){jeu.sc=0;scores();}}
    }
    majV();
  }
  function boucle(now){
    var dt;
    raf=0;dt=Math.min(100,now-dernier);dernier=now;
    avancer(dt,now);
    if(jeu||foule.length)raf=requestAnimationFrame(boucle);
  }
  function demarrerBoucle(){if(!raf&&actif()&&!document.hidden){dernier=performance.now();raf=requestAnimationFrame(boucle);}}
  function lumieres(on){SV.classList.toggle("mc-ouvert",!!on);}
  function fin(){
    var b=jeu,jr=etat.j,rec=false,txt;
    if(!b)return;
    jeu=null;
    foule.forEach(function(v){if(v.st!=="out"){v.mood="ok";sortir(v);}});
    pluieFX(false);
    if(!b.dt||b.serv>0)etat.j++;
    if(!b.dt&&b.serv>0&&b.serv>(etat.rec|0)){etat.rec=b.serv;rec=true;}
    sauver();ambiance(false);sonFerme();
    if(rec&&etat.de.feux)feux();
    txt="Jour "+jr+" terminé : "+b.serv+" visiteur"+s1(b.serv)+" servi"+s1(b.serv)+(b.dt?"":", "+b.manq+" reparti"+s1(b.manq)+" déçu"+s1(b.manq))+", +"+b.gain+(b.gain>1?" pots.":" pot.")
      +(rec?" Nouveau record !"+(etat.de.feux&&!reduit?" Feux d’artifice !":""):"")+(b.etoile?" Une étoile de plus pour ton marché !":"")+(b.dt&&!b.serv?" (Sans visiteur servi, la journée ne compte pas.)":"")+" Construis, améliore ou décore, puis rouvre.";
    msg(txt);
    if(b.etoile&&window.abeilleReussite)abeilleReussite();
    refaire();
    /* le décor est reconstruit « allumé », puis les lumières s’adoucissent doucement */
    requestAnimationFrame(function(){requestAnimationFrame(function(){if(!jeu)lumieres(false);});});
    demarrerBoucle();
  }
  function lancer(){
    var cl;
    if(jeu)return;
    if(!nbCh(etat.cp)){msg("Construis d’abord un chalet sur cette place.");return;}
    dep=null;
    jeu={reste:etat.dt?1:DUREE,dt:etat.dt,proch:600,serv:0,manq:0,gain:0,aide:6000,ecoule:0,rush:0,pluie:0,cl:9000,etoile:false,sc:0,
      ev:(!etat.dt&&Math.random()<.85)?{k:Math.random()<.5?"foule":"pluie",at:9000+Math.random()*16000}:null};
    lumieres(true);sonOuvre();ambiance(true);
    /* boîte aux lettres du Père Noël : une seule fois par journée (le mode détente sans visiteur servi ne fait pas avancer le jour, donc ne redonne rien) */
    cl=etat.de.boite&&etat.bl!==etat.j;
    if(cl){etat.p+=BOITE_POTS;etat.bl=etat.j;sauver();flotte("+"+BOITE_POTS,428,296,"#f7dc5b");sonPourboire();scene();}
    msg((etat.dt?"Le marché est ouvert, sans chrono. Sers à ton rythme et ferme quand tu veux.":"Le marché est ouvert ! Touche le chalet qui vend ce que demande le visiteur (ou la touche 1 à 6).")+(cl?" Le Père Noël a laissé "+BOITE_POTS+" pots dans la boîte aux lettres.":""));
    panneau();demarrerBoucle();
  }
  /* ----- clins d’œil cachés ----- */
  function clinEtoile(){
    var S=lireSapin(),cy=290-(S.t-1)*34-74+4,x=320,y=340+.72*(cy-352),me;
    etincelles(x,y,12,"#f7dc5b");cloche(1568,0,.03,1.2);cloche(2093,.12,.025,1.4);
    if(etat.cj===etat.j){msg("Le sapin scintille. Il a déjà donné sa surprise pour aujourd’hui.");return;}
    if(cadeau)return;
    msg("Une étoile filante a laissé un petit pot doré au pied du sapin !");
    cadeau=document.createElementNS(NS,"g");me=cadeau;
    me.setAttribute("class","mc-cad");me.setAttribute("tabindex","0");me.setAttribute("role","button");me.setAttribute("aria-label","Petit pot doré au pied du sapin : le ramasser");
    me.setAttribute("pointer-events","all");me.setAttribute("transform","translate(386 336)");
    me.innerHTML='<g class="mc-bondit"><circle r="22" fill="rgba(247,220,91,.35)"/><g transform="scale(.95)">'+ICO.miel()+'</g><polygon points="'+etoile5(12,-14,5,2.2)+'"'+si("#fff6a8",1.2)+'/></g>';
    $("mc-fx").appendChild(me);
    setTimeout(function(){if(cadeau===me){if(me.parentNode)me.parentNode.removeChild(me);cadeau=null;}},12000);
  }
  function prendreCadeau(){
    var me=cadeau;if(!me)return;
    cadeau=null;if(me.parentNode)me.parentNode.removeChild(me);
    etat.p+=5;etat.cj=etat.j;sauver();flotte("+5",386,312,"#f7dc5b");etincelles(386,330,8,"#f7c531");sonPourboire();
    msg("Un pot de miel doré : +5 pots. Merci, étoile du sapin !");scores();panneau();
  }
  /* le traîneau du Père Noël (tiré par l’abeille et la coccinelle du site en bonnet de Noël, traîneau, sac) passe devant la lune, de droite à gauche */
  function bonnet(cx,cy,r){
    var y=cy-r*.75;
    return '<path d="M'+(cx-r*.9)+' '+y+'Q'+(cx-r*.7)+' '+(y-r*1.6)+' '+(cx+r*.1)+' '+(y-r*2)+'Q'+(cx+r*.1)+' '+(y-r)+' '+(cx+r*.7)+' '+y+'Z"'+si("#e8352b",1.5)+'/>'
      +'<rect x="'+(cx-r*1.1)+'" y="'+(y-r*.35)+'" width="'+(r*2.1)+'" height="'+(r*.8)+'" rx="'+(r*.4)+'"'+si("#f3f4e7",1.3)+'/><circle cx="'+(cx+r*.1)+'" cy="'+(y-r*2)+'" r="'+(r*.42)+'"'+si("#f3f4e7",1.2)+'/>';
  }
  function trainSvg(){
  var P=window.POLLEN||{},ab=P.orig,co=P.coccinelle;
  return '<g transform="scale(.85)"><path d="M44 -6H8" stroke="'+INK+'" stroke-width="1.2"/>'
    +'<path d="M44 -2Q44 -18 58 -18H86Q92 -18 92 -10Q92 2 78 2H48Z"'+si("#e8352b",2)+'/><path d="M40 7H94Q101 7 101 -1" stroke="'+INK+'" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
    +'<circle cx="74" cy="-22" r="9"'+si("#8a5a38",2)+'/><circle cx="60" cy="-22" r="5"'+si("#f3c9a0",1.6)+'/><path d="M55.5 -24Q58 -33 66 -29Q65 -25 64 -23Z"'+si("#e8352b",1.5)+'/>'
    +'<path d="M30 -5H8" stroke="'+INK+'" stroke-width="1.2"/>'
    /* à l’avant, l’abeille du site ; derrière, la coccinelle du site (mêmes images que la transition et le sapin) : toutes deux coiffées d’un bonnet de Noël ; elles regardent vers la gauche, dans le sens du vol */
    +(ab?'<image href="'+ab+'" x="-28" y="-22" width="36" height="27.4"/>'+bonnet(-19,-7.5,5):'<g transform="translate(-2 -8) scale(.75)">'+abeilleVec()+bonnet(-11,1,6)+'</g>')
    +(co?'<image href="'+co+'" x="10" y="-20" width="36" height="27.4"/>'+bonnet(19,-5.5,5)
      :'<g transform="translate(30 -4)"><path d="M-11 3Q-11 -11 2 -11Q15 -11 15 3Z"'+si("#e8352b",2)+'/><circle cx="-13" cy="0" r="5.2"'+si("#2b2416",1.8)+'/>'+bonnet(-13,0,5.2)+'</g>')
    +'</g>';
  }
  function clinLune(){
    var g;
    if(traineau)return;
    g=document.createElementNS(NS,"g");g.setAttribute("class","mc-trn");g.innerHTML=trainSvg();traineau=g;$("mc-fx").appendChild(g);
    cloche(1318,0,.02,.6);cloche(1568,.15,.02,.6);cloche(1318,.3,.02,.6);cloche(1568,.45,.02,.8);
    msg("Chut… tu as vu ? Un traîneau, tiré par une abeille et une coccinelle en bonnet de Noël, passe devant la lune.");
    setTimeout(function(){if(g.parentNode)g.parentNode.removeChild(g);if(traineau===g)traineau=null;},reduit?2800:7400);
  }
  /* ----- Bzzz se pose sur un chalet (ou un lampadaire) de temps en temps ; un clic dessus fait un petit bzzz ----- */
  var B={tm:0,v:false,x:0,y:0,dir:1,poseTm:0};
  function cibles(){
    var l=[[16,78],[624,78]],ep=epaisseur(),b=etat.cp*NSL,i,p;
    for(i=0;i<NSL;i++)if(etat.ch[b+i]){p=SL[i];l.push([p[0],p[1]-(100+ep*11)*p[2]-11]);}
    return l;
  }
  function planAbeille(ms){clearTimeout(B.tm);B.tm=setTimeout(visite,ms);}
  function posAbeille(x,y,d){var el=$("mc-b");el.style.transition=d?"transform "+d+"s cubic-bezier(.45,.05,.3,1)":"none";el.style.transform="translate("+x+"px,"+y+"px)";}
  function visite(){
    var el=$("mc-b"),c,cib,dir,d=reduit?0:2.6;
    if(!actif())return;
    if(document.hidden||B.v){planAbeille(6000);return;}
    cib=cibles();c=cib[Math.floor(Math.random()*cib.length)];
    dir=Math.random()<.5?1:-1;B.dir=dir;B.v=true;B.x=c[0];B.y=c[1];
    $("mc-b-flip").setAttribute("transform",dir>0?"scale(-1 1)":"scale(1 1)");
    $("mc-b-bob").innerHTML=abeilleMarkup();
    posAbeille(dir<0?690:-50,20+Math.random()*50,0);
    el.style.visibility="visible";el.classList.remove("mc-pose");el.classList.add("mc-vol");
    void el.getBoundingClientRect();
    posAbeille(c[0],c[1],d);
    B.tm=setTimeout(function(){
      el.classList.remove("mc-vol");el.classList.add("mc-pose");
      el.setAttribute("tabindex","0");el.setAttribute("role","button");el.setAttribute("aria-label","Bzzz s’est posé ici : le toucher");el.removeAttribute("aria-hidden");
      B.tm=setTimeout(decolle,(reduit?4000:6500)+Math.random()*3500);
    },d*1000+60);
  }
  function decolle(){
    var el=$("mc-b"),d=reduit?0:2.3;
    el.removeAttribute("tabindex");el.removeAttribute("role");el.removeAttribute("aria-label");el.setAttribute("aria-hidden","true");
    el.classList.remove("mc-pose");el.classList.add("mc-vol");
    posAbeille(B.dir>0?700:-60,B.y-40,d);
    B.tm=setTimeout(function(){cacherAbeille();if(actif())planAbeille(14000+Math.random()*14000);},d*1000+80);
  }
  function cacherAbeille(){var el=$("mc-b");el.style.visibility="hidden";el.classList.remove("mc-vol","mc-pose","mc-sec");el.removeAttribute("tabindex");el.removeAttribute("role");el.removeAttribute("aria-label");el.setAttribute("aria-hidden","true");B.v=false;}
  function clicAbeille(){
    var el=$("mc-b");if(!B.v)return;
    sonBzzz();flotte("Bzzz !",B.x,B.y-22,"#f7dc5b");
    el.classList.remove("mc-sec");void el.getBoundingClientRect();el.classList.add("mc-sec");
    clearTimeout(B.poseTm);B.poseTm=setTimeout(function(){el.classList.remove("mc-sec");},500);
  }
  /* ----- commandes ----- */
  $("mc-go").addEventListener("click",function(){if(jeu){if(etat.dt)fin();}else lancer();});
  $("mc-detente").addEventListener("click",function(){
    if(jeu)return;
    etat.dt=!etat.dt;sauver();
    msg(etat.dt?"Mode détente : pas de chrono, personne ne s’impatiente. Tu fermes le marché quand tu veux.":"Mode détente désactivé : retour aux journées de 40 secondes.");
    scores();
  });
  $("mc-son").addEventListener("click",function(){
    etat.so=!etat.so;sauver();
    if(etat.so){if(ac()){cloche(784,0,.04,1);cloche(988,.18,.04,1.2);if(jeu)ambiance(true);}}
    else ambiance(false);
    scores();
  });
  $("mc-chalets").addEventListener("click",function(e){
    var bt=e.target.closest("button[data-a]"),a,s,l,c,pr,t;if(!bt)return;
    a=bt.getAttribute("data-a");
    if(a==="c"){dep=null;msg("Déplacement annulé.");refaire();return;}
    if(jeu)return;
    s=+bt.getAttribute("data-s");
    if(a==="b"){t=bt.getAttribute("data-t");l=libre();if(l<0||!CH[t]||!debloque(t)||etat.p<CH[t].prix||slotDe(t)>=0)return;etat.p-=CH[t].prix;etat.ch[l]={t:t,r:loc(l)%4,n:1};msg(CH[t].n+" : le chalet n°"+(loc(l)+1)+" est construit.");}
    else if(a==="u"){c=etat.ch[s];pr=c&&c.n<3?20+c.n*20:0;if(!pr||etat.p<pr)return;etat.p-=pr;c.n++;msg("Chalet n°"+(loc(s)+1)+" amélioré : il rapporte plus par vente.");}
    else if(a==="r"&&etat.ch[s])etat.ch[s].r=(etat.ch[s].r+1)%4;
    else if(a==="m"&&etat.ch[s]){
      if(dep===s){dep=null;msg("Déplacement annulé.");}
      else{dep=s;msg("Touche, dans la scène, l’emplacement où poser « "+CH[etat.ch[s].t].n+" » (libre : il s’installe ; occupé : les deux chalets s’échangent). Tu peux d’abord changer de place avec les boutons au-dessus de la scène.");}
      refaire();return;
    }
    else if(a==="x"&&etat.ch[s]){t=etat.ch[s].t;if(dep===s)dep=null;etat.p+=Math.floor(CH[t].prix/2);delete etat.ch[s];msg(CH[t].n+" : le chalet est démoli, l’emplacement n°"+(loc(s)+1)+" est libre.");}
    sauver();refaire();
  });
  $("mc-places").addEventListener("click",function(e){
    var bt=e.target.closest("button[data-a]"),a;if(!bt||jeu)return;
    a=bt.getAttribute("data-a");
    if(a==="go")aller(+bt.getAttribute("data-p"));
    else if(a==="buy")acheterPlace();
  });
  $("mc-nav").addEventListener("click",function(e){
    var bt=e.target.closest("button[data-p]"),p,t;if(!bt||bt.disabled||jeu)return;
    p=+bt.getAttribute("data-p");
    if(p<etat.pl)aller(p);
    else if(p===etat.pl){
      ONGLET("places",false);msg("Place "+(p+1)+" : "+PL[p].n+", "+PL[p].p+" pots. Débloque-la dans l’onglet Places.");
      t=$("mc-t-places");if(t&&t.scrollIntoView)t.scrollIntoView({block:"nearest",behavior:reduit?"auto":"smooth"});
    }
  });
  $("mc-deco").addEventListener("click",function(e){
    var bt=e.target.closest("button[data-a=d]"),d;if(!bt||jeu)return;
    d=DECO[bt.getAttribute("data-k")];if(!d||etat.de[bt.getAttribute("data-k")]||etat.p<d.p)return;
    etat.p-=d.p;etat.de[bt.getAttribute("data-k")]=true;msg(d.n.split(" (")[0]+" : installé !");sauver();refaire();
  });
  function agir(t){
    var c;if(!t||!t.closest)return;
    if(dep!==null&&!jeu&&(c=t.closest(".mc-ch,.mc-vide"))){poser(+c.getAttribute("data-s"));return;}
    if((c=t.closest(".mc-ch")))servir(+c.getAttribute("data-s"));
    else if(t.closest(".mc-cad"))prendreCadeau();
    else if(t.closest(".mc-star"))clinEtoile();
    else if(t.closest(".mc-lune"))clinLune();
    else if(t.closest(".mc-b"))clicAbeille();
  }
  SV.addEventListener("click",function(e){agir(e.target);});
  SV.addEventListener("keydown",function(e){
    if((e.key==="Enter"||e.key===" ")&&e.target.closest&&e.target.closest(".mc-ch,.mc-vide,.mc-cad,.mc-star,.mc-lune,.mc-b")){e.preventDefault();agir(e.target);}
  });
  document.addEventListener("keydown",function(e){
    if(!actif()||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==="Escape"&&dep!==null&&!jeu){dep=null;msg("Déplacement annulé.");refaire();return;}
    if(!jeu||!/^[1-6]$/.test(e.key))return;
    servir(etat.cp*NSL+(+e.key-1));
  });
  $("mc-recom").addEventListener("click",function(){
    var bt=$("mc-recom"),dt=etat.dt,so=etat.so;
    if(!confirme){confirme=setTimeout(function(){confirme=0;bt.textContent="Recommencer";},3500);bt.textContent="Sûr ? Reclique pour tout effacer";return;}
    clearTimeout(confirme);confirme=0;bt.textContent="Recommencer";
    jeu=null;ambiance(false);pluieFX(false);lumieres(false);
    foule.forEach(function(v){if(v.el.parentNode)v.el.parentNode.removeChild(v.el);});foule=[];
    etat={p:80,j:1,ch:{},de:{},sv:0,dt:dt,so:so,rec:0,cj:0,bl:0,pl:1,cp:0};dep=null;sauver();msg("Nouvelle place, tout est à construire.");refaire();
  });
  /* ----- entrée / sortie de la page (la case n’existe qu’à partir du 5 décembre, minuit) ----- */
  function pause(){
    if(raf){cancelAnimationFrame(raf);raf=0;}
    clearTimeout(B.tm);cacherAbeille();
    if(AC&&AC.state==="running"&&AC.suspend)AC.suspend().catch(function(){});
  }
  function reprendre(){
    if(AC&&AC.state==="suspended"&&etat.so&&AC.resume)AC.resume().catch(function(){});
    demarrerBoucle();
    if(!B.v)planAbeille(3500+Math.random()*3500);
  }
  function entrer(){
    if(!actif()){pause();return;}
    if(!window.caseOuverte)return;
    window.caseOuverte(5).then(function(o){
      if(!actif())return;
      if(!o){location.hash="#a-venir";return;}
      refaire();lumieres(!!jeu);reprendre();
      if(jeu)msg("Reprise du marché.");
      else if(!$("mc-msg").textContent)msg("Bienvenue sur la place du marché ! Construis tes chalets, puis ouvre le marché.");
    });
  }
  window.addEventListener("hashchange",entrer);
  document.addEventListener("visibilitychange",function(){if(document.hidden)pause();else if(actif())reprendre();});
  SV.setAttribute("viewBox","0 0 640 380");SV.style.setProperty("--ink",INK);
  SV.innerHTML='<defs id="mc-defs"></defs><g id="mc-fixe"></g>'
    +'<g id="mc-b" class="mc-b" pointer-events="all" aria-hidden="true" style="visibility:hidden"><g id="mc-b-flip"><g id="mc-b-bob" class="mc-b-bob"></g></g><circle r="22" fill="transparent"/></g>'
    +'<g id="mc-vis" pointer-events="none" aria-hidden="true"></g><g id="mc-fx" pointer-events="none"></g>';
  refaire();entrer();
})();
