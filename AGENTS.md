# Mémoire du projet GymSession

À lire avant toute modification, par une IA ou un humain. L'app Android « Gym Session » sert à noter ses séances de sport en cliquant plutôt qu'en écrivant. Le README, en anglais, s'adresse au public.

## Principes à respecter

- Le moins d'appuis et de saisie clavier possible. Seule la création d'un exercice demande d'écrire.
- Interface sobre, moderne, intuitive, avec thème sombre et clair selon le téléphone.
- Les séances des utilisateurs ne doivent jamais être perdues lors d'une mise à jour.
- Le dépôt est public : jamais de clé de signature, de mot de passe ni de séances personnelles dedans. Les exemples viennent de `tests/exemple.json`.

## Organisation

- `app/` : toute l'interface, en HTML, CSS et JavaScript, sans framework ni dépendance.
  - `data.js` : liste des exercices, réglages de poids.
  - `i18n.js` : tous les textes, groupes musculaires et noms d'exercices, en 6 langues (fr, en, es, de, it, pt).
  - `body.js` : tracés du corps (licence MIT, à créditer). `muscles.js` : muscles de chaque exercice, devinette pour les exercices créés, calcul du volume, dessin.
  - `coach.js` : séances proposées, textes et calendrier des rappels, écrans associés.
  - `calories.js` : profil, estimation des calories, écran de la journée, saisie du cardio.
  - `app.js` : écrans, gestes, export et import CSV.
  - `style.css`, `archivo.woff2` (police Archivo).
- `android/` : enveloppe native minimale (une activité Java avec une WebView, `Reminders.java` pour les notifications, `Widgets.java` pour les widgets), sans Gradle ni AndroidX.
- `tests/` : tests Playwright (Python), `captures.py`, qui refait les captures du README, et `image_widgets.py`, qui refait l'image des widgets.

`app/index.html` s'ouvre directement dans un navigateur pour essayer l'interface.

## Langues

- Aucun texte visible en dur dans `app.js` : tout passe par `t('clé', {variables})`.
- Un nouvel exercice s'ajoute dans `data.js` (nom français) et dans `NAMES` (les 5 autres langues), ainsi que ses muscles dans `muscles.js`. Ne jamais changer un identifiant existant : les séances enregistrées s'y réfèrent.
- `db.lang` vide : langue du téléphone, anglais si elle n'est pas proposée.
- `tests/4_langues.py` signale les traductions manquantes et les textes qui débordent.

## Muscles

- Une série compte 1 pour un muscle principal, 0,5 pour un secondaire ; en cardio, 10 minutes comptent pour une série.
- La couleur dépend du muscle (push rouge, pull bleu, legs jaune), pas de la séance : c'est voulu.

## Séances proposées et rappels

