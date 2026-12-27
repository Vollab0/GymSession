# Mémoire du projet GymSession

À lire avant toute modification, par une IA ou un humain. L'app Android s'appelle « Séances » sur le téléphone et sert à noter ses séances de sport en cliquant plutôt qu'en écrivant. Le README, en anglais, s'adresse au public.

## Principes à respecter

- Le moins d'appuis et de saisie clavier possible. Seule la création d'un exercice demande d'écrire.
- Interface sobre, moderne, intuitive, en français, avec thème sombre et clair selon le téléphone.
- Les séances des utilisateurs ne doivent jamais être perdues lors d'une mise à jour.
- Le dépôt est public : jamais de clé de signature, de mot de passe ni de séances personnelles dedans. Les exemples viennent de `tests/exemple.json`.

## Organisation

- `app/` : toute l'interface, en HTML, CSS et JavaScript, sans framework ni dépendance.
  - `data.js` : liste des exercices, réglages de poids.
  - `app.js` : écrans, gestes, export et import CSV.
  - `style.css`, `archivo.woff2` (police Archivo).
- `android/` : enveloppe native minimale (une activité Java avec une WebView), sans Gradle ni AndroidX.
- `download/` : dernier APK signé, celui que les gens téléchargent.
- `tests/` : tests Playwright (Python) et `captures.py`, qui refait les captures du README.

`app/index.html` s'ouvre directement dans un navigateur pour essayer l'interface.

## Lien entre l'interface et Android

L'objet JavaScript `window.Android` n'existe que dans l'APK :

- `load()` et `save(json)` : lecture et écriture de `seances.json`, dans l'espace privé de l'app. Dans un navigateur, `localStorage` prend le relais.
- `exportFile(nom, texte)` : Android répond par `onExported(ok)`, ou rien si l'utilisateur annule.
- `importFile()` : Android répond par `onImported(base64)`, ou `null` si le fichier est illisible.
- Le bouton retour appelle `appBack()`, qui renvoie `false` quand il faut quitter l'app.

## Données

`{sessions, custom}`

- Séance : `{id, d: 'AAAA-MM-JJ', t: 'push'|'pull'|'legs'|'cardio', x: [...], at}`
- Musculation : `{ex, s: [{r: reps, w: kg}], f}`. Cardio : `{ex, min, km, f}`.
- `f` : 1 Facile, 2 Bon poids, 3 Dur.
- `custom` : exercices créés par l'utilisateur ou par un import.

## CSV

Séparateur `;`, une ligne par série, colonnes :
`seance;date;type;exercice;categorie;poids_compte;serie;repetitions;poids_kg;duree_min;distance_km;ressenti`

Une séance déjà présente (même identifiant ou même contenu) est ignorée à l'import, pas mise à jour.

## Construire l'APK

Il faut un JDK 11 ou plus, `zip`, et dans le SDK Android `build-tools` (testé avec 35.0.1) et `platforms/android-34`.

    ANDROID_HOME=/chemin/sdk KEYSTORE=/chemin/seances.jks KEYPASS=motdepasse android/build.sh

- Augmenter `versionCode` et `versionName` dans `android/AndroidManifest.xml` à chaque version.
- Signer avec la clé d'origine, que le propriétaire du dépôt garde chez lui (« Cle de signature.zip »). Avec une autre clé, Android refuse la mise à jour.
- Ne pas changer le nom de paquet `app.seances`.

## Lancer les tests

    pip install playwright && playwright install chromium
    cd tests && mkdir -p sortie && python3 1_csv.py && python3 2_import_apk.py && python3 3_gestes.py

`2_import_apk.py` utilise des fichiers créés par `1_csv.py`. Ces tests simulent la partie Android ; l'APK se vérifie sur un téléphone.

## Publier une version

1. Lancer les tests, puis augmenter la version dans le manifeste.
2. Si l'interface a changé, lancer `python3 tests/captures.py`.
3. Construire et signer l'APK.
4. Copier l'APK dans `download/GymSession.apk` (le lien du README pointe dessus) et mettre à jour le numéro de version dans le README.
