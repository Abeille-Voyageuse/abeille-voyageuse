/* Case 24 : « Le carnet de Côme ». Une énigme courte avant chaque ligne. */
(function(){
  var sec=document.getElementById("carnet");if(!sec)return;
  var q=function(s){return sec.querySelector(s);},scene=q(".en-scene"),txt=q(".en-texte"),qui=q(".en-qui"),vh=q(".en-vh"),suite=q(".en-suite"),dia=q(".en-dialogue"),
    bzzz=q(".en-bzzz"),come=q(".ca-come"),ferme=q(".ca-ferme"),cadre=q(".ca-cadre"),image=q(".ca-fond"),pages=sec.querySelectorAll(".ca-page"),zone=q(".ca-zone"),choix=q(".ca-choix"),btnSon=q(".en-son"),
    CLE="enquete-24-carnet",S={e:0,n:0,lu:false},son=true,ac=null,tim=null,plein="",file=[],apres=null,pret=false;
  try{S=JSON.parse(localStorage.getItem(CLE))||S;son=localStorage.getItem("enquete-21-son")!=="0";}catch(e){}
  function sauver(){try{localStorage.setItem(CLE,JSON.stringify(S));}catch(e){}}
  function ici(){return location.hash==="#carnet";}

  /* titre, ce qu’il a cassé, ce qu’il devra faire, énigme, réponses acceptées, indice */
  var L=[
    ["Sa promesse","Il l’a trahie.","Ne plus mentir, et tenir aussi les petites.",
      "On me donne sans rien payer, on me tient sans les mains, et me briser coûte très cher. Qui suis-je ?",["promesse","unepromesse","lapromesse"],"On dit « juré ! » en me faisant."],
    ["Sa confiance","Tout lui semble faux.","Répondre, même la dixième fois, sans s’énerver.",
      "Remets les lettres dans l’ordre : N I F C O A C E N",["confiance","laconfiance"],"Ça commence par CONF…"],
    ["Sa sécurité","Il a été violent, avec ses gestes et avec ses mots.","Plus jamais. Et se faire aider, sans attendre qu’elle le demande.",
      "Message codé : chaque lettre a avancé d’une place dans l’alphabet. Que veut dire B C S J ?",["abri","unabri","labri"],"B devient A, C devient B…"],
    ["Son droit d’avoir mal","Il lui a reproché d’avoir de la peine.","Écouter sans se défendre.",
      "Je coule sans être une rivière, je suis salée sans être la mer. Qui suis-je ?",["larme","larmes","unelarme","lalarme","leslarmes","deslarmes"],"Je nais au coin de l’œil."],
    ["Sa place","Elle s’est sentie secondaire, seulement utile.","Proposer, organiser, venir.",
      "Dans une course, tu doubles la personne qui est deuxième. À quelle place es-tu ?",["2","2e","2eme","deux","deuxieme","secondeplace","deuxiemeplace"],"Tu prends sa place, pas celle d’avant."],
    ["Ses efforts","Il disait qu’elle n’en faisait pas assez.","Voir ce qu’elle fait, et faire sa part d’abord.",
      "Un escargot grimpe un mur de 10 mètres. Le jour, il monte de 3 mètres ; la nuit, il glisse de 2. Quel jour arrive-t-il en haut ?",["8","huit","le8","le8e","le8eme","huitieme","lehuitieme","jour8","le8emejour","lehuitiemejour"],"Une fois en haut, il ne glisse plus."],
    ["Son nom","Il l’a fait passer pour la méchante.","Assumer ce qu’il a fait, et raconter beaucoup plus les bons moments.",
      "Il est à toi, mais les autres s’en servent bien plus que toi. Qu’est-ce que c’est ?",["nom","lenom","sonnom","monnom","tonnom","prenom","leprenom","monprenom","tonprenom"],"On te le donne à ta naissance."],
    ["Son étincelle","Elle s’est éteinte à force d’être abîmée.","Il ne peut pas la rallumer à sa place. Il peut ne plus jamais souffler dessus, et lui laisser toute la place de briller.",
      "Je suis minuscule, je ne dure qu’un instant, et pourtant je peux allumer un grand feu. Qui suis-je ?",["etincelle","uneetincelle","letincelle"],"Je jaillis quand on craque une allumette."]
  ];
  var N=L.length;
  /* [qui, texte, [[bouton, réponse, qui répond]…]] : les choix ne changent pas l’histoire */
  var INTRO=[["Narrateur","La maison de Côme. Le feu crépite. Le carnet attend sur le bureau."],["Côme","Vous pouvez vous asseoir. Le fauteuil avec le coussin abeille… personne ne s’en sert."],["Bzzz","Je préfère rester en vol. Quand je suis nerveuse, mes pattes font n’importe quoi."],["Bzzz","Et toi, Inès, comment tu te sens ?",[["Curieuse.","La curiosité, c’est la meilleure amie d’une détective. Juste après moi."],["J’ai le cœur serré.","Alors on ira doucement. Ce carnet a attendu longtemps, il peut attendre que tu respires."],["Je ne sais pas trop.","C’est une réponse tout à fait acceptable. Moi, je ne sais même pas où poser mes antennes."]]],["Côme","Je l’ai écrit pendant longtemps. Une ligne chaque fois que j’entendais quelque chose se casser."],["Bzzz","Des objets ?"],["Côme","Non. Les choses les plus fragiles ne font pas de bruit sur le plancher."],["Côme","Ton père est là. Il écoute."],["Bzzz","Qu’il écoute, alors. Et qu’il n’interrompe pas."],["Bzzz","Inès, si c’est trop, qu’est-ce qu’on fait ?",[["On fait une pause.","Voilà. Le carnet ne bougera pas, je le surveille."],["On continue ensemble.","Ensemble. J’aime beaucoup ce mot."],["On mange du miel.","Inès, tu parles enfin ma langue."]]],["Côme","Lis-le, toi. Moi, ma voix tremble."],["Bzzz","D’accord. Inès, reste près de moi."]],
    DESSINS=[["Bzzz","Des abeilles, des fleurs, les toits de Legami City… Il dessinait tout ça."],["Bzzz","Regarde cette abeille. Elle a de très belles ailes. On dirait quelqu’un que je connais."],["Bzzz","Quel dessin tu préfères ?",[["L’abeille.","Excellent choix. Totalement objectif."],["Les fleurs.","Elles ont été dessinées avec patience. Chaque pétale a son ombre."],["La longue-vue.","Pour voir loin… ou pour guetter quelqu’un qui doit rentrer."]]],["Côme","Au début, je ne dessinais que de jolies choses."],["Bzzz","Et après ?"],["Côme","Après, j’ai eu besoin d’écrire."]],
    VIDE=[["Bzzz","Des pages vides ? Non… regarde. Les mots se cachent sous les plumes."],["Côme","Je les ai couvertes. Certaines sont difficiles à voir."],["Bzzz","On ne les découvrira pas toutes d’un coup. Une énigme, une ligne. Prête ?",[["Prête.","Alors antennes dressées !"],["Pas tout à fait.","Prends ton temps. Je fais trois petits tours en attendant."],["Avec toi, oui.","…Ne dis pas des choses comme ça, je vais mouiller la page."]]]],
    APRES=[[["Côme","Il en faisait beaucoup, des promesses."],["Bzzz","Inès, à quoi on reconnaît une promesse tenue ?",[["Aux actes.","Oui. Les mots ouvrent la porte, les actes restent dans la maison."],["Au temps.","Un jour, puis un autre, puis encore un autre. Ça ne se fait pas en un bouquet."],["Elle n’a pas besoin d’être répétée.","Voilà. Quand elle est vraie, on la voit."]]]],[["Bzzz","La confiance, c’est comme la cire d’une alvéole. C’est long à fabriquer."],["Bzzz","Et quand on ne sait plus quoi croire ?",[["On a le droit de douter.","Oui. Douter n’est pas être méchante. C’est se protéger."],["On regarde ce qui se passe.","Regarder, sans se presser. Une bonne détective fait comme ça."],["On pose la question.","Et la personne en face doit répondre calmement. Même la dixième fois."]]]],[["Bzzz","…Celle-là, je ne ferai pas de blague dessus."],["Côme","Personne ne devrait avoir peur de quelqu’un qui dit l’aimer."],["Bzzz","Inès, et quand on a peur ?",[["On se met à l’abri.","Tout de suite. Avant les explications et les excuses."],["On en parle à quelqu’un.","Oui. À quelqu’un de confiance. Porter ça toute seule, c’est trop lourd."],["On n’a pas à l’excuser.","Non. Jamais. Même quand des excuses arrivent ensuite."]]]],[["Bzzz","Avoir mal après avoir été blessée, ce n’est pas un défaut."],["Côme","Une larme n’est pas une attaque."],["Bzzz","Qu’est-ce qui aide, quand la peine revient ?",[["Qu’on m’écoute.","Écouter, sans préparer sa défense. C’est tout un art."],["Être tranquille un moment.","Alors le silence aussi a le droit d’exister."],["Un câlin, si je le veux.","« Si je le veux » : les quatre mots importants."]]]],[["Bzzz","Secondaire ? Dans une ruche, je ne laisserais personne dire ça."],["Bzzz","Se sentir aimée, ça ressemble à quoi ?",[["À une invitation.","« Viens, j’ai pensé à toi. » C’est simple, et ça change une journée."],["À de petites attentions.","Un chocolat chaud sans qu’on le demande, par exemple."],["À une présence.","Être là. Vraiment là, pas juste dans la même pièce."]]]],[["Côme","Elle essayait encore. Il regardait ce qui manquait."],["Bzzz","Inès, est-ce qu’on doit toujours en faire plus ?",[["Non.","Non. Une fleur qu’on tire ne pousse pas plus vite, elle se déracine."],["Chacun sa part.","Et la sienne, à lui, est grande."],["On a le droit de se reposer.","Repos accordé. Signé : Bzzz, inspectrice des siestes."]]]],[["Bzzz","La méchante de l’histoire… Une histoire racontée à moitié, ce n’est pas une histoire."],["Bzzz","Et toi, les bons moments, tu as envie de les entendre ?",[["Oui, s’ils sont vrais.","Vrais, et racontés sans rien demander en échange."],["Pas tout de suite.","C’est d’accord. Ils sauront attendre."],["Après les excuses.","D’abord assumer. Ensuite seulement, les souvenirs."]]]],[["Bzzz","Une étincelle, ça ne se commande pas."],["Côme","Moi, je l’ai vue briller. C’est pour ça que j’étais si en colère."],["Bzzz","Qu’est-ce qui te fait briller, toi ?",[["Rire.","Alors j’ai une réserve d’énigmes très mauvaises rien que pour toi."],["Les gens qui m’aiment bien.","Garde-les tout près. Tu en comptes au moins un à rayures."],["Je suis en train de le retrouver.","Alors cherche à ton rythme. C’est ton enquête."]]]]],
    FIN=[["Côme","C’était la dernière ligne."],["Bzzz","Côme… tu voulais le faire payer."],["Côme","Oui. J’ai vidé une boutique, j’ai bloqué un métro. Ça n’a rien réparé."],["Bzzz","Il faudra quand même rendre ses framboises à Trévor."],["Côme","…J’irai demain."],["Bzzz","Inès, qu’est-ce qu’on dit à Côme ?",[["Merci d’avoir regardé.","Je n’ai pas l’habitude qu’on me remercie. …Ça fait bizarre.","Côme"],["Tu n’as plus à surveiller seul.","Alors je vais apprendre à dormir.","Côme"],["Excuse-toi pour le métro.","C’est juste. Pardon pour le métro. Et pour les sabliers.","Côme"]]],["Côme","Ce carnet ne demande pas qu’elle pardonne, ni qu’elle se dépêche, ni qu’elle reste."],["Côme","Inès, tu n’as rien à réparer. Tu peux regarder, à ton rythme."],["Côme","Et tu as le droit de fermer le carnet."]];
  function net(s){return s.normalize("NFD").replace(/[^a-z0-9]/gi,"").toLowerCase();}

  function note(f,d,v,type,dans,fin){
    if(!son||!ici())return;
    try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();
      var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+(dans||0);o.type=type;o.frequency.setValueAtTime(f,t);if(fin)o.frequency.exponentialRampToValueAtTime(fin,t+d);
      g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d);}catch(e){}
  }
  function carillon(){note(659,.5,.1,"sine");note(880,.7,.1,"sine",.18);}
  function fini(){clearInterval(tim);tim=null;txt.textContent=plein;bzzz.classList.remove("parle");come.classList.remove("parle");}
  function montre(){
    var l=file.shift(),c=l[2];choix.innerHTML="";parle(l[0],l[1]);
    suite.hidden=!!c||!file.length;
    if(c)return proposerChoix(c);
    /* sur la dernière réplique, le bouton d’action apparaît tout de suite */
    if(!file.length)agir();
  }
  function agir(){var f=apres;apres=null;if(f)f();}
  function parle(a,texte){
    var i=0;clearInterval(tim);tim=null;qui.textContent=a;dia.setAttribute("data-qui",a);plein=texte;vh.textContent=a+" : "+plein;txt.textContent="";
    bzzz.classList.toggle("parle",a==="Bzzz");come.classList.toggle("parle",a==="Côme");
    var voix={"Bzzz":560,"Côme":330}[a];
    if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return fini();
    tim=setInterval(function(){txt.textContent=plein.slice(0,++i);if(voix&&i%3===1)note(voix*(.94+Math.random()*.12),.07,.035,"square");if(i>=plein.length)fini();},28);
  }
  /* comme sur la terrasse : on peut essayer toutes les réponses */
  function proposerChoix(c){
    c.forEach(function(o){
      var b=bouton(o[0],function(){
        Array.prototype.forEach.call(choix.children,function(x){x.setAttribute("aria-pressed",x===b);});
        b.classList.add("lu");b.textContent="✓ "+o[0];
        parle(o[2]||"Bzzz",o[1]);suite.hidden=!file.length;
        if(!file.length)agir();
      },choix);
      b.setAttribute("aria-pressed","false");
    });
  }
  function dire(l,f){file=l.slice();apres=f||null;montre();}
  suite.addEventListener("click",function(){if(tim)return fini();if(file.length)montre();});
  function el(tag,cls,dans,t){var n=document.createElement(tag);if(cls)n.className=cls;if(t)n.textContent=t;dans.appendChild(n);return n;}
  function bouton(t,f,dans){var b=el("button","sd-btn",dans||zone,t);b.type="button";b.addEventListener("click",f);return b;}

  /* les lignes déjà découvertes sont écrites, les autres restent cachées sous des plumes */
  function ecrirePages(){
    [0,1].forEach(function(p){
      var page=pages[p];page.innerHTML="";
      el("p","ca-titre",page,p?"(suite)":"Ce qu’il devra réparer");
      for(var k=p*4;k<p*4+4;k++){
        var d=el("div","ca-ligne",page);
        if(k<S.n){el("b","",d,(k+1)+". "+L[k][0]);el("span","",d,L[k][1]);el("i","",d,L[k][2]);}
        else{d.classList.add("cachee");el("b","",d,(k+1)+".");el("span","ca-plumes",d,"🪶 🪶 🪶 🪶").setAttribute("aria-label","Ligne cachée sous des plumes");}
      }
    });
    cadre.setAttribute("data-page",S.n>4||(S.n===4&&!S.lu)?"2":"1");
  }
  function vue(v){
    scene.hidden=v!=="maison";cadre.hidden=v==="maison";
    if(v==="dessins"){image.src="img/carnet/page-1.webp";image.alt="Le carnet ouvert : des croquis d’abeille, de fleurs et d’une longue-vue";}
    if(v==="liste"){image.src="img/carnet/page-2.webp";image.alt="La double page suivante du carnet";}
    cadre.classList.toggle("dessins",v==="dessins");
  }

  function enigme(){
    var l=L[S.n],essais=0;zone.innerHTML="";ecrirePages();
    var f=el("form","ca-enigme",zone);
    el("p","ca-num",f,"Énigme "+(S.n+1)+" sur "+N);
    var lab=el("label","",f,l[3]);lab.htmlFor="ca-rep";
    var inp=el("input","",f);inp.id="ca-rep";inp.type="text";inp.autocomplete="off";inp.spellcheck=false;inp.placeholder="Ta réponse…";
    var rang=el("div","ca-boutons",f);
    el("button","sd-btn",rang,"Valider").type="submit";
    var aide=el("p","ca-aide",f);aide.setAttribute("role","status");
    var montrer=null;
    bouton("Un indice",function(){aide.textContent=l[5];proposer();},rang);
    /* après un indice ou deux erreurs, on peut découvrir la ligne : personne ne reste bloqué */
    function proposer(){if(!montrer)montrer=bouton("Chasser les plumes",trouve,rang);}
    f.addEventListener("submit",function(e){
      e.preventDefault();if(!inp.value.trim())return;
      if(l[4].indexOf(net(inp.value))>=0)return trouve();
      aide.textContent="Pas tout à fait… Essaie encore.";if(++essais>=2)proposer();
    });
  }
  function trouve(){S.n++;S.lu=true;sauver();carillon();lecture();}
  function lecture(){
    var k=S.n-1,l=L[k];zone.innerHTML="";ecrirePages();
    dire([["Bzzz",l[0]+". "+l[1]+" À réparer : "+l[2]]].concat(APRES[k]),function(){
      bouton(S.n<N?"Ligne suivante":"Dernière page",function(){
        fini();S.lu=false;choix.innerHTML="";
        if(S.n<N){sauver();ecrirePages();dire([["Bzzz","La suite est cachée sous les plumes. Aide-moi, Inès."]]);enigme();}
        else{S.e=3;sauver();preparer();}
      });
    });
  }
  function preparer(){
    clearInterval(tim);file=[];apres=null;suite.hidden=true;zone.innerHTML=choix.innerHTML="";
    var fin=q(".en-final");if(fin)fin.remove();
    bzzz.classList.add("vu");come.classList.add("vu");ferme.hidden=false;ferme.disabled=true;
    if(S.e===0){vue("maison");
      dire(INTRO,function(){
        ferme.disabled=false;bouton("Ouvrir le carnet",ouvrir);});
    }else if(S.e===1){vue("dessins");
      dire(DESSINS,function(){bouton("Tourner la page",tourner);});
    }else if(S.e===2){vue("liste");
      if(S.lu&&S.n>0)lecture();
      else if(S.n){dire([["Bzzz","On continue, Inès."]]);enigme();}
      else dire(VIDE,enigme);
    }else{vue("liste");S.lu=false;ecrirePages();cadre.setAttribute("data-page","2");
      dire(FIN,function(){
        bouton("Fermer le carnet",function(){S.e=4;sauver();preparer();generique();});
        bouton("Relire les lignes",relire);});
      if(S.e===4){file=[];apres=null;suite.hidden=true;zone.innerHTML=choix.innerHTML="";vue("maison");fini();cloture();}
    }
  }
  function relire(){cadre.setAttribute("data-page",cadre.getAttribute("data-page")==="1"?"2":"1");}
  /* ----- générique ----- */
  var MUSIQUE="audio/musique-credits.mp3",ecran=null,air=null,defile=null;
  var GENERIQUE=[
    ["h","L’Abeille Voyageuse"],["p","L’enquête de Bzzz"],
    ["h","La détective"],["p","Inès"],
    ["h","Son associée à rayures"],["p","Bzzz"],
    ["h","Le corbeau au carnet"],["p","Côme"],
    ["h","Celui qui écoute"],["p","Le père de Bzzz"],
    ["h","Avec la participation de"],["p","Trévor et son primeur"],["p","Gérard le pigeon"],["p","Augustin et son air préféré"],["p","Les treize princesses de Legami City"],
    ["h","Lieux de tournage"],["p","La station Villiers"],["p","Le métro pour Legami City"],["p","Le jardin et la rotonde"],["p","La terrasse aux deux chocolats chauds"],["p","La maison de Côme"],
    ["h","Aucune abeille"],["p","n’a été blessée pendant l’enquête."],["p","Une patte a été trempée dans du chocolat chaud."],
    ["h","Fait avec patience,"],["p","sincérité et tendresse."],
    ["h","Pour Inès"],["p","Joyeux Noël."]
  ];
  function arreter(){
    if(air){air.pause();air=null;}
    if(defile){defile.cancel();defile=null;}
    if(ecran){ecran.remove();ecran=null;}
  }
  function generique(){
    arreter();fini();
    ecran=el("div","ca-generique",sec);ecran.setAttribute("role","dialog");ecran.setAttribute("aria-label","Générique");
    var vue=el("div","ca-gvue",ecran),liste=el("div","ca-gliste",vue);
    GENERIQUE.forEach(function(g){el(g[0]==="h"?"h3":"p","",liste,g[1]);});
    var fermer=bouton("Passer le générique",arreter,ecran);
    fermer.focus();
    var calme=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
    function lancer(duree){
      if(!ecran||defile)return;
      if(calme||!liste.animate){vue.classList.add("fixe");return;}
      defile=liste.animate([{transform:"translateY("+vue.clientHeight+"px)"},{transform:"translateY("+(vue.clientHeight*.45-liste.offsetHeight)+"px)"}],{duration:duree*1000,easing:"linear",fill:"forwards"});
      defile.onfinish=function(){if(ecran)fermer.textContent="Fermer";};
    }
    if(!son)return lancer(45);
    /* le défilement suit la durée du morceau ; sans fichier, 45 secondes en silence */
    air=new Audio(MUSIQUE);
    air.addEventListener("loadedmetadata",function(){lancer(Math.min(300,Math.max(30,air.duration||45)));});
    air.addEventListener("error",function(){lancer(45);});
    var p=air.play();if(p&&p.catch)p.catch(function(){});
    setTimeout(function(){lancer(45);},2500);
  }
  function cloture(){
    qui.textContent="Narrateur";dia.setAttribute("data-qui","Narrateur");plein=txt.textContent=vh.textContent="Le carnet est refermé. Le reste ne s’écrit pas sur une page.";
    bouton("Voir le générique",generique);
    bouton("Rouvrir le carnet",function(){S.e=3;sauver();preparer();});
    bouton("Recommencer",function(){S={e:0,n:0,lu:false};sauver();preparer();});
    var a=el("a","sd-btn",zone,"Retour au calendrier");a.href="#a-venir";
  }
  function ouvrir(){if(S.e!==0)return;carillon();S.e=1;sauver();preparer();}
  function tourner(){
    carillon();cadre.classList.add("tourne");zone.innerHTML="";
    setTimeout(function(){S.e=2;sauver();preparer();},450);
    setTimeout(function(){cadre.classList.remove("tourne");},900);
  }
  ferme.addEventListener("click",ouvrir);
  function majSon(){btnSon.textContent="Son : "+(son?"oui":"non");btnSon.setAttribute("aria-pressed",son);}
  btnSon.addEventListener("click",function(){son=!son;majSon();try{localStorage.setItem("enquete-21-son",son?"1":"0");}catch(e){}});
  function verifier(){
    if(!ici()){clearInterval(tim);arreter();return;}
    if(!window.caseOuverte)return;
    window.caseOuverte(24).then(function(o){if(!o){location.hash="#a-venir";return;}pret=true;preparer();});
  }
  /* après la fin de l’enquête, le retour au calendrier annonce le prochain rendez-vous */
  function annoncer(){
    if(document.querySelector(".ca-rdv"))return;
    var fond=el("div","ca-rdv",document.body),boite=el("div","",fond);
    boite.setAttribute("role","dialog");boite.setAttribute("aria-modal","true");boite.setAttribute("aria-labelledby","ca-rdv-texte");
    el("p","",boite,"Rendez-vous le 1er janvier").id="ca-rdv-texte";
    function fermer(){fond.remove();window.removeEventListener("hashchange",fermer);document.removeEventListener("keydown",touche);}
    function touche(e){if(e.key==="Escape")fermer();}
    bouton("D’accord",fermer,boite).focus();
    document.addEventListener("keydown",touche);
    setTimeout(function(){if(fond.isConnected)window.addEventListener("hashchange",fermer);},0);
  }
  var venaitDuCarnet=ici();
  window.addEventListener("hashchange",function(){
    if(venaitDuCarnet&&location.hash==="#a-venir"&&S.e>=3)annoncer();
    venaitDuCarnet=ici();
  });
  majSon();window.addEventListener("hashchange",verifier);verifier();
})();