- `suggest(type)` part des exercices les plus fréquents des 4 dernières séances du type, aux dernières valeurs (un cran de plus si c'était facile), et ajoute un exercice par muscle principal oublié.
- Désactivés par défaut. Réglage : `db.rem = {on, every, time, since}`.
- L'interface calcule les 10 prochains rappels (`plan()`) et les envoie à Android à chaque enregistrement. Android n'a aucune logique : il affiche et programme le suivant. Le dixième annonce que les rappels s'arrêtent.
- L'alarme doit rester exacte : avec `setAndAllowWhileIdle`, Android s'autorisait plus d'un jour de retard.
- Au toucher d'une notification, la page vient lire le type avec `launchType()`, à son démarrage ou sur `onLaunch()`. Ne pas lui pousser le type : elle peut ne pas être encore chargée.

## Calories

- Calories nettes (en plus du repos) : `MET × poids × durée − métabolisme de base sur cette durée`, arrondies à 5. Ainsi elles s'ajoutent à la dépense du jour sans compter le repos deux fois.
- MET du Compendium 2024 ; marche et course selon la vitesse avec les équations de l'ACSM. Musculation : 3 minutes par série, repos compris, sans tenir compte du poids soulevé.
- Dépense du jour : Mifflin-St Jeor × 1,2 à 1,4 selon 5 niveaux de pas (2 000 à 10 000), plus la marche de ces pas, plus le sport. Masquée avant 18 ans. C'est une dépense, jamais un objectif ni un régime.
- Avec Band 10 (`me.src === 'band'`, choix du profil, visible seulement si l'app Band 10 est installée) : repos (métabolisme de base × 1,1 pour la digestion) + `max(calories actives du bracelet, sport noté)`. Jamais la somme : le propriétaire porte son bracelet pendant le sport. Le chiffre monte donc au fil de la journée. Un jour sans mesure reprend le calcul par pas ; aujourd'hui, une synchro de moins de 6 h vaut « 0 pour l'instant ». Le calcul existe en double : `dayOf` et `measured` (calories.js), `Kcal` et `Band10.today` (Java).
- `Band10.java` reçoit les mesures par `ContentProvider.call` (`app.seances.band10`, méthode `put`), à chaque synchro du bracelet. Pas de Health Connect (refusé par le propriétaire). Il vérifie le nom et le certificat de l'appelant, ne laisse rien lire, et garde le fichier hors sauvegarde (`getNoBackupFilesDir`) : ces mesures ne doivent pas quitter le téléphone.
- Cardio : seuls `min` et `km` sont enregistrés, la vitesse est recalculée. Quand la durée change, la dernière valeur saisie (vitesse ou distance) est gardée.

## Widgets

- Quatre widgets natifs dans `Widgets.java` : `Muscles`, `Next` (séance proposée), `Week`, `Kcal` (dépense du jour, sport compris : seulement le nombre, le mot « calories » dessous et une grande flamme à droite, sur un fond « verre » translucide, d'après une image fournie par le propriétaire). Mises en page `res/layout/w_*.xml`, dont le contenu par défaut sert d'aperçu dans le sélecteur.
- `widgetData()` (coach.js) envoie les séances récentes et les textes déjà traduits à chaque enregistrement. Android ne calcule que ce qui dépend du jour et redessine à minuit.
- Les quatre widgets partagent le même style : fond « verre » (`w_glass`), transparent à 15 % à la demande du propriétaire, textes secondaires en `w_glass_mute`, d'après des images fournies par le propriétaire.
- `Muscles` : période (7 ou 30 jours) gardée par widget, dans les préférences `p<id>`. Les deux corps sont dessinés d'avance ; le choix ne fait qu'une mise à jour partielle, pour garder les animations. Depuis Android 12, le choix est un `Switch` (`layout-v31`) dont la pastille glisse ; avant, deux textes. Garder les deux mises en page identiques. Dans le widget, contrairement à l'app : couleurs pleines et vives, sans halo ni intensité selon le volume, avec un contour clair (choix du propriétaire, pour la lisibilité).
- `Next` et `Week` : titre et nombre dessinés dans la police de l'app (`title()`), bouton rond à contour plein et intérieur translucide, comme la flamme.
- `Next` : fond neutre (jamais un aplat de couleur, refusé par le propriétaire), sans corps ; la couleur du type ne sert qu'au titre, aux repères et à la flèche ; les lignes se partagent la hauteur.
- Les textes du sélecteur et des aperçus sont dans `res/values*/strings.xml`, en 6 langues.
- `node android/corps.mjs` régénère les `corps_*.xml` si `body.js` change ; `python3 android/apercus.py` refait les images d'aperçu.
- `Kcal` dessine le texte avec `res/font/chiffres.ttf` et `mot.ttf`, extraits de la police de l'app par `python3 android/police.py` (chiffres, Push, Pull, Legs, et le mot « calories » dans les 6 langues, à compléter si on ajoute une langue). `python3 android/flamme.py` refait la flamme. Android ne permet pas à un widget de flouter le fond d'écran.
- Une mise en page de widget n'accepte que certaines vues (pas de `Space` ni de `View`). Les erreurs sortent dans logcat sous `GymSession`.

## Lien entre l'interface et Android

L'objet JavaScript `window.Android` n'existe que dans l'APK :

- `load()` et `save(json)` : lecture et écriture de `seances.json`, dans l'espace privé de l'app. Dans un navigateur, `localStorage` prend le relais.
- `exportFile(nom, texte)` : Android répond par `onExported(ok)`, ou rien si l'utilisateur annule.
- `importFile()` : Android répond par `onImported(base64)`, ou `null` si le fichier est illisible.
- `setWidgets(json)` : données des widgets.
- `band()` : mesures de Band 10 `{synced, days: {'AAAA-MM-JJ': [pas, kcal actives]}}`, `{}` si rien n'est encore arrivé, `null` si l'app n'est pas installée. Android signale un envoi par `onBand()`.
- `launchType()` renvoie `push`, `pull`, `legs` (séance proposée), `recap`, `recap30`, `kcal`, `add` ou `home`, selon la notification ou le widget touché.
- `setReminders(json, canal)`, `testReminder(...)`, `notifState()`, `askNotif()` et `openNotifSettings()` : rappels. Android signale un changement d'autorisation par `onNotifState()`.
- Le bouton retour appelle `appBack()`, qui renvoie `false` quand il faut quitter l'app.

## Données

`{sessions, custom, lang, rem, me, meHide}`

- Séance : `{id, d: 'AAAA-MM-JJ', t: 'push'|'pull'|'legs'|'cardio', x: [...], at}`
- Musculation : `{ex, s: [{r: reps, w: kg}], f}`. Cardio : `{ex, min, km, f}`.
- `me` : profil `{kg, cm, age, sex: 'h'|'f', steps: 2000|4000|6000|8000|10000, src?: 'band'}` (la 2.0 enregistrait `act: 0|1|2`, encore lu), absent tant qu'il n'est pas rempli. `meHide` : invitation masquée.
- `f` : 1 Facile, 2 Bon poids, 3 Dur.
- `custom` : exercices créés par l'utilisateur ou par un import. `m: [[principaux], [secondaires]]` seulement si l'utilisateur a choisi les muscles, sinon ils sont devinés d'après le nom.

## CSV

Séparateur `;`, une ligne par série, colonnes :
`seance;date;type;exercice;categorie;poids_compte;serie;repetitions;poids_kg;duree_min;distance_km;ressenti;muscles`

En-têtes toujours en français, valeurs dans la langue de l'app. L'import reconnaît les valeurs des 6 langues. `muscles` (`chest df / tri`) n'est rempli que pour les exercices créés dont les muscles ont été choisis, et peut manquer.

Une séance déjà présente (même identifiant ou même contenu) est ignorée à l'import, pas mise à jour.

## Construire l'APK

Il faut un JDK 11 ou plus, `zip`, et dans le SDK Android `build-tools` (testé avec 35.0.1) et `platforms/android-34`.

    ANDROID_HOME=/chemin/sdk KEYSTORE=/chemin/seances.jks KEYPASS=motdepasse android/build.sh

- Augmenter `versionCode` et `versionName` dans `android/AndroidManifest.xml` à chaque version.
- Signer avec la clé d'origine, que le propriétaire du dépôt garde chez lui (« Cle de signature.zip »). Avec une autre clé, Android refuse la mise à jour.
- Ne pas changer le nom de paquet `app.seances`.

## Lancer les tests

    pip install playwright && playwright install chromium
    bash tests/tout.sh

`2_import_apk.py` utilise des fichiers créés par `1_csv.py`. Ces tests simulent la partie Android ; l'APK se vérifie sur un téléphone.

## Publier une version

1. Lancer les tests, puis augmenter la version dans le manifeste.
2. Si l'interface a changé, lancer `python3 tests/captures.py` ; si les widgets ont changé, `python3 tests/image_widgets.py`.
3. Pousser sur `main` : (l'APK n'est jamais mis dans le dépôt, il est seulement dans les releases) `.github/workflows/release.yml` relance les tests, reconstruit et signe l'APK, puis crée la release `vX.Y.Z` si elle n'existe pas encore. La clé et son mot de passe sont dans les secrets du dépôt `KEYSTORE_BASE64` et `KEYPASS` ; ne jamais les afficher ni les passer à l'étape des tests. Les messages de commit servent de liste des nouveautés : les écrire en anglais, pour le public.
