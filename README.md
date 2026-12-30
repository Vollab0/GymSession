# GymSession — log a workout in a few taps

**GymSession** is an Android app for logging gym sessions **by tapping instead of typing**. Pick the exercise,
the sets, the reps and the weight; next time, everything is already filled in.

**[⬇ Download the APK](https://github.com/Vollab0/GymSession/releases/latest/download/GymSession.apk)**
([latest release](https://github.com/Vollab0/GymSession/releases/latest), Android 8 or later, about 500 KB). Available in **English, French, Spanish, German, Italian and Portuguese**.

<p>
  <img src="docs/screenshots/home.png" alt="Home: list of sessions, each with a loaded barbell showing its exercises" width="260">
  <img src="docs/screenshots/repeat-last.png" alt="Push session: exercises from the last push session, each with a one-tap add button" width="260">
  <img src="docs/screenshots/log-exercise.png" alt="Logging an exercise: buttons for sets and reps, a ruler for the weight, and how it felt" width="260">
</p>

> **Built with an AI coding agent.** I specified each feature, chose the direction and test the app on my own
> phone; the code was written by **Claude** (Anthropic). [`AGENTS.md`](AGENTS.md) is the project memory (in French)
> that any AI agent, or human, should read before changing the code.

## Why

I used to log my workouts in a notes app, typing lines like `4x10 : rowing 15kg` after every session.
It was slow, and finding last week's weight meant scrolling through text. In GymSession, the only thing
to type is the name of an exercise that is not in the list yet.

## Features

- **Repeat the last session**: a new Push session lists the exercises of the previous one, and one tap on `+`
  logs an exercise with the same sets, reps and weight.
- **Tap-only logging**: buttons for sets and reps, a ruler to drag for the weight, and support for a weight
  that changes from one set to the next (12 kg, then 14 kg).
- **Muscles worked**: a see-through body, front and back, lights up as you add exercises: red for push muscles, blue for pull,
  yellow for legs. A recap over 7 or 30 days shows what you trained and what you left out.
- **Suggested sessions**: the app picks the type of session you have left aside the longest and builds it from your usual exercises
  and your last weights. One tap adds it for today.
- **Reminders** (off by default): a notification after 1 to 4 days without a session, at the time you choose. Tap it to open the suggested session.
- **Four home screen widgets**: the muscles worked over the last 7 or 30 days, the next suggested session, your week day by day
  with a button to add a session, and a small one with the calories of the day. Long press the home screen, then Widgets, then Gym Session.
- **Calories**: an estimate per exercise, per session and per day, from your weight, height, age and sex. The day view adds
  what your body burns without exercise, based on your usual number of steps or, with a Xiaomi Smart Band 10, on what the band measured:
  the author's Band 10 app hands it over directly, on the phone. The choice appears in the profile when that app is installed.
- **Speed and distance**: for cardio, enter either one with the duration and the other is worked out.
- **How it felt**: easy, right weight or hard. After an "easy", the app suggests a heavier weight next time.
- **62 exercises** sorted by Push, Pull, Legs and Cardio, plus your own. For yours, the muscles are guessed from the name
  and can be changed by tapping the body.
- **The loaded barbell**: each session is drawn as a bar with one plate per exercise; the more sets, the taller the plate.
- **List and calendar views**, with a filter by type of session.
- **Swipe left to delete, long press to select several sessions**, with an undo button each time.
- **CSV export and import**, to back up your sessions or open them in Excel or Google Sheets.
- **Six languages**, exercise names included. The app follows the phone's language, or the one you choose in the settings.
- **Light and dark themes**, following the phone.

<p>
  <img src="docs/screenshots/muscles.png" alt="Muscles trained over the last 7 days, on a body seen from the front and the back" width="260">
  <img src="docs/screenshots/session-muscles.png" alt="Muscles worked in one session, with the number of sets for each" width="260">
  <img src="docs/screenshots/suggested.png" alt="A suggested Legs session, with the exercises to keep or leave out" width="260">
  <img src="docs/screenshots/calories.png" alt="Calories burned in a day, with the week and the detail of each exercise" width="260">
</p>

<p>
  <img src="docs/screenshots/session-type.png" alt="Choosing the type of session: Push, Pull, Legs or Cardio" width="200">
  <img src="docs/screenshots/calendar.png" alt="Calendar view, one color per type of session" width="200">
  <img src="docs/screenshots/select.png" alt="Selecting several sessions to delete them" width="200">
  <img src="docs/screenshots/home-light.png" alt="Home in the light theme" width="200">
  <img src="docs/screenshots/languages.png" alt="Language settings: phone language or one of six languages" width="200">
</p>

<p>
  <img src="docs/screenshots/widgets.png" alt="The four widgets: muscles worked over 7 days, calories of the day, next suggested session, and the current week" width="600">
</p>

*All pictures use sample data. The widgets picture is a rendering.*

## Install

1. On your phone, download [`GymSession.apk`](https://github.com/Vollab0/GymSession/releases/latest/download/GymSession.apk).
2. Open it and allow your browser to install apps when Android asks. Play Protect may show a warning,
   because the app is not on the Play Store.
3. To update, install the new version over the old one: your sessions are kept.

**Privacy**: no account, no ads, no tracking. The app does not request internet access. Its permissions are vibration and, for the reminders, notifications, alarms
and starting with the phone.

## CSV format

One line per set, separated by semicolons. The column names are always in French; the values are in the language of the app,
and a file exported in one language can be imported in any other:

```csv
seance;date;type;exercice;categorie;poids_compte;serie;repetitions;poids_kg;duree_min;distance_km;ressenti;muscles
s1;2026-12-08;Push;Barbell bench press;Push;per side;1;8;20;;;Right weight;
```

`muscles` is only filled in for your own exercises, when you have chosen their muscles.

Only `date`, `type` and `exercice` are required as columns, along with the reps (or the duration for cardio), so a file
can also be written by hand. The app shows what it found before importing and skips the sessions it already has.

## How it is built

| Part | Content |
| --- | --- |
| [`app/`](app/) | The whole interface in plain HTML, CSS and JavaScript: no framework, no dependency |
| [`android/`](android/) | Three Java classes: the activity (WebView, storage, file picker, back button), the reminders and the widgets |
| [`android/build.sh`](android/build.sh) | Builds and signs the APK with the Android SDK tools alone, without Gradle |
| [`tests/`](tests/) | Playwright tests: CSV round trip, import, touch gestures, translations, muscles, reminders, calories, Band 10 |

To try the interface without a phone, open `app/index.html` in a browser.

## Build the APK

Requires a JDK (11 or later), `zip`, and the Android SDK with `build-tools` and `platforms/android-34`.

```bash
keytool -genkeypair -keystore my-key.jks -storetype PKCS12 -alias app -keyalg RSA -keysize 3072 -validity 20000
ANDROID_HOME=/path/to/sdk KEYSTORE=$PWD/my-key.jks KEYPASS=your-password android/build.sh
```

The result is `android/GymSession.apk`. The key that signs the official APK is not in the repository, so a version you build
yourself cannot be installed over an official one: export your sessions, uninstall, then import them.

## Known limitations

- The translations were written by an AI and have not been reviewed by native speakers.
- Weights are in kilograms only.
- Calories are a rough estimate, meant for adults. Weights use a fixed 3 minutes per set, rest included, and treadmill incline is ignored.
- Some phones close background apps aggressively and may block or delay the reminders.
- The muscles worked are a simple estimate: one set counts as one for the main muscles and half for the secondary ones.
- Importing never updates a session that is already in the app, even if it was edited in the CSV file.
- The automated tests run in a desktop browser and simulate the Android side, which is checked by hand on a phone.

## Credits

- Calories: intensities from the [2024 Adult Compendium of Physical Activities](https://pacompendium.com), ACSM equations for walking and running, Mifflin-St Jeor equation for resting metabolism.
- Body drawing: [react-native-body-highlighter](https://github.com/HichamELBSI/react-native-body-highlighter) by ELABBASSI Hicham, under the MIT License ([`app/LICENSE-body.txt`](app/LICENSE-body.txt)).
- Font: [Archivo](https://fonts.google.com/specimen/Archivo), under the SIL Open Font License ([`app/OFL.txt`](app/OFL.txt)).

## License

No license: all rights reserved, except for the credited parts above. The code is public for reference.
