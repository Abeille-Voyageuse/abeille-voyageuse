/* Archives Mails : cases + boîte mail « e-Miel ».
   ➜ Pour ajouter un mail, ajoute un bloc dans MAILS (id unique, date, objet, corps = liste de paragraphes).
   La liste s’adapte toute seule. */
(function(){
  var EXPEDITEUR={nom:"Newsletter Reconquérir",adresse:"newsletter.reconquerir@gmail.com"};   /* adresse : laisser vide pour ne pas l’afficher */
  var DESTINATAIRE="Inès";
  var SIGNATURE_NOM="L’abeille voyageuse",SIGNATURE_SLOGAN="Transmetteuse d’amour";
  /* Pièces jointes : ajoute  pj:[{nom:"Photo.jpg",src:"pj/photo.jpg"}]  à un mail (dépose le fichier dans le dossier « pj » du dépôt GitHub).
     Types reconnus automatiquement d’après l’extension : image (jpg, png, gif, webp, svg), pdf, audio (mp3, m4a, wav), vidéo (mp4, webm).
     Options : legende:"…" (texte sous l’image), taille:"2,4 Mo", type:"image|pdf|audio|video" (pour forcer le type). */
  /* Date : toujours avec le décalage horaire de Paris, +02:00 en été (fin mars → fin octobre) et +01:00 en hiver. */
  var MAILS=[
    {"id": "m1", "date": "2026-06-13T10:00:00+02:00", "objet": "LANCEMENT - Newsletter « Reconquérir », une tentative de nouveauté dans la séduction après infidélité", "corps": ["Bonjour Inès,", "En lisant ce mail, tu vas certainement te dire « qu’est-ce que c’est que ça ? » ou encore « casse les couilles ces newsletters de merde », ou peut-être juste finir par supprimer le mail sans le lire. Mais laisse-moi au moins la chance d’expliquer le concept avec ce premier message.", "J’ai créé cette adresse pour toi, pour que régulièrement, tu reçoives quelque chose de ma part. Ce ne sont pas des devoirs, ni des demandes, mais des morceaux de ce que je ressens pour toi, des détails que j’admire, des souvenirs… Ça peut être plein de choses, et ça rappelle un peu les relations d’avant, où les gens se contactaient par mail, MSN, etc.", "Bref, en gros, le projet c’est que plusieurs fois par semaine, tu aies un mail différent, et libre à toi de ne pas l’ouvrir, de le lire, ou de le supprimer instantanément. Tu n’auras pas de « devoir » vis-à-vis de ça, pas à me dire merci, ni à me débriefer ce que tu as lu, parce que je n’attends pas de réponse ni de « validation ». Je fais ça parce qu’aujourd’hui, t’aimer, c’est se renouveler, te séduire comme lors d’une nouvelle relation dans laquelle nous avons déjà franchi un bout de chemin ensemble. Cet espace sera ton espace, et tu en feras ce que tu veux, sans que j’en sois le témoin.", "L’idée de la newsletter, c’est cette idée de récurrence, de chose constante que tu recevras. Tu as pu observer que je ne tenais pas la récurrence quand il s’agit de te dire ce que je fais, alors peut-être qu’en faisant ces mails, ça m’aidera à apprendre.", "Je ne l’ai pas appelée « reconquête » parce que c’est le nom du parti d’Éric Zemmour et je pense que ça serait malvenu, donc ça sera « reconquérir ».", "Je ne te donnerai pas non plus d’heure précise à laquelle tu recevras ces mails, tout simplement parce que lorsque tu t’inscris à une newsletter, tu subis le timing imprévisible que le site t’impose. Cette fois-ci c’est la même chose, et c’est peut-être le seul point négatif.", "Tu remarqueras qu’en bas de ce mail, il y a une signature. Tu retrouveras mes coordonnées (lol), mais aussi l’adresse mail et surtout : le site web. Il y aura un site qui servira d’archive, et de plein d’autres choses que tu auras le temps de découvrir correctement et tranquillement. Il est en cours de création, mais j’espère très sincèrement qu’il te plaira.", "Normalement, tu auras reçu ce mail le 13 juin 2026 à 10h00. À partir de ce moment-là, la newsletter est lancée, alors j’espère que tu resteras abonnée !"]},
    {"id": "m2", "date": "2026-06-14T10:04:00+02:00", "objet": "Premiers Souvenirs", "corps": ["Coucou Inès,", "Dimanche 14 juin 2026, il fait beau, grand ciel bleu, et aujourd’hui, on va s’enfermer dans le Zénith de Toulouse. Aujourd’hui, on va voir ce concert ensemble et ça me rappelle les premiers concerts que nous sommes allés voir tous les deux.", "D’abord, il y a l’anniversaire d’Anna évidemment, mais nous n’étions pas « ensemble ». Ensuite, il y a ce battle de beatbox, où tout le monde était assis par terre et où tu as cherché à venir rencontrer mon univers, ou encore la quatrième soirée flash.", "Mais le premier vrai concert, c’était le concert de Ciel Ether, à la Bibliothèque Nationale du Patrimoine. Ce concert était pas dingue en lui-même, mais il a quand même une saveur particulière. Parce que c’était drôle, vu que j’ai du monter sur la scène à l’improviste, mais aussi parce que c’était, encore une fois, le premier concert qu’on a fait ensemble, et c’était une soirée légère. Même si c’était un petit concert, j’ai observé une fois de plus ton émerveillement même avec ce qui ne t’intéresse pas à 100%, et c’est une des raisons pour lesquelles je suis tombé amoureux.", "Il y a également eu le concert de Zoé, où j’ai rencontré tes parents, et celui-là aussi a évidemment été marquant, mais ce n’était pas le premier.", "Aujourd’hui, tu pourras trouver un peu de nouveautés sur le site, que j’aurai avancé dans l’après-midi.", "Passe un bon dimanche, bon courage pour le travail, et on se voit ce soir au concert."]},
    {"id": "m3", "date": "2026-06-15T10:00:00+02:00", "objet": "THIS WEEK AT THE SKEFF", "corps": ["Bonjour Inès,", "THIS WEEK AT THE SKEFF :", "https://music.apple.com/fr/album/live-at-the-skeff/1862369184", "Cette semaine au SKEFF, pas de trace d’EVOKE. J’ai vu ça en voulant faire quelques recherches et ça m’a surpris, alors j’ai approfondi et il semble que leur dernière soirée la bas était le 1er mai (https://www.instagram.com/p/DXzAsxcjyxn/). Je sais que j’ai beaucoup blagué sur DJ Dave G, mais en regardant l’insta du SKEFF, il semble avoir pris le relais en tant qu’artiste phare du pub.", "À part ça, la Coupe du Monde est diffusée au SKEFF. Je pense que c’est le cas dans tous les pubs, mais il fallait le souligner. Il est même possible d’avoir 2 pintes pour le prix d’une en portant le maillot de son équipe.", "Je ne savais pas, mais ils organisent une fête pour les diplômés. Tu peux aller fêter la fin de l’obtention de ton diplôme là-bas. Il aurait peut-être fallu y aller plus tard pour que tu puisses le faire lol.", "Et puis, il y a une semaine, ils ont publié une photo d’un verre de Orchard Thieves (https://www.instagram.com/p/DZHyhqkiBLu/). J’ai vu que c’était une marque lancée par Heinken, lancée dans plein de pays dont par exemple le Portugal. Là-bas, elle porte un autre nom, alors peut-être qu’on peut en commander : https://www.portugalvineyards.com/fr/cidre/22320-bandida-do-pomar-original-cider-5601146030415.html\nça fait cher en frais de ports, mais c’est toujours moins que d’aller en Irlande ou au Portugal...", "J’ai trouvé un site, avec des caméras live qui se trouvent un peu partout, dont en Irlande. https://www.outdooractive.com/en/webcams/galway/webcams-in-galway/227986246/\nÀ la base, je voulais en trouver une sur Eyre Square, mais il n’y en a pas en plein centre de Galway. Je te laisse quand même le lien si tu veux regarder les paysages malgré la qualité assez désastreuse.", "Je sais qu’à la base, en mai, on aurait du aller en Irlande ensemble, et qu’à la place tu y es allée avec tes parents. Je ne fais pas ce mail pour ressasser ou pour exprimer un regret de ne pas avoir fait ce voyage, parce que je sais que c’est de mon propre fait que ça ne s’est pas fait.\nJe fais ce mail sur ce sujet parce que j’ai espoir de te reconquérir et de découvrir ce pays qui t’a façonné. Ce pays qui t’a fait devenir la personne que tu es aujourd’hui, celle qui a les yeux qui s’illuminent (à la fois de larmes et d’étoiles) dès qu’il s’agit de son Erasmus.\nTu as peut-être remarqué que la photo de profil de cette boîte mail est un trèfle et non une abeille. L’abeille, elle me correspond, tandis que le trèfle, il te correspond. Le but de cette newsletter, c’est te reconquérir toi, de faire quelque chose qui te vise toi, dont tu es la cible à 100%. C’est pour cette raison que le trèfle est la photo de profil et l’abeille est dans la signature.\nCe trèfle, c’est aussi le tatouage (poilu) que tu as, mais surtout un symbole de ce pays qui te tient tant à cœur, alors je te le dis : si je vais en Irlande c’est avec toi ou personne d’autre.", "Bon courage dans tes révisions pour ton oral."]},
    {"id": "m4", "date": "2026-06-16T10:00:00+02:00", "objet": "(aucun objet)", "corps": ["Bonjour Inès,", "https://music.apple.com/ml/song/tchitchi/1732313845", "Aujourd’hui, tu as ton oral, et la newsletter d’aujourd’hui. Je sais que tu as beaucoup travaillé dessus et tu es prête. Ce matin, je n’ai qu’un but, te donner de l’énergie et de la force, pour te rappeler que ce n’est que la dernière étape avant que tu aies fini ton cursus dans la communication.", "Sert toi du fait qu’aujourd’hui, c’est ta dernière épreuve avant que tu puisses faire ton rêve à l’ICART. Une des choses que j’admire chez toi, c’est ta détermination. Tu ne t’es pas laissée abattre après les résultats des masters, après l’abandon de la médiation culturelle, parce que tu as su rebondir. Tu as beaucoup douté, mais tu ne fais pas les choses à moitié, et tu vas réaliser ton rêve. En ce sens, aujourd’hui, tu es à ta place. Tu es légitime d’être là où tu es, et ce n’est pas parce que tu n’es arrivée qu’en troisième année que ce n’est pas le cas.", "Si jamais tu stresses avant de passer, n’oublie pas que DAMN Tu es la meilleure #TeamSHAPE (j’ai voulu être volontairement gênant au cas ou tu te demanderais...), mais surtout que tu es accompagnée par ta bzzz dans ton sac, que tu es préparé et que peu importe ce qu’il se passe dans cette pièce, tu auras ton année.", "Juste avant ton oral, ferme les yeux deux secondes et repense à la vue que tu as depuis la fenêtre de ta maison à Ondres. Rappelle-toi des arbres quand ils étaient encore là, de l’air marin, du bruit du vent et de te sentir bien (sauf quand il fallait faire la chasse aux araignées).\nGarde ce sentiment de sécurité et de calme pour ton oral, et montre à tout le monde que tu en es capable, y compris à toi-même.", "À part ça, bon courage, tu vas tout tuer!"]},
    {"id": "m5", "date": "2026-06-17T09:50:00+02:00", "objet": "L’histoire de la boule disco", "corps": ["Coucou Inès,", "https://www.youtube.com/watch?v=KaM1bCuG4xo", "Aujourd’hui, la pression de l’oral est redescendue pour laisser place à celle du retour au travail... Je me doute que cette journée va être chargée alors laisse moi te changer un petit peu les idées.", "Aujourd’hui, on va parler de... l’histoire de la boule disco!", "Une boule disco, déjà, ça s’appelle une boule à facettes. C’est un objet qui est censé tourner sur lui même et réfléchir la lumière pour faire les reflets que tu connais bien.", "La boule à facettes a été inventée en 1887 à Brooklyn par Louis Bernard Woeste. Il a ensuite déposé un brevet pour un objet appelé « dispositif réflecteur de lumière ». C’est sur que quand on dit boule disco, ça a beaucoup plus de flow. Bref elle avait pour simple but de créer de la lumière dans les salles de bal.", "On peut aujourd’hui retrouver la première apparition de la boule disco dans un film muet allemand. Je ne mettrai pas son nom puisqu’on ne le regardera pas, mais c’était un documentaire qui montrait les conditions de vie et de travail des berlinois dans les années 20.", "En France, la boule disco a été importée dans les années 50, avec l’essor des bals, puis elle a été associée au disco, dans les discothèques et à pris ce nom.", "Elle a été ensuite démodée, mais est redevenue tendance en décoration puisque le fait qu’elle reflète la lumière du soleil partout dans la pièce rend sa présence chaleureuse.", "Plusieurs artistes se sont appropriées l’image de la boule disco, notamment Taylor Swift dans le clip mirrorball ou Dua Lipa dans l’album Future Nostalgia.", "Une boule disco, c’est un miroir brisé en plein de petits morceaux, mais toutes les fissures créées sont rendues jolies. Une boule disco, c’est prendre le temps de tout rassembler et reconstruire pour le rendre encore plus beau. Chaque boule disco a sa propre histoire, et j’espère très fort que la notre sera la plus belle.", "Après ça, je te souhaite bon courage pour ton retour au travail."]},
    {"id": "m6", "date": "2026-06-18T13:52:00+02:00", "objet": "FÉLICITATIONS - Vous avez gagné...", "corps": ["Bonjour Inès,", "Félicitations, tu as gagné... tu le sauras en lisant le mail, parce qu’il y a une énigme à résoudre.", "Aujourd’hui, le mail sera court. Il est juste là pour espérer que ta journée de travail était meilleure que celle d’hier. Je sais que ce soir tu vois Pops, et que ça te fera du bien.", "Tu trouveras en pièce jointe l’énigme à résoudre.", "Petite anecdote histoire que ce mail apporte quand même quelque chose : le ketchup était à la base utilisé comme un médicament.", "Passes une bonne après-midi, et une bonne soirée!"], "pj": [{"nom": "rébus.pdf", "src": "pj/rebus.pdf"}]},
    {"id": "m7", "date": "2026-10-23T09:38:00+02:00", "objet": "Le Prix d’un Retour - Acte I", "avatar": "abeille", "corps": ["Ines la princesse,", "J’espère que tu as passé une jolie nuit de sommeil. Après ces quelques mois d’inactivité, la newsletter reprend de l’activité et quoi de mieux pour l’annoncer qu’une pièce de théâtre ?", "Tu trouveras ci-dessous l’acte I de la pièce de théâtre que je suis en train d’écrire (et de te faire jouer).", "Ce mail, tu peux y répondre avec les axes d’amélioration pour la pièce, le jeu, des choses que tu aimerais voir ou jouer.", "Par exemple : La pièce peut se passer à des endroits différents régulièrement.", "Dans les prochains jours, la newsletter subira une refonte graphique, afin de mieux coller à ce nouveau départ.", "Je te souhaite une bonne journée, et tu retrouveras une abeille voyageuse ce soir (en physique cette fois).", "Loïk, le reconquérant", "—————————", "Le Prix d’un retour\nPièce en plusieurs actes", "ACTE I - LE RETOUR", "Personnages\nINÈS, la princesse. Fière, blessée, mais pas insensible.\nLOIK, le reconquérant. Maladroit, sincère, à bout d’armure.\nBZZZ, l’abeille courageuse bravant tous les dangers. Elle est particulièrement fan d’enigmes", "Décor : un balcon du château, la nuit. Un simple banc, une lumière douce de lune. Inès regarde au loin. Loik entre doucement, s’arrête à distance.", "mise en place à domicile\nUn banc (ou une chaise), placé au centre de la scène\nUne rambarde de balcon (une table haute ou un drap tendu fera l’affaire)\nUne bougie, à poser sur la rambarde (une bougie), et de quoi la souffler\nUne petite abeille (en tissu, cachée dans la poche de Loik)\nUn éclairage doux : bleu lunaire pour la nuit, puis une lumière dorée pour la fin\nUn bruit de vent (sur la tv)\nCostumes : une robe ou une cape pour Inès (la princesse), une tenue de voyage pour Loik, une couronne faire à la main", "Pièce de théâtre", "(Un souffle de vent. La lumière bleutée monte lentement sur le balcon. Inès, de dos, regarde au loin, la bougie, encore éteinte, posée sur la rambarde. Une cloche sonne une fois, très loin. Loik entre sur la pointe des pieds et s’arrête à distance.)", "LOIK (hésitant) : Inès…", "INÈS (sans se retourner) : Les gardes ont ordre de ne laisser entrer personne.", "LOIK : Je n’ai pas forcé le passage. J’ai attendu trois heures qu’ils se lassent de me regarder.", "INÈS : Alors tu as perdu trois heures.", "LOIK : J’en ai perdu bien plus. Mais pas celles-ci.", "(Silence. Inès se retourne enfin.)", "INÈS : Que veux-tu, Loik ?", "LOIK : Te parler. Pas te convaincre. Je sais que je n’ai pas le droit de te demander grand-chose. Juste de m’écouter, jusqu’au bout.", "INÈS (croisant les bras) : Tu as le temps d’une bougie. (allume la bougie)", "LOIK (un pas en avant) : Alors je ne vais pas faire de beaux discours. J’en ai préparé cent, sur la route. Aucun ne tient debout devant toi.", "INÈS : Ça commence mal.", "(Elle esquisse un geste vers le banc, puis se ravise. Loik reste à sa place, les mains ouvertes, bien visibles, comme pour montrer qu’il ne cache rien.)", "LOIK : Ça commence vrai. (Il respire.) Depuis que tu es partie, la maison est trop grande. Je me surprends à parler à voix haute, dans les pièces, comme si tu allais répondre. Et le pire, c’est le silence qui revient, chaque fois.", "INÈS : Le silence, tu savais le faire, avant.", "LOIK : Oui. Et c’est ma faute. J’ai cru que t’aimer, c’était évident, que tu le savais. Alors j’ai arrêté de le dire. J’ai arrêté de le montrer. Et pendant ce temps, toi, tu te sentais seule à côté de moi.", "INÈS (plus bas) : Oui. Seule. C’est exactement ça.", "Quand je l’ai compris, j’ai eu honte. Pas une honte qui fait baisser les yeux : une honte qui serre ici. (Il pose la main sur sa poitrine.) Parce que tu méritais quelqu’un qui te choisisse chaque jour, et moi, je me contentais de t’avoir.", "INÈS : Et pendant que tu avais honte, tu étais où ?", "LOIK (la gorge nouée) : Loin. J’ai fui. Des semaines, des mois. Ce n’était pas du respect, Inès, c’était de la lâcheté. Je me cache derrière ce mot parce que j’ai peur de ton regard, peur de lire dans tes yeux ce que je te fais. Je ne te rend heureuse que sur des petits moments alors que tu mérites de l’être tout le temps", "LOIK : Et ce que je ne me pardonne pas, c’est que chaque jour de fuite était un jour où tu attendais, et où j’avais choisi de ne pas venir. Je me réveille la nuit à les compter, ces jours. Je m’en veux comme je ne me suis jamais voulu de rien. Parce que ces jours-là, je ne peux pas te les rendre.", "INÈS (très bas) : Moi aussi, je les ai comptés.", "INÈS : Tu me disais que j’étais ta princesse.", "LOIK : Je te le disais. Je ne te le prouvais pas. Une princesse, on ne l’aime pas avec des mots seulement.", "(Inès détourne le regard. Sa voix tremble un peu.)", "INÈS : Tu sais ce que ça fait, de se demander si on compte vraiment ? De regarder la porte en espérant qu’on pense à toi ?", "LOIK : Non. Pas comme toi. Mais depuis ton départ, chaque soir, je regarde la porte. Et personne n’entre.", "INÈS (un petit rire amer) : C’est donc ça. Tu veux que je revienne parce que tu as peur du vide.", "LOIK (vivement) : Non. Justement non. Ce que je ne supporte pas, c’est de savoir que je t’ai fait sentir que tu étais remplaçable. Tu es la seule personne dont l’absence a un visage.", "Tu me manques, et je te veux. J’ai besoin de toi.", "(Silence. La bougie vacille.)", "INÈS : Les mots sont jolis, Loik. Ils l’ont toujours été, mais je ne les crois pas.", "LOIK : Alors ne les crois pas. Regarde ce que je fais. (Il sort de sa poche une petite abeille.) Cette abeille ouvre la porte de mon cœur. Pose une question, j’y répondrai. Je veux que tu saches tout de moi et de mes sentiments plutôt que attendre que le temps règle tout. Désormais, mes soirées sont à toi. Si tu les veux. Et si tu ne les veux pas, je ne m’en prendrai qu’à moi même. Je veux que tu me voies tel que je suis, avec mes peurs, mes retards, mes maladresses. Et que tu décides, en connaissance de cause.", "Je veux te récupérer parce que tu es la personne la plus importante que j’aie et que j’aurai. Je suis rongé par le mal que je te fais quotidiennement mais également par ton absence, et te voir heureuse à mes côtés serait la plus grande gratification dont j’aurai jamais besoin", "(Il dépose l’abeille sur le banc, à mi-chemin entre eux, et recule d’un pas, les bras le long du corps.)", "INÈS (s’approche d’un pas) : Et si je décide de ne pas pardonner ?", "LOIK (calme, la voix un peu cassée) : Alors je le respecterai. Ça me fera mal, parce que je t’aime. Mais je ne te ferai pas payer ce mal. Je continuerai à devenir quelqu’un de meilleur, même si ce n’est que pour moi", "(Inès le regarde longuement. Elle ne dit rien. Puis, tout bas :)", "INÈS : Tu m’as manqué, tu sais. Pas l’homme parfait. Celui qui vient de me parler.", "LOIK (souffle coupé) : Celui-là existe. Il a mis du temps à réapparaître, mais il est là et il essaie de faire correctement.", "INÈS : Je n’ai pas dit que je revenais.", "LOIK : Je sais.", "INÈS : Je n’ai pas dit non plus que je ne reviendrais pas.", "(Un sourire timide naît chez Loik.)", "LOIK : Alors laisse-moi gagner la différence. Un jour à la fois. Des gestes, pas des promesses.", "BZZZ : bzzbzz", "LOIK : Et pour que tu ne doives plus jamais douter : une fois par semaine, une abeille voyageuse ira jusqu’à ta fenêtre. Elle s’appelle « abeille voyageuse newsletter ». Pas de promesses dedans. Des nouvelles, ce que je ressens, ce que j’apprends sur moi, le prochain rendez-vous et le prochain geste avec des indices, de la sincérité. Que tu répondes ou non.", "INÈS (un sourire lui échappe malgré elle) : Une newsletter. Par abeille numérique.", "LOIK : C’est ridicule, je sais. Mais je préfère être ridicule et présent que silencieux et fier.", "INÈS : Une fois par semaine. Pas plus. Et sans poésie de salon.", "INÈS (elle tend la main, sans la lui donner tout à fait) : Demain, au lever du soleil, sur ce balcon. Tu m’apporteras ce que tu n’as jamais osé me donner.", "LOIK : Quoi donc ?", "INÈS : De l’amour, de l’honnêteté, même quand elle est difficile, et de l’importance.", "Je veux être unique", "LOIK (la main sur le cœur, s’inclinant) : Ce sera là avant le soleil.", "BZZZ : Bzz Bzzz Bzzzzzz (j’ai une énigme)", "(pour la lisibilité de la pièce, le bzzzbzz sera traduit en français )", "BZZZ : Je ne pèse rien, mais il faut deux bras pour me porter. Je ne parle pas, mais je dis tout ce que les mots oublient. Quand deux cœurs me partagent, ils battent presque comme un seul. On me refuse quand on a peur, on me donne quand on pardonne. Qui suis-je ?", "LOIK : Un secret ?", "INES : Non ! C’est une étreinte!", "BZZZ : En effet, le miel n’a de goût qu’à deux…", "(Inès franchit la distance qui les sépare et se jette dans les bras de Loik, qui la serre longuement.", "Le doux bourdonnement de l’abeille retentit.", "Sans le lâcher, elle souffle la bougie.\nUn instant de noir. Puis une lueur dorée, très douce, monte sur leurs deux silhouettes, côte à côte, sans se toucher encore.)", "Pour finir, Loik fait tourner Ines comme une princesse puis l’embrasse", "FIN DE L’ACTE I"]},
    {"id": "m8", "date": "2026-10-29T11:13:00+01:00", "objet": "Le Prix d’un Retour - Acte II", "avatar": "abeille", "corps": ["Coucou Nenes,", "Ce soir, pas de théâtre mais une soirée détente car tu es fatiguée. Au programme :\n- Douche bien chaude\n- Repas que nous déciderons sur le chemin lorsque je te récupère à l’école\n- Un massage de 45 minutes\n- Grey’s Anatomy dans le lit, pour que tu t’endormes.", "Tu as une mission pour ce soir : Créer une file d’attente qui dure 45 minutes (pas +) et que nous mettrons pendant que tu te fais masser.", "Si une proposition ne te plaît pas, tu peux répondre à ce mail pour modifier (je ne suis pas un no-reply@newsletter.com).", "Aussi, tu trouveras ci-dessous l’acte II de la pièce de théâtre, car je ne te l’avais pas encore envoyé et que les enfants m’ont chuchoté qu’ils avaient hâte que tu puisses relire cette partie (sauf Chuchuque, il aime plus son rôle, donc je vais le changer directement).", "Bonne journée :)", "--", "ACTE II - LE SHOW DES ENFANTS", "Personnages\nOLAF, le bonhomme de neige. Câlin, naïf, très tendre.\nCHUCHUQUE, on ne sait pas trop ce qu’il est, mais il est toujours aussi charmant qu’au premier jour.\nBZZZ-, l’abeille avec l’étiquette (le tiret fait partie du nom). Petite, un peu plus timide que sa sœur.\nBZZZ, l’abeille de l’acte 1. La grande sœur.\nLES ENFANTS : le nom donné à tous les personnages quand ils parlent ensemble.", "Décor : un petit castelet de marionnettes posé sur le banc.", "Matériel pour la mise en place\nUn lit\nQuatre enfants : Olaf, Chuchuque, BZZZ- et BZZZ\nUn bourdonnement fait en coulisses pour l’arrivée de BZZZ\nUne lumière chaude, qui monte doucement quand BZZZ arrive", "(Olaf est seul, assis, les bras ballants. Chuchuque est à côté de lui, tout rond, tout silencieux. BZZZ- se tient un peu en retrait, son étiquette bien visible.)", "OLAF (soupire) : Chuchuque, tu as vu ? Notre sœur n’est toujours pas rentrée.", "CHUCHUQUE (tout bas) : Chuchu…", "OLAF : Oui, moi aussi. Quand elle n’est pas là, c’est comme si je fondais un petit peu à l’intérieur. Et pourtant, il ne fait même pas chaud et j’adore l’été et les gros câlins.", "BZZZ- (timidement) : Moi, je m’appelle BZZZ-, avec un tiret. Le tiret, c’est l’étiquette. Il paraît que ça veut dire « presque elle, mais pas encore ». Sans elle, je ne suis qu’un tiret tout seul.", "OLAF (touché) : Mais non ! Le tiret, c’est le petit bout de chemin qui te sépare d’elle !", "CHUCHUQUE (avec conviction) : Chuchu chuchuque !", "BZZZ- : Il dit que tu as raison, Olaf.", "(Au loin, un bourdonnement. Il s’approche. La lumière se réchauffe. Les trois marionnettes se redressent d’un coup.)", "BZZZ : Bzzzzz ! Les amis ! Je suis rentrée !", "(BZZZ entre en tournoyant. Olaf saute. Chuchuque tourne sur lui-même. BZZZ- zigzague dans tous les sens.)", "LES ENFANTS (ensemble) : BZZZ !!!", "(Les quatre marionnettes se serrent dans un câlin collectif, un peu écrasé.)", "BZZZ : Je vous ai manqué ?", "OLAF : Énormément ! Même à Chuchuque, et il ne le dit jamais.", "CHUCHUQUE (un petit sanglot, très discret) : …chuchu.", "BZZZ : Vous m’avez manqué aussi. Chaque jour je vole entre deux cœurs, mais mon vrai nid, c’est vous.", "BZZZ- : Alors reste avec nous, pour toujours !", "BZZZ : Je ne peux pas encore. Tant que ces deux-là ne se sont pas retrouvés, je dois rester près d’eux.", "(Les marionnettes se tournent d’un seul mouvement vers Loik et Inès.)", "OLAF : Alors, tout dépend de toi, Loik !", "BZZZ- : Montre à Inès que tu es digne de son amour.", "OLAF : Dis-lui à quel point elle te manque, comme BZZZ nous a manqué !", "LES ENFANTS (ensemble, en regardant Loik) : Et que nous aussi, on lui manque énormément !", "CHUCHUQUE (plein d’espoir) : Chuchu !", "(Ils se serrent tous les quatre contre BZZZ, qui les couvre de ses petites ailes. Noir.)", "FIN DE L’ACTE 2"]},
    {"id": "m9", "date": "2026-11-02T19:08:00+01:00", "objet": "BZZZZZZZZZZZZ", "avatar": "abeille", "corps": ["Chère Inès,", "Je te prie de trouver en pièce jointe… tu verras !", "En te bzzzbzzztant une bzzzz soirée!"], "pj": [{"nom": "Pourquoi c’est mignon une abeille fan de la tour eiffel.pdf", "src": "pj/abeille-tour-eiffel.pdf"}]},
    {"id": "m10", "date": "2026-11-13T19:05:00+01:00", "objet": "Charte Graphique", "avatar": "abeille", "corps": ["Princesse Inès,", "Elle t’a été présentée, la voici désormais en ta possession. Tu trouveras en pièce jointe, la charte graphique de l’abeille voyageuse !!!", "Elle est même accompagnée d’une nouvelle signature", "En espérant qu’elle te plaira.\nBonne soirée :)"], "pj": [{"nom": "CHARTE GRAPHIQUE ABEILLE VOYAGEUSE.pdf", "src": "pj/charte-graphique-abeille-voyageuse.pdf"}]},
    {"id": "m11", "date": "2026-11-13T20:46:00+01:00", "objet": "MISE EN LIGNE DU SITE WEB", "avatar": "abeille", "corps": ["Inès, la princesse reine des abeilles,", "J’ai une bonne nouvelle : tu as à nouveau un site internet rien qu’à toi, et donc une signature à jour !", "Bisous"]},
    {"id": "m12", "date": "2026-11-22T15:44:00+01:00", "objet": "Mise à jour BETA - 0.1 - Site Abeille Voyageuse", "avatar": "abeille", "corps": ["Hello Ines,", "J’espère que tu passes une bonne ballade.", "Lorsque tu iras en cours, ou lorsque tu seras sur les toilettes et que tu ne sauras pas quoi faire, de nouvelles options seront disponibles sur ton site.", "Ce n’est encore qu’une phase de test, alors j’aurai besoin de tes retours afin de vérifier que tout fonctionne correctement.", "J’attend ton feedback, et tes idées d’amélioration avec impatience !", "Une abeille joueuse."]},
    {"id": "m13", "date": "2026-11-23T21:50:00+01:00", "objet": "Nouvel e-Miel reçu !", "avatar": "abeille", "corps": ["Hello Inès,", "J’espère que tu as pu faire de jolis scores sur La Ruche, ou découvrir les définitions des Miel fléchés....", "En attendant, nous avons lancé (toutes les bzzz et moi) la boîte mail officielle de la ruche : e-Miel.", "https://abeille-voyageuse.github.io/abeille-voyageuse/#archives", "Dessus, tu y trouveras un lecteur de miel. Il te permettra d’avoir un historique de tous les miels reçus de la newsletter, avec les pièces jointes, et ce depuis la création !", "En espérant que ça te plaise.", "Toute la ruche travaille à l’élaboration de nouvelles idées pour ton site, alors reste connectée !"]},
    {"id": "m14", "date": "2026-11-26T13:29:00+01:00", "objet": "UPDATE - Nouveaux Jeux", "avatar": "abeille", "corps": ["Chère Inès,", "Aujourd’hui est un grand jour puisque **DEUX** nouveaux jeux font leur apparition sur le site :", "**MielMory :**", "*Retourne deux cartes à la fois pour retrouver les paires. Moins tu fais de coups, meilleur est ton record.*", "**Bzzz en vol :**", "*Évite les ronces, butine les fleurs.*", "J’espère que ces deux jeux feront leur effet. J’ai fait en sorte qu’ils soient prêts avant ton cours de No Code au cas où tu aies besoin de t’évader 5 minutes. Ça marche aussi entre deux sessions de révisions.", "Mieleusement,\nL’abeille Joueuse."]},
    {"id": "m15", "date": "2026-12-22T19:46:00+01:00", "objet": "UPDATE - ABEILLE VOYAGEUSE 2.0", "avatar": "abeille", "corps": [
      "Mail : hariscainines@orange.fr",
      "Objet : UPDATE - ABEILLE VOYAGEUSE 2.0",
      "Chère Inès,",
      "J'espère que tu vas bien, et surtout, que tes abeilles ne te manquent pas.",
      "Aujourd'hui, ta ruche s'agrandit (*avec plusieurs nouvelles fonctionnalités)... Je suis presque sûr qu'elles te plairont.",
      "Ce mail sert donc de guide pour cette mise à jour !",
      "**1. L'onglet Jeux**",
      "J'ai repensé l'onglet jeux afin qu'il soit plus ergonomique. En effet, avec l'arrivée du Yams et du Rami, tu as beaucoup de jeux, et tu devais scroller pour choisir le jeu de ton choix.",
      "Désormais, la présentation a été revisitée, avec de toutes nouvelles icônes.",
      "Pour y accéder :",
      "1. Ouvre le site",
      "2. Sélectionne l'onglet jeux dans ta barre de navigation",
      "3. Sélectionne le jeu auquel tu veux jouer",
      "4. Clique sur son icône",
      "**2. Le Yams devient multijoueur**",
      "Jusqu'à maintenant, tu ne pouvais affronter que Bzzz.",
      "Maintenant, il est possible d'affronter une autre personne dans une partie, et ça fonctionne à distance (*oui, même si tu veux jouer avec quelqu'un qui habite en Irlande*).",
      "**Comment créer une partie :**",
      "1. Ouvre l'onglet Jeux",
      "2. Sélectionne Yathzee Contre Bzzz",
      "3. Choisis \"Jouer à deux à distance\"",
      "4. Choisis ton pseudo",
      "5. Clique sur Créer une partie",
      "6. Bzzz te donne le code : copie-le et envoie le à ton adversaire",
      "**Comment rejoindre une partie :**",
      "1. Ouvre l'onglet Jeux",
      "2. Sélectionne Yathzee Contre Bzzz",
      "3. Choisis \"Jouer à deux à distance\"",
      "4. Saisis le code que ton adversaire t'a envoyé.",
      "5. Clique sur rejoindre.",
      "Ensuite, la partie peut commencer.",
      "**3. L'application Abeille Voyageuse**",
      "La plus grande nouveauté de l'abeille voyageuse, tu peux maintenant installer l'application abeille voyageuse et toujours avoir Bzzz dans ton téléphone, partout où tu vas (*même lorsque tu n'as pas de connexion*).",
      "Pour ça, pas besoin de passer par l'App Store, il s'agit d'une Progressive Web App (*c'est le nom compliqué pour dire que c'est une application que tu peux télécharger directement depuis le site*).",
      "**Tutoriel :**",
      "1. Ouvre L'Abeille Voyageuse dans Safari",
      "2. Appuie sur les trois petits points, puis sur le bouton \"Partager\"",
      "3. Descends jusqu'à voir \"Sur l'écran d'accueil\"",
      "4. Choisis le nom de ton application",
      "5. Appuie sur \"Ajouter\"",
      "Si tu utilises Google Chrome sur Mac, tu peux aussi avoir l'application sur Ordinateur !",
      "J'ai hâte que tu découvres toutes ces nouvelles fonctionnalités.",
      "En espérant que toutes ces nouveautés te feront plaisir.",
      "Mieleusement,",
      "L'abeille joueuse."
    ]},
    {"id": "m16", "date": "2026-12-26T18:00:00+01:00", "avatar": "abeille", "objet": "EARLY ACCESS - Dashboard de l'Abeille Voyageuse", "corps": ["BzzzBzzzz 🎄,", "Je te présente le dashboard de L’abeille Voyageuse, un espace personnel pour que tu organises tes journées à ta manière !\nIl est accessible depuis le site directement, mais aussi à cette adresse :\nhttps://abeille-voyageuse.github.io/dashboard/", "**AUJOURD’HUI**\nLe programme du jour, les tâches à faire et la ruche d’habitudes, réunis sur une page.", "**MA SEMAINE**\nUn calendrier par jour ou par semaine, relié à Google Agenda depuis ton compte, avec les agendas partagés.\nAjout et modification d’événements : date, heure, couleur (les mêmes que Google Agendas), lieu, et notes.\nLes agendas peuvent être masqués sans rien supprimer dans Google. Tu choisis l'affichage qui te convient le mieux.\nLes tâches de ton choix s’y affichent aussi.", "**TÂCHES**\nDes listes et sous-listes colorées, des sous-tâches et un tri par échéance, priorité ou titre.\nTu peux y mettre : dates, horaires, répétitions, lieu et notes\nIl est possible de glisser-déposer par appui long pour changer une tâche de liste.\nLes tâches terminées peuvent être rangées ou masquées. Une corbeille permet de restaurer ce qui a été supprimé.", "**HABITUDES**\nUne case par jour de la semaine pour suivre sa régularité.\nÇa te permettra de suivre ta consommation d'eau, où ta fabrication de miel par exemple.", "**REPAS**\nLes menus du midi et du soir, semaine par semaine, avec la possibilité de copier une semaine sur la suivante.\nUne liste de courses et des plats favoris à replacer rapidement.\nLa liste de courses est directement reliée à la Liste présente dans l'onglet \"Tâches\".", "**CULTURE**\nLivres : recherche ou scan du code-barres, et suivi des pages lues.\nFilms et séries : affiches, fiches et suivi des épisodes.\nConcerts : dates à venir, avec ajout au calendrier, mais aussi un historique entier.\nDes notes sur 5 et un avis pour garder un souvenir de ce que tu as vu ou lu.", "**MUSIQUE**\nTes playlists Apple Music, à écouter directement sur la page.", "**PERSONNALISATION**\nLe mode édition permet de déplacer, redimensionner, colorer ou masquer les blocs, d’organiser les onglets et de choisir ta propre page d’accueil.\nLe bouton Pollinisation permet à Bzzz de faire une pause, comme avant ! C'est bien Bop qui prends le relais !", "**DONNÉES**\nLes données du dashboard sont chiffrées avec votre mot de passe et synchronisées entre tes appareils.\nAttention : note toi bien ton mot de passe, car si tu le perds, ton compte est perdu à jamais...\nTu peux exporter tes données et les importer à tout moment.\nLes événements Google restent dans Google Agenda, et surtout, ça ne modifie pas ton interface Google Agendas.", "**ATTENTION :**\nIl s'agit d'une fonction en Early Access. Ça veut dire que c'est toujours en développement, mais en phase de tests afin d'avoir tes retours.\nJ'attend donc tes retours, car il doit être à ton image puisqu'il est pour toi !", "En espérant que ça te plaise,\nL'abeille planifieuse"]},
  ];
  var CLE="bzzz-mails-lus";
  var tri=MAILS.slice().sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:0;});
  var rang={};tri.slice().reverse().forEach(function(m,i){rang[m.id]=i+1;});
  var lus={};try{(JSON.parse(localStorage.getItem(CLE)||"[]")||[]).forEach(function(i){lus[i]=1;});}catch(e){}
  function sauver(){try{localStorage.setItem(CLE,JSON.stringify(Object.keys(lus)));}catch(e){}}
  /* Favoris (gardés sur l’appareil) et pastille « Nouveau » sur l’onglet e-Miel */
  var CLE_FAV="bzzz-mails-favoris",favs={};try{(JSON.parse(localStorage.getItem(CLE_FAV)||"[]")||[]).forEach(function(i){favs[i]=1;});}catch(e){}
  function sauverFav(){try{localStorage.setItem(CLE_FAV,JSON.stringify(Object.keys(favs)));}catch(e){}}
  function majPastille(){
    var n=tri.filter(function(m){return !lus[m.id];}).length;
    [].forEach.call(document.querySelectorAll("[data-pastille-mail]"),function(p){p.hidden=!n;p.title=n+(n>1?" mails non lus":" mail non lu");});
  }
  var $=function(i){return document.getElementById(i);};
  var bm=$("bm"),liste=$("bm-liste"),mailEl=$("bm-mail"),rech=$("bm-rech"),scroll=$("bm-scroll");
  if(!bm)return;
  var abeille=document.querySelector("#transition .bee"),srcAbeille=abeille?abeille.getAttribute("src"):"";
  document.addEventListener("abeille:change",function(e){
    var ancien=srcAbeille;srcAbeille=e.detail.src;
    [].forEach.call(document.querySelectorAll("#bm img"),function(i){if(i.getAttribute("src")===ancien||i.src===ancien)i.src=srcAbeille;});
  });
  
  var TREFLE_URI="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#1f4d3a"/><g fill="#f3f4e7" transform="translate(32 31) scale(.9)"><path d="M0 0C-16-6-16-26 0-19C16-26 16-6 0 0Z"/><path transform="rotate(120)" d="M0 0C-16-6-16-26 0-19C16-26 16-6 0 0Z"/><path transform="rotate(240)" d="M0 0C-16-6-16-26 0-19C16-26 16-6 0 0Z"/></g><path d="M32 32Q33 43 38 50" stroke="#f3f4e7" stroke-width="3" fill="none" stroke-linecap="round"/></svg>');
  var courant=null,filtre="tous";
  $("bm-logo").src=srcAbeille||TREFLE_URI;$("bm-attente-bee").src=srcAbeille||TREFLE_URI;
  function fmt(d,long){
    var o=long?{weekday:"long",day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"}:{day:"numeric",month:"short"};
    o.timeZone="Europe/Paris";
    try{return new Date(d).toLocaleString("fr-FR",o);}catch(e){return d;}
  }
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
  function avatar(m){var ab=!!(m&&m.avatar==="abeille"&&srcAbeille),a=el("span","bm-av"+(ab?" ab":""));a.setAttribute("aria-hidden","true");var i=document.createElement("img");i.alt="";i.src=ab?srcAbeille:TREFLE_URI;a.appendChild(i);return a;}
  function ajouterTexte(n,t){
    t.split("\n").forEach(function(seg0,k){
      if(k)n.appendChild(document.createElement("br"));
      seg0.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).forEach(function(part){
        var cont=n,seg=part,mm;
        if((mm=/^\*\*([^*]+)\*\*$/.exec(part))){cont=document.createElement("strong");n.appendChild(cont);seg=mm[1];}
        else if((mm=/^\*([^*]+)\*$/.exec(part))){cont=document.createElement("em");n.appendChild(cont);seg=mm[1];}
        if(seg)ajouterSeg(cont,seg);
      });
    });
  }
  function ajouterSeg(n,seg){
    {
      var re=/https?:\/\/[^\s<>«»)]+/g,i=0,r;
      while((r=re.exec(seg))){
        var u=r[0].replace(/[.,;:!?]+$/,"");
        if(r.index>i)n.appendChild(document.createTextNode(seg.slice(i,r.index)));
        var a=el("a","bm-lien",u);a.href=u;a.target="_blank";a.rel="noopener noreferrer";n.appendChild(a);
        i=r.index+u.length;re.lastIndex=i;
      }
      if(i<seg.length)n.appendChild(document.createTextNode(seg.slice(i)));
    }
  }
  function extrait(m){return (m.corps[0]||"").replace(/\s+/g," ").slice(0,110);}
  /* Liste dans la boîte mail */
  function visibles(){
    var q=rech.value.trim().toLowerCase();
    return tri.filter(function(m){
      if(filtre==="nonlus"&&lus[m.id])return false;
      if(filtre==="favoris"&&!favs[m.id])return false;
      return !q||(m.objet+" "+m.corps.join(" ")).toLowerCase().indexOf(q)>=0;
    });
  }
  function dessinerListe(){
    $("bm-n-tous").textContent=tri.length;$("bm-n-fav").textContent=tri.filter(function(m){return favs[m.id];}).length;majPastille();
    $("bm-n-nonlus").textContent=tri.filter(function(m){return !lus[m.id];}).length;
    liste.innerHTML="";
    var v=visibles();
    if(!v.length){var l=el("li");l.appendChild(el("div","bm-vide",filtre==="favoris"&&!rech.value?"Aucun favori pour l’instant. Touche l’étoile dans un mail pour le garder ici.":(filtre==="nonlus"&&!rech.value?"Tous les mails sont lus. Bzzz est content.":"Aucun mail ne correspond.")));liste.appendChild(l);return;}
    v.forEach(function(m){
      var li=el("li"),b=el("button","bm-item"+(lus[m.id]?"":" nl"));
      b.type="button";b.dataset.id=m.id;
      if(courant&&courant.id===m.id)b.setAttribute("aria-current","true");
      var t=el("span","bm-it"),l1=el("span","bm-l1");
      l1.appendChild(el("span","bm-exp",EXPEDITEUR.nom));
      var dr=el("span","bm-droite");if(m.pj&&m.pj.length){var cl=el("span","bm-clip");cl.innerHTML=CLIP;cl.setAttribute("role","img");cl.setAttribute("aria-label",m.pj.length+" pièce(s) jointe(s)");dr.appendChild(cl);}if(!lus[m.id])dr.appendChild(el("span","bm-new","Nouveau"));if(favs[m.id]){var et=el("span","bm-etoile","★");et.setAttribute("role","img");et.setAttribute("aria-label","Favori");dr.appendChild(et);}var tm=el("time",null,fmt(m.date));tm.dateTime=m.date;dr.appendChild(tm);l1.appendChild(dr);
      t.appendChild(l1);t.appendChild(el("span","bm-obj",m.objet));t.appendChild(el("span","bm-ext",extrait(m)));
      b.appendChild(avatar(m));b.appendChild(t);
      b.addEventListener("click",function(){lire(m.id);});
      li.appendChild(b);liste.appendChild(li);
    });
  }
  /* Lecture d’un mail */
  function majFavBtn(){
    var b=$("bm-fav");if(!b||!courant)return;
    var f=!!favs[courant.id];b.disabled=false;b.setAttribute("aria-pressed",f?"true":"false");$("bm-fav-ic").textContent=f?"★":"☆";
  }
  $("bm-fav").addEventListener("click",function(){
    if(!courant)return;
    var id=courant.id;
    if(favs[id])delete favs[id];
    else{favs[id]=1;if(window.abeilleSucces)abeilleSucces("mail-fav",{nb:Object.keys(favs).length});}
    sauverFav();majFavBtn();dessinerListe();
  });
  function lire(id){
    var m=tri.filter(function(x){return x.id===id;})[0];if(!m)return;
    courant=m;lus[id]=1;sauver();majFavBtn();majPastille();
    if(window.abeilleSucces)abeilleSucces("mail-lu",{lus:Object.keys(lus).length,tous:tri.every(function(x){return lus[x.id];})});
    mailEl.innerHTML="";
    var h=el("h2",null,m.objet);h.tabIndex=-1;h.id="bm-titre";mailEl.appendChild(h);
    var meta=el("div","bm-meta");meta.appendChild(avatar(m));
    var d=el("div");
    var de=el("span","bm-exp",EXPEDITEUR.nom+(EXPEDITEUR.adresse?" ":""));
    if(EXPEDITEUR.adresse){var ad=el("small",null,"<"+EXPEDITEUR.adresse+">");de.appendChild(ad);}
    d.appendChild(de);d.appendChild(el("small",null,"À : "+DESTINATAIRE));
    var dt=el("small",null,fmt(m.date,true));d.appendChild(dt);
    meta.appendChild(d);mailEl.appendChild(meta);
    var tx=el("div","bm-texte");
    m.corps.forEach(function(t){var pe=el("p");ajouterTexte(pe,t);tx.appendChild(pe);});
    mailEl.appendChild(tx);
    if(m.pj&&m.pj.length)mailEl.appendChild(blocPJ(m));
    var s=el("div","bm-sign");if(srcAbeille){var ab=document.createElement("img");ab.alt="";ab.src=srcAbeille;ab.className="bm-sign-bee";s.appendChild(ab);}var st=el("div");st.appendChild(document.createTextNode(SIGNATURE_NOM));st.appendChild(el("span",null,SIGNATURE_SLOGAN));s.appendChild(st);mailEl.appendChild(s);
    var i=tri.indexOf(m);
    $("bm-plus-recent").disabled=i<=0;$("bm-plus-ancien").disabled=i>=tri.length-1;
    $("bm-plus-recent").dataset.cible=i>0?tri[i-1].id:"";
    $("bm-plus-ancien").dataset.cible=i<tri.length-1?tri[i+1].id:"";
    bm.classList.add("lecture");
    scroll.scrollTop=0;
    dessinerListe();
    h.focus({preventScroll:true});
  }
  $("bm-retour").addEventListener("click",function(){bm.classList.remove("lecture");dessinerListe();var a=liste.querySelector('[aria-current="true"]')||liste.querySelector("button");if(a)a.focus();});
  ["bm-plus-recent","bm-plus-ancien"].forEach(function(i){$(i).addEventListener("click",function(){if(this.dataset.cible)lire(this.dataset.cible);});});
  rech.addEventListener("input",function(){dessinerListe();});
  document.querySelectorAll(".bm-filtre").forEach(function(b){b.addEventListener("click",function(){
    filtre=b.dataset.f;
    document.querySelectorAll(".bm-filtre").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false");});
    dessinerListe();
  });});
  /* Pièces jointes */
  var CLIP='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.9-8.9a3.3 3.3 0 0 1 4.7 4.7l-8.9 8.9a1.7 1.7 0 0 1-2.4-2.4l8.2-8.2"/></svg>';
  var LIB={image:"Image",pdf:"PDF",audio:"Audio",video:"Vidéo",fichier:"Fichier"};
  function typePJ(p){
    if(p.type)return p.type;
    var u=(p.src||"").toLowerCase();
    if(u.indexOf("data:image")===0)return "image";
    var e=u.split(/[?#]/)[0].split(".").pop();
    if(/^(jpe?g|png|gif|webp|svg|avif)$/.test(e))return "image";
    if(e==="pdf")return "pdf";
    if(/^(mp3|m4a|wav|ogg|aac)$/.test(e))return "audio";
    if(/^(mp4|webm|mov|m4v)$/.test(e))return "video";
    return "fichier";
  }
  function blocPJ(m){
    var w=el("div","bm-pjs");w.appendChild(el("h3",null,"Pièces jointes · "+m.pj.length));
    var g=el("ul","bm-pj-liste");
    m.pj.forEach(function(p,i){
      var t=typePJ(p),li=el("li"),b=el("button","bm-pj");
      b.type="button";b.setAttribute("aria-label","Ouvrir la pièce jointe : "+(p.nom||LIB[t]));
      var v=el("span","bm-pj-vignette");
      if(t==="image"){var im=document.createElement("img");im.alt="";im.loading="lazy";im.src=p.src;v.appendChild(im);}
      else v.appendChild(el("b",null,LIB[t]));
      b.appendChild(v);b.appendChild(el("span","bm-pj-nom",p.nom||LIB[t]));
      if(p.taille)b.appendChild(el("small",null,p.taille));
      b.addEventListener("click",function(){ouvrirPJ(m,i,b);});
      li.appendChild(b);g.appendChild(li);
    });
    w.appendChild(g);return w;
  }
  var visu=$("bm-visu"),vCorps=$("bm-visu-corps"),pjMail=null,pjIdx=0,pjFocus=null;
  function afficherPJ(){
    var p=pjMail.pj[pjIdx],t=typePJ(p),c;
    vCorps.innerHTML="";vCorps.className="bm-visu-corps";
    if(t==="image"){c=document.createElement("img");c.src=p.src;c.alt=p.legende||p.nom||"Image jointe";c.addEventListener("click",function(){vCorps.classList.toggle("zoom");});}
    else if(t==="pdf"){c=document.createElement("iframe");c.src=p.src;c.title=p.nom||"PDF joint";}
    else if(t==="audio"){c=document.createElement("audio");c.controls=true;c.src=p.src;}
    else if(t==="video"){c=document.createElement("video");c.controls=true;c.playsInline=true;c.src=p.src;}
    else c=el("div",null,"Cette pièce jointe ne peut pas être affichée ici : utilise « Télécharger ».");
    vCorps.appendChild(c);
    if(p.legende)vCorps.appendChild(el("div","bm-visu-leg",p.legende));
    $("bm-visu-nom").textContent=p.nom||LIB[t];
    $("bm-visu-pos").textContent=pjMail.pj.length>1?(pjIdx+1)+" sur "+pjMail.pj.length:"";
    var o=$("bm-visu-ouvrir"),d=$("bm-visu-dl");
    o.href=p.src;o.hidden=p.src.indexOf("data:")===0;
    d.href=p.src;d.setAttribute("download",p.nom||"");
    $("bm-visu-prec").hidden=$("bm-visu-suiv").hidden=pjMail.pj.length<2;
  }
  function fondInerte(on){[".bm-top",".bm-corps"].forEach(function(q){var e=bm.querySelector(q);if(e){if(on)e.setAttribute("inert","");else e.removeAttribute("inert");}});}
  function ouvrirPJ(m,i,depuis){if(window.abeilleSucces)abeilleSucces("pj",{});pjMail=m;pjIdx=i;pjFocus=depuis;visu.hidden=false;fondInerte(true);afficherPJ();$("bm-visu-fermer").focus();}
  function fermerPJ(){
    if(visu.hidden)return;
    visu.hidden=true;vCorps.innerHTML="";fondInerte(false);pjMail=null;
    if(pjFocus&&document.contains(pjFocus))pjFocus.focus();
  }
  function aller(d){if(!pjMail||pjMail.pj.length<2)return;pjIdx=(pjIdx+d+pjMail.pj.length)%pjMail.pj.length;afficherPJ();}
  $("bm-visu-fermer").addEventListener("click",fermerPJ);
  $("bm-visu-prec").addEventListener("click",function(){aller(-1);});
  $("bm-visu-suiv").addEventListener("click",function(){aller(1);});
  document.addEventListener("keydown",function(e){
    if(visu.hidden)return;
    if(e.key==="Escape"){e.preventDefault();fermerPJ();return;}
    var tg=e.target&&e.target.tagName;
    if((e.key==="ArrowLeft"||e.key==="ArrowRight")&&tg!=="AUDIO"&&tg!=="VIDEO"&&tg!=="IFRAME"){e.preventDefault();aller(e.key==="ArrowLeft"?-1:1);return;}
    if(e.key!=="Tab")return;
    var f=Array.prototype.filter.call(visu.querySelectorAll("button,a[href]"),function(n){return !n.hidden&&n.offsetParent!==null;});
    if(!f.length)return;
    var a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}
    else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}
  });
  window.addEventListener("hashchange",fermerPJ);
  dessinerListe();
})();
