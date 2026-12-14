/* Case 15 : « Une histoire d’Inès », histoire à tiroirs. Les textes sont modifiables ci-dessous ; {H} = le héros choisi. */
(function(){
  var sec=document.getElementById("histoire");
  if(!sec)return;
  var Q=[
   {q:"Qui sera le héros de ton histoire ?",c:[
    ["BZZZ-","Il était une fois BZZZ-, avec un tiret. Un tiret qu’on redresse chaque matin, parce qu’il a tendance à pencher quand on doute. Et ce matin-là, il penchait beaucoup."],
    ["BZZZ","Il était une fois BZZZ, grande sœur, grande voyageuse et grande amatrice d’énigmes. Ses ailes avaient déjà fait mille allers-retours entre deux cœurs, et elles comptaient bien continuer."],
    ["Chuchuque","Il était une fois Chuchuque, tout rond et tout silencieux. On croyait qu’il n’avait rien à dire. En vérité, il gardait ses plus beaux mots au chaud pour le bon moment."],
    ["Olaf","Il était une fois Olaf, qui comptait tout sur ses doigts en bâton : les jours, les flocons, les câlins. Surtout les câlins, parce qu’il n’y en avait jamais assez."],
    ["Bop la coccinelle","Il était une fois Bop, minuscule coccinelle rouge vif à la petite voix. Elle avait sept points noirs, dont un qui changeait de place selon ses émotions. Ce matin-là, il était sur le bout de son nez : signe de grande curiosité."]]},
   {q:"Où se passe l’histoire ?",c:[
    ["Le Skeff, à Galway","Tout commença au Skeff, à Galway. Dehors, la pluie dansait sur Eyre Square. Dedans, ça sentait le bois ciré et les frites chaudes, un violon jouait dans un coin, et chaque table avait l’air de garder un secret."],
    ["Vancouver","Tout commença à Vancouver, là où les montagnes trempent leurs pieds dans l’océan. Les sapins sentaient la pluie, les hydravions ronronnaient dans le port et un raton laveur faisait semblant de ne rien voir."],
    ["Corona, le royaume de Raiponce","Tout commença à Corona, le royaume de Raiponce. Les fanions au soleil claquaient sur les places, le pain chaud embaumait les ruelles, et l’on préparait les lanternes pour le soir."]]},
   {q:"Quel problème faudra-t-il résoudre ?",c:[
    ["Les lumières éteintes","Soudain, pouf ! Plus une lampe, plus une guirlande, plus une lanterne. Noël approchait et tout était noir. Pour rallumer le monde, il fallait retrouver la toute première étincelle."],
    ["La chanson disparue","Soudain, plus personne ne se souvint de LA chanson, celle qui rendait tout le monde heureux. Il restait des « la la… euh » un peu tristes. Il fallait retrouver ses notes, une par une."],
    ["La lettre envolée","Soudain, un coup de vent emporta une lettre qui n’avait pas encore été lue. Une lettre très importante. Il fallait la rattraper avant la nuit."]]},
   {q:"Qui t’accompagne en route ?",c:[
    ["Jack le nounours","{H} ne pouvait pas partir sans Jack le nounours. Jack marchait lentement, réclamait une sieste tous les dix pas, mais offrait le meilleur endroit du monde où poser sa tête quand le courage manquait."],
    ["Carlos le poulpe","{H} emmena Carlos le poulpe. Huit bras, c’est pratique : un pour la carte, un pour le goûter, un pour se gratter la tête et cinq pour les câlins d’urgence."],
    ["Pascal le caméléon","{H} partit avec Pascal le caméléon. Il changeait de couleur pour passer inaperçu, sauf quand il était vexé : là, il devenait rouge et tout le monde le voyait."]]},
   {q:"Qu’emportes-tu dans ton sac ?",c:[
    ["Une boule à neige","Dans son sac, {H} avait glissé une boule à neige. Une secousse, et les flocons, au lieu de tomber, formèrent une petite flèche. « Par là ! » Il n’y avait plus qu’à suivre."],
    ["Une maison d’Amsterdam en céramique","Dans son sac, {H} avait glissé une maison d’Amsterdam en céramique. Dès qu’on approchait d’un indice, sa plus haute fenêtre s’allumait. Elle clignota, clignota… puis brilla très fort."],
    ["Une boîte à souvenirs","Dans son sac, {H} avait glissé une boîte à souvenirs. Au moment de renoncer, le couvercle se souleva et laissa échapper un rire d’autrefois, qui fila droit devant pour montrer le chemin."]]}
  ];
  var FINS=["Au bout du chemin, l’étincelle attendait, toute petite, au creux d’une main tendue. On souffla doucement dessus, et les lumières revinrent une à une, jusqu’à la dernière étoile.",
   "La dernière note se cachait dans un éclat de rire. Quand toutes furent réunies, la chanson revint, et même ceux qui chantaient faux la reprirent à tue-tête.",
   "La lettre s’était posée tout près, comme si elle attendait. {H} la déplia avec précaution. Elle disait : « Inès, même quand le vent m’emporte loin, c’est vers toi que je reviens. »"];
  var CALINS="Alors tout le monde se fit un câlin. Puis un deuxième, pour être sûr. Puis un énorme, tous ensemble, si chaud que la neige hésita à tomber. Et l’on raconte qu’ils y sont encore.";

  var $=function(c){return sec.querySelector("."+c);};
  var titre=$("hi-titre"),debut=$("hi-debut"),quiz=$("hi-quiz"),livre=$("hi-livre"),rep=[],i=0;
  function voir(x){[debut,quiz,livre].forEach(function(e){e.hidden=e!==x;});}
  function el(tag,texte,parent){var e=document.createElement(tag);e.textContent=texte;parent.appendChild(e);return e;}
  /* Statistiques : une histoire terminée = +1 pour chacun de ses choix (gardé sur cet appareil). */
  var CLE="histoire-stats",stats={};
  try{stats=JSON.parse(localStorage.getItem(CLE))||{};}catch(e){}
  var bloc=document.createElement("details");sec.appendChild(bloc);
  function afficherStats(){
    bloc.textContent="";
    el("summary","Les choix les plus et les moins faits",bloc);
    el("p","Histoires racontées : "+(stats.total||0),bloc);
    Q.forEach(function(q,n){
      el("h4",q.q,bloc);
      var ul=el("ul","",bloc);
      q.c.map(function(c){return [c[0],stats[n+":"+c[0]]||0];})
        .sort(function(a,b){return b[1]-a[1];})
        .forEach(function(x){el("li",x[0]+" : "+x[1]+" fois",ul);});
    });
  }
  function compter(){
    stats.total=(stats.total||0)+1;
    rep.forEach(function(k,n){var id=n+":"+Q[n].c[k][0];stats[id]=(stats[id]||0)+1;});
    try{localStorage.setItem(CLE,JSON.stringify(stats));}catch(e){}
    afficherStats();
  }
  afficherStats();
  function question(){
    var h=$("hi-question"),z=$("hi-choix");
    $("hi-num").textContent="Question "+(i+1)+" sur "+Q.length;
    h.textContent=Q[i].q;z.textContent="";
    Q[i].c.forEach(function(c,k){
      var b=el("button",c[0],z);b.type="button";b.className="sd-btn";
      b.onclick=function(){rep[i]=k;i++;if(i<Q.length)question();else raconter();};
    });
    voir(quiz);h.focus();
  }
  function raconter(){
    var nom=Q[0].c[rep[0]][0].replace(" la coccinelle",""),p=$("hi-pages");
    p.textContent="";
    var h=el("h3",titre.value.trim()||"La grande aventure avec "+nom,p);h.tabIndex=-1;
    el("p","Une histoire d’Inès",p).className="hi-auteure";
    Q.map(function(q,n){return q.c[rep[n]][1];}).concat(FINS[rep[2]],CALINS,"Fin.").forEach(function(t){
      el("p",t.split("{H}").join(nom),p);
    });
    compter();
    voir(livre);h.focus();
  }
  $("hi-go").onclick=function(){i=0;rep=[];question();};
  $("hi-retour").onclick=function(){if(i){i--;question();}else voir(debut);};
  $("hi-encore").onclick=function(){voir(debut);titre.focus();};

  function verifier(){
    if(location.hash!=="#histoire"||!window.caseOuverte)return;
    window.caseOuverte(15).then(function(o){if(!o&&location.hash==="#histoire")location.hash="#a-venir";});
  }
  window.addEventListener("hashchange",verifier);
  verifier();
})();
