/* Nettoyage de l’ancienne appli installable (PWA) : désinscrit le service worker et vide ses caches chez les visiteurs qui l’avaient reçu.
   Peut être supprimé dans quelques semaines. */
(function(){
  try{if("serviceWorker" in navigator)navigator.serviceWorker.getRegistrations().then(function(r){r.forEach(function(x){x.unregister();});},function(){});}catch(e){}
  try{if(window.caches&&caches.keys)caches.keys().then(function(k){k.forEach(function(n){caches.delete(n);});},function(){});}catch(e){}
})();
