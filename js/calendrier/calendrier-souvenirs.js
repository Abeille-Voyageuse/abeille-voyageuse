/* Case 13 du calendrier de l’Avent : « Nos premiers mois » (reportage photo).
   La page n’existe qu’à partir du 13 décembre ; l’ouverture (date, clic) est gérée par js/jeux/miel-fleche.js, comme pour les autres cases. */
(function(){
  if(!document.getElementById("souvenirs"))return;
  function actif(){return location.hash==="#souvenirs";}
  function verifier(){
    if(!window.caseOuverte)return;
    window.caseOuverte(13).then(function(o){if(!o&&actif())location.hash="#a-venir";});
  }
  window.addEventListener("hashchange",function(){if(actif())verifier();});
  if(actif())verifier();
})();
