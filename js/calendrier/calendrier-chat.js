/* Bulle de chat des parties à distance (rami). env : appel, code(), moi(), noms() */
window.creerChatRami=function(env){
  var appel=env.appel,style=document.createElement("style");document.head.appendChild(style);
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
  function bouton(txt,fn,cls){var b=el("button",cls,txt);b.type="button";b.onclick=fn;return b;}
  var VU="rami-chat-vu",msgs=[],chatCode="",ouvert=false,lecture=false,dernierVu=0,affiche="";
  /* Bulle flottante, puis page de chat (plein écran sur téléphone, fenêtre sur ordinateur).
     Placée dans <body> pour rester fixe à l’écran. */
  var chat=el("div","yz-chat yz-chat-rami"),bulle=bouton("",basculerChat,"yz-chat-bulle"),pastille=el("span","yz-chat-pastille"),
    panneau=el("div","yz-chat-page"),tete=el("div","yz-chat-tete"),fermer=bouton("×",basculerChat,"yz-chat-fermer"),
    liste=el("div","yz-chat-liste"),ligneSaisie=el("div","yz-chat-saisie"),champ=el("input"),
    envoi=bouton("Envoyer",ecrireMessage,"yz-chat-envoi"),etatChat=el("p","yz-chat-etat");
  function abeille(){
    var i=el("img"),src=document.querySelector("#transition .bee");
    if(src)i.src=src.getAttribute("src");i.alt="";return i;
  }
  champ.type="text";champ.maxLength=300;champ.placeholder="Ton message";champ.autocomplete="off";champ.enterKeyHint="send";
  champ.setAttribute("aria-label","Ton message");
  champ.onkeydown=function(e){if(e.key==="Enter"&&!e.isComposing){e.preventDefault();ecrireMessage();}};
  liste.setAttribute("role","log");etatChat.setAttribute("role","status");
  panneau.setAttribute("role","dialog");panneau.setAttribute("aria-label","Messages");fermer.setAttribute("aria-label","Fermer le chat");
  panneau.onkeydown=function(e){if(e.key==="Escape"){basculerChat();bulle.focus();}};
  bulle.append(abeille(),pastille);tete.append(abeille(),el("h3",null,"Messages"),fermer);
  ligneSaisie.append(champ,envoi);panneau.append(tete,liste,etatChat,ligneSaisie);chat.append(bulle,panneau);
  chat.hidden=true;panneau.hidden=true;document.body.appendChild(chat);
  style.textContent+=".yz-chat[hidden],.yz-chat [hidden]{display:none!important}"+
    ".yz-chat-rami .yz-chat-bulle{width:3.25rem;height:3.25rem;bottom:45%;right:.4rem}.yz-chat-rami .yz-chat-bulle img{width:2.5rem}"+
    ".yz-chat-bulle{position:fixed;z-index:900;right:calc(1rem + env(safe-area-inset-right,0px));bottom:calc(1.5rem + env(safe-area-inset-bottom,0px));width:4.5rem;height:4.5rem;padding:0;display:flex;align-items:center;justify-content:center;border:2px solid rgba(20,43,5,.42);border-radius:50%;background:#f7dc5b;box-shadow:0 .3rem 0 rgba(20,43,5,.28);cursor:pointer}"+
    ".yz-chat-bulle img{width:3.5rem;height:auto;transform:scaleX(-1)}"+
    ".yz-chat-bulle:focus-visible,.yz-chat-page button:focus-visible{outline:3px solid var(--barbie);outline-offset:3px}"+
    ".yz-chat-pastille{position:absolute;top:-.3rem;right:-.3rem;min-width:1.75rem;height:1.75rem;box-sizing:border-box;display:flex;align-items:center;justify-content:center;border:2px solid #f3f4e7;border-radius:999px;background:#d16fd6;box-shadow:0 0 0 .4rem rgba(209,111,214,.35);font:700 .8rem Poppins,sans-serif;color:#142b05}"+
    ".yz-chat-page{position:fixed;z-index:901;inset:0;box-sizing:border-box;display:flex;flex-direction:column;background:var(--bg);color:var(--ink)}"+
    ".yz-chat-tete{display:flex;align-items:center;gap:.75rem;padding:calc(.9rem + env(safe-area-inset-top,0px)) 1rem .9rem;border-bottom:2px solid var(--sapin)}"+
    ".yz-chat-tete img{width:3.5rem;height:auto;transform:scaleX(-1)}.yz-chat-tete h3{flex:1;margin:0;font-family:Poppins,sans-serif;color:var(--sapin)}"+
    ".yz-chat-fermer{width:2.75rem;height:2.75rem;border:2px solid var(--line);border-radius:50%;background:transparent;color:var(--ink);font-size:1.4rem;cursor:pointer}"+
    ".yz-chat-liste{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:.6rem;padding:1rem}"+
    ".yz-chat-liste p{margin:0;max-width:80%;padding:.5rem .9rem;border:2px solid var(--line);border-radius:1.1rem;align-self:flex-start;overflow-wrap:anywhere;text-align:left}"+
    ".yz-chat-liste p:first-child{margin-top:auto}"+
    ".yz-chat-liste p.moi{align-self:flex-end;background:var(--rose);border-color:var(--rose);color:#142b05}"+
    ".yz-chat-liste small{display:block;font:700 .72rem Poppins,sans-serif}"+
    ".yz-chat-saisie{display:flex;gap:.5rem;padding:.75rem 1rem calc(1rem + env(safe-area-inset-bottom,0px));border-top:2px solid var(--line)}"+
    ".yz-chat-saisie input{flex:1;min-width:0;height:3rem;box-sizing:border-box;padding:0 1rem;font:inherit;font-size:max(16px,1rem);color:var(--ink);background:transparent;border:2px solid var(--line);border-radius:999px}"+
    ".yz-chat-envoi{height:3rem;padding:0 1.2rem;border:0;border-radius:999px;background:var(--rose);color:#142b05;font:700 1rem Poppins,sans-serif;cursor:pointer}"+
    ".yz-chat-etat{margin:0;font-size:.85rem;text-align:center}"+
    "@media (min-width:700px){.yz-chat-page{inset:auto 1rem 1rem auto;width:23rem;height:min(34rem,calc(100vh - 2rem));border:2px solid var(--sapin);border-radius:1.25rem;overflow:hidden;box-shadow:0 .5rem 2rem rgba(20,43,5,.25)}}";
  /* clavier du téléphone : la page de chat suit la zone réellement visible */
  function ajuster(){
    var v=window.visualViewport;if(!v)return;
    var tel=window.innerWidth<700&&ouvert;
    panneau.style.height=tel?v.height+"px":"";panneau.style.top=tel?v.offsetTop+"px":"";panneau.style.bottom=tel?"auto":"";
    if(tel)liste.scrollTop=liste.scrollHeight;
  }
  if(window.visualViewport){visualViewport.addEventListener("resize",ajuster);visualViewport.addEventListener("scroll",ajuster);}
  window.addEventListener("hashchange",function(){majChat();});

  function lireVu(){var code=env.code();try{var v=JSON.parse(localStorage.getItem(VU));return v&&v.code===code?v.id:0;}catch(e){return 0;}}
  function marquerVu(){var code=env.code();
    if(!msgs.length)return;dernierVu=msgs[msgs.length-1].id;
    try{localStorage.setItem(VU,JSON.stringify({code:code,id:dernierVu}));}catch(e){}
  }
  function basculerChat(){
    ouvert=!ouvert;
    if(ouvert){marquerVu();affiche="";}
    majChat();ajuster();
    if(ouvert){liste.scrollTop=liste.scrollHeight;chargerMessages();}
  }
  function majChat(){
    var code=env.code(),moi=env.moi(),visible=!!code&&location.hash==="#rami";chat.hidden=!visible;
    if(chatCode!==code){chatCode=code;msgs=[];affiche="";ouvert=false;champ.value="";etatChat.textContent="";dernierVu=code?lireVu():0;if(visible)chargerMessages();}
    if(!visible)ouvert=false;
    panneau.hidden=!ouvert;bulle.hidden=ouvert;
    var neufs=msgs.filter(function(m){return m.joueur!==moi&&m.id>dernierVu;}).length;
    pastille.textContent=neufs;pastille.hidden=!neufs;
    bulle.setAttribute("aria-label","Ouvrir le chat"+(neufs?", "+neufs+" message"+(neufs>1?"s":"")+" non lu"+(neufs>1?"s":""):""));
    var cle=code+":"+msgs.length+":"+(msgs.length?msgs[msgs.length-1].id:0);
    if(!ouvert||!code||cle===affiche)return;
    var enBas=!affiche||liste.scrollHeight-liste.scrollTop-liste.clientHeight<40;
    affiche=cle;liste.textContent="";
    if(!msgs.length)liste.appendChild(el("p",null,"Aucun message pour l’instant."));
    msgs.forEach(function(m){
      var p=el("p",m.joueur===moi?"moi":"");
      p.append(el("small",null,env.noms()[m.joueur]||"Invité"),m.texte);liste.appendChild(p);
    });
    if(enBas)liste.scrollTop=liste.scrollHeight;
  }
  function chargerMessages(){var code=env.code();
    if(!code||lecture)return;lecture=true;
    var c=code;
    appel("rami_messages",{p_code:c}).then(function(l){
      lecture=false;if(c!==env.code())return;
      msgs=l;if(ouvert)marquerVu();majChat();
    }).catch(function(){lecture=false;});
  }
  function ecrireMessage(){
    var t=champ.value.trim(),c=env.code(),moi=env.moi();
    if(!t||!c||envoi.disabled)return;
    envoi.disabled=true;etatChat.textContent="";
    appel("rami_ecrire",{p_code:c,p_joueur:moi,p_texte:t}).then(function(ok){
      envoi.disabled=false;if(c!==env.code())return;
      if(!ok){etatChat.textContent="Message non envoyé.";return;}
      champ.value="";lecture=false;chargerMessages();liste.scrollTop=liste.scrollHeight;
    }).catch(function(){envoi.disabled=false;etatChat.textContent="Message non envoyé. Vérifie internet.";});
  }

  return {maj:majChat,charger:chargerMessages};
};
