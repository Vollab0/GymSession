// Textes de l'interface. Une ligne par texte, dans l'ordre de LANGS. « a§b » : singulier§pluriel.
// Ajouter une langue : une entrée dans LANGS, puis une colonne dans T, GROUPS et NAMES.
const LANGS=[['fr','Français','fr-FR'],['en','English','en-GB'],['es','Español','es-ES'],['de','Deutsch','de-DE'],['it','Italiano','it-IT'],['pt','Português','pt-BR']];
const T={
sessions:['Séances','Sessions','Sesiones','Einheiten','Sessioni','Treinos'],
nSessions:['{n} séance§{n} séances','{n} session§{n} sessions','{n} sesión§{n} sesiones','{n} Einheit§{n} Einheiten','{n} sessione§{n} sessioni','{n} treino§{n} treinos'],
all:['Tout','All','Todo','Alle','Tutto','Tudo'],
today:['Aujourd’hui','Today','Hoy','Heute','Oggi','Hoje'],
yesterday:['Hier','Yesterday','Ayer','Gestern','Ieri','Ontem'],
daysAgo:['Il y a {n} jours','{n} days ago','Hace {n} días','Vor {n} Tagen','{n} giorni fa','Há {n} dias'],
monthsAgo:['Il y a {n} mois','{n} month ago§{n} months ago','Hace {n} mes§Hace {n} meses','Vor {n} Monat§Vor {n} Monaten','{n} mese fa§{n} mesi fa','Há {n} mês§Há {n} meses'],
yearAgo:['Il y a plus d’un an','Over a year ago','Hace más de un año','Vor über einem Jahr','Più di un anno fa','Há mais de um ano'],
never:['Pas encore faite','Not done yet','Aún sin hacer','Noch nicht gemacht','Non ancora fatta','Ainda não feito'],
emptyType:['Aucune séance {t} pour l’instant.','No {t} sessions yet.','Aún no hay sesiones de {t}.','Noch keine {t}-Einheiten.','Ancora nessuna sessione {t}.','Nenhum treino de {t} ainda.'],
empty:['Aucune séance pour l’instant. Ajoute la première avec le bouton en bas.','No sessions yet. Add your first one with the button below.','Aún no hay sesiones. Añade la primera con el botón de abajo.','Noch keine Einheiten. Füge die erste mit dem Button unten hinzu.','Ancora nessuna sessione. Aggiungi la prima con il pulsante in basso.','Nenhum treino ainda. Adicione o primeiro com o botão abaixo.'],
addSession:['Ajouter une séance','Add a session','Añadir una sesión','Einheit hinzufügen','Aggiungi una sessione','Adicionar um treino'],
whichSession:['Quelle séance ?','Which session?','¿Qué sesión?','Welche Einheit?','Quale sessione?','Qual treino?'],
delSessionOf:['Supprimer la séance {t} du {d}','Delete the {t} session of {d}','Eliminar la sesión de {t} del {d}','{t}-Einheit vom {d} löschen','Elimina la sessione {t} del {d}','Excluir o treino de {t} de {d}'],
delSession:['Supprimer la séance','Delete the session','Eliminar la sesión','Einheit löschen','Elimina la sessione','Excluir o treino'],
delN:['Supprimer {n} séance§Supprimer {n} séances','Delete {n} session§Delete {n} sessions','Eliminar {n} sesión§Eliminar {n} sesiones','{n} Einheit löschen§{n} Einheiten löschen','Elimina {n} sessione§Elimina {n} sessioni','Excluir {n} treino§Excluir {n} treinos'],
deletedN:['{n} séance supprimée§{n} séances supprimées','{n} session deleted§{n} sessions deleted','{n} sesión eliminada§{n} sesiones eliminadas','{n} Einheit gelöscht§{n} Einheiten gelöscht','{n} sessione eliminata§{n} sessioni eliminate','{n} treino excluído§{n} treinos excluídos'],
exDeleted:['Exercice supprimé','Exercise deleted','Ejercicio eliminado','Übung gelöscht','Esercizio eliminato','Exercício excluído'],
saved:['Séance enregistrée','Session saved','Sesión guardada','Einheit gespeichert','Sessione salvata','Treino salvo'],
undo:['Annuler','Undo','Deshacer','Rückgängig','Annulla','Desfazer'],
saveFail:['Enregistrement impossible : stockage plein','Could not save: storage is full','No se pudo guardar: almacenamiento lleno','Speichern nicht möglich: Speicher voll','Salvataggio non riuscito: memoria piena','Não foi possível salvar: armazenamento cheio'],
quitSel:['Quitter la sélection','Exit selection','Salir de la selección','Auswahl beenden','Esci dalla selezione','Sair da seleção'],
checkAll:['Tout cocher','Select all','Marcar todo','Alle wählen','Seleziona tutto','Marcar tudo'],
uncheckAll:['Tout décocher','Clear all','Desmarcar todo','Alle abwählen','Deseleziona tutto','Desmarcar tudo'],
seeCal:['Voir le calendrier','Show calendar','Ver el calendario','Kalender anzeigen','Mostra calendario','Ver calendário'],
seeList:['Voir la liste','Show list','Ver la lista','Liste anzeigen','Mostra elenco','Ver lista'],
settings:['Réglages','Settings','Ajustes','Einstellungen','Impostazioni','Ajustes'],
language:['Langue','Language','Idioma','Sprache','Lingua','Idioma'],
phoneLang:['Langue du téléphone','Phone language','Idioma del teléfono','Sprache des Telefons','Lingua del telefono','Idioma do telefone'],
close:['Fermer','Close','Cerrar','Schließen','Chiudi','Fechar'],
back:['Retour','Back','Atrás','Zurück','Indietro','Voltar'],
nExercises:['{n} exercice§{n} exercices','{n} exercise§{n} exercises','{n} ejercicio§{n} ejercicios','{n} Übung§{n} Übungen','{n} esercizio§{n} esercizi','{n} exercício§{n} exercícios'],
firstEx:['Ajoute ton premier exercice : la barre se charge au fur et à mesure.','Add your first exercise: the bar loads up as you go.','Añade tu primer ejercicio: la barra se va cargando.','Füge deine erste Übung hinzu: Die Stange füllt sich nach und nach.','Aggiungi il primo esercizio: il bilanciere si carica man mano.','Adicione o primeiro exercício: a barra vai sendo carregada.'],
likeLast:['Comme la dernière fois, {d}','Same as last time, {d}','Como la última vez, {d}','Wie beim letzten Mal, {d}','Come l’ultima volta, {d}','Como da última vez, {d}'],
addSame:['Ajouter {e} à l’identique','Add {e} as last time','Añadir {e} igual que antes','{e} unverändert hinzufügen','Aggiungi {e} uguale','Adicionar {e} igual'],
redo:['Refaire cette séance aujourd’hui','Repeat this session today','Repetir esta sesión hoy','Diese Einheit heute wiederholen','Ripeti questa sessione oggi','Repetir este treino hoje'],
done:['Terminer','Done','Terminar','Fertig','Fine','Concluir'],
addEx:['Ajouter un exercice','Add an exercise','Añadir ejercicio','Übung hinzufügen','Aggiungi esercizio','Adicionar exercício'],
sessionDate:['Date de la séance','Session date','Fecha de la sesión','Datum der Einheit','Data della sessione','Data do treino'],
currentDate:['Date actuelle','Current date','Fecha actual','Aktuelles Datum','Data attuale','Data atual'],
pickEx:['Choisis l’exercice','Pick an exercise','Elige el ejercicio','Übung wählen','Scegli l’esercizio','Escolha o exercício'],
already:['Déjà ajouté','Already added','Ya añadido','Schon dabei','Già aggiunto','Já adicionado'],
usual:['Tes habituels','Your regulars','Tus habituales','Deine häufigsten','I tuoi abituali','Seus habituais'],
yours:['Tes exercices','Your exercises','Tus ejercicios','Deine Übungen','I tuoi esercizi','Seus exercícios'],
createEx:['Créer un exercice','Create an exercise','Crear un ejercicio','Übung erstellen','Crea un esercizio','Criar um exercício'],
newEx:['Nouvel exercice {t}','New {t} exercise','Nuevo ejercicio de {t}','Neue {t}-Übung','Nuovo esercizio {t}','Novo exercício de {t}'],
exName:['Nom de l’exercice','Exercise name','Nombre del ejercicio','Name der Übung','Nome dell’esercizio','Nome do exercício'],
weightCounted:['Le poids se compte','Weight is counted','El peso se cuenta','Das Gewicht zählt','Il peso si conta','O peso é contado'],
s_haltere:['Haltère','Dumbbell','Mancuerna','Hantel','Manubrio','Halter'],
s_cote:['Par côté','Per side','Por lado','Pro Seite','Per lato','Por lado'],
s_total:['Total','Total','Total','Gesamt','Totale','Total'],
s_corps:['Corps','Body','Cuerpo','Körper','Corpo','Corpo'],
e_haltere:['par haltère','per dumbbell','por mancuerna','pro Hantel','per manubrio','por halter'],
e_cote:['par côté','per side','por lado','pro Seite','per lato','por lado'],
e_total:['total','total','total','gesamt','totale','total'],
e_corps:['poids du corps','bodyweight','peso corporal','Körpergewicht','peso corporeo','peso do corpo'],
w_haltere:['Poids par haltère','Weight per dumbbell','Peso por mancuerna','Gewicht pro Hantel','Peso per manubrio','Peso por halter'],
w_cote:['Poids par côté','Weight per side','Peso por lado','Gewicht pro Seite','Peso per lato','Peso por lado'],
w_total:['Poids','Weight','Peso','Gewicht','Peso','Peso'],
w_corps:['Poids de lest','Added weight','Lastre','Zusatzgewicht','Zavorra','Peso extra'],
create:['Créer l’exercice','Create the exercise','Crear el ejercicio','Übung erstellen','Crea l’esercizio','Criar o exercício'],
delEx:['Supprimer l’exercice','Delete the exercise','Eliminar el ejercicio','Übung löschen','Elimina l’esercizio','Excluir o exercício'],
duration:['Durée','Duration','Duración','Dauer','Durata','Duração'],
addV:['Ajouter {v}','Add {v}','Añadir {v}','{v} hinzufügen','Aggiungi {v}','Adicionar {v}'],
saveV:['Enregistrer {v}','Save {v}','Guardar {v}','{v} speichern','Salva {v}','Salvar {v}'],
sets:['Séries','Sets','Series','Sätze','Serie','Séries'],
setN:['Série {n}','Set {n}','Serie {n}','Satz {n}','Serie {n}','Série {n}'],
repsT:['Répétitions','Reps','Repeticiones','Wiederholungen','Ripetizioni','Repetições'],
reps:['reps','reps','reps','Wdh.','rip.','reps'],
wasEasy:['C’était facile : passer à {w} kg','That was easy: go up to {w} kg','Fue fácil: subir a {w} kg','War leicht: auf {w} kg steigern','Era facile: passa a {w} kg','Foi fácil: subir para {w} kg'],
feel:['Ressenti','How it felt','Sensación','Gefühl','Sensazione','Sensação'],
f1:['Facile','Easy','Fácil','Leicht','Facile','Fácil'],
f2:['Bon poids','Right weight','Buen peso','Passend','Peso giusto','Peso ideal'],
f3:['Dur','Hard','Duro','Schwer','Duro','Difícil'],
vary:['Changer de poids en cours de route','Change weight between sets','Cambiar de peso entre series','Gewicht zwischen Sätzen ändern','Cambia peso tra le serie','Mudar o peso entre as séries'],
same:['Même chose à toutes les séries','Same for all sets','Igual en todas las series','Für alle Sätze gleich','Uguale per tutte le serie','Igual em todas as séries'],
then:['puis','then','luego','dann','poi','depois'],
exported:['Séances exportées','Sessions exported','Sesiones exportadas','Einheiten exportiert','Sessioni esportate','Treinos exportados'],
exportFail:['Export impossible : choisis un autre dossier','Export failed: choose another folder','No se pudo exportar: elige otra carpeta','Export nicht möglich: Wähle einen anderen Ordner','Esportazione non riuscita: scegli un’altra cartella','Não foi possível exportar: escolha outra pasta'],
exportT:['Exporter mes séances','Export my sessions','Exportar mis sesiones','Meine Einheiten exportieren','Esporta le mie sessioni','Exportar meus treinos'],
exportS:['{n} séance dans un fichier CSV§{n} séances dans un fichier CSV','{n} session in a CSV file§{n} sessions in a CSV file','{n} sesión en un archivo CSV§{n} sesiones en un archivo CSV','{n} Einheit in einer CSV-Datei§{n} Einheiten in einer CSV-Datei','{n} sessione in un file CSV§{n} sessioni in un file CSV','{n} treino em um arquivo CSV§{n} treinos em um arquivo CSV'],
importT:['Importer des séances','Import sessions','Importar sesiones','Einheiten importieren','Importa sessioni','Importar treinos'],
importS:['Depuis un fichier CSV, sans effacer les tiennes','From a CSV file, without deleting yours','Desde un archivo CSV, sin borrar las tuyas','Aus einer CSV-Datei, deine bleiben erhalten','Da un file CSV, senza cancellare le tue','De um arquivo CSV, sem apagar os seus'],
unread:['Impossible de lire ce fichier. Choisis un fichier CSV.','This file could not be read. Choose a CSV file.','No se pudo leer el archivo. Elige un archivo CSV.','Diese Datei ist nicht lesbar. Wähle eine CSV-Datei.','Impossibile leggere il file. Scegli un file CSV.','Não foi possível ler o arquivo. Escolha um arquivo CSV.'],
badCols:['Ce fichier n’a pas les colonnes attendues : il faut au moins {c} sur la première ligne.','This file does not have the expected columns: the first line needs at least {c}.','El archivo no tiene las columnas esperadas: la primera línea necesita al menos {c}.','In dieser Datei fehlen Spalten: Die erste Zeile braucht mindestens {c}.','Il file non ha le colonne previste: la prima riga deve avere almeno {c}.','O arquivo não tem as colunas esperadas: a primeira linha precisa de pelo menos {c}.'],
badFile:['Fichier non reconnu','File not recognized','Archivo no reconocido','Datei nicht erkannt','File non riconosciuto','Arquivo não reconhecido'],
toImport:['{n} séance à importer§{n} séances à importer','{n} session to import§{n} sessions to import','{n} sesión por importar§{n} sesiones por importar','{n} Einheit zu importieren§{n} Einheiten zu importieren','{n} sessione da importare§{n} sessioni da importare','{n} treino para importar§{n} treinos para importar'],
allThere:['Tout est déjà dans l’app','Everything is already in the app','Todo está ya en la app','Alles ist schon in der App','È già tutto nell’app','Tudo já está no app'],
nothing:['Rien à importer','Nothing to import','Nada que importar','Nichts zu importieren','Niente da importare','Nada para importar'],
onDay:['Le {a}','On {a}','El {a}','Am {a}','Il {a}','Em {a}'],
fromTo:['Du {a} au {b}','From {a} to {b}','Del {a} al {b}','Vom {a} bis {b}','Dal {a} al {b}','De {a} a {b}'],
newExs:['{n} nouvel exercice : {l}§{n} nouveaux exercices : {l}','{n} new exercise: {l}§{n} new exercises: {l}','{n} ejercicio nuevo: {l}§{n} ejercicios nuevos: {l}','{n} neue Übung: {l}§{n} neue Übungen: {l}','{n} nuovo esercizio: {l}§{n} nuovi esercizi: {l}','{n} exercício novo: {l}§{n} exercícios novos: {l}'],
dups:['{n} séance déjà dans l’app, gardée telle quelle§{n} séances déjà dans l’app, gardées telles quelles','{n} session already in the app, left as is§{n} sessions already in the app, left as they are','{n} sesión ya en la app, sin cambios§{n} sesiones ya en la app, sin cambios','{n} Einheit schon in der App, bleibt unverändert§{n} Einheiten schon in der App, bleiben unverändert','{n} sessione già nell’app, invariata§{n} sessioni già nell’app, invariate','{n} treino já no app, sem alterações§{n} treinos já no app, sem alterações'],
skipped:['{n} ligne ignorée.§{n} lignes ignorées.','{n} line skipped.§{n} lines skipped.','{n} línea omitida.§{n} líneas omitidas.','{n} Zeile übersprungen.§{n} Zeilen übersprungen.','{n} riga ignorata.§{n} righe ignorate.','{n} linha ignorada.§{n} linhas ignoradas.'],
lineErr:['Ligne {n} : {m}','Line {n}: {m}','Línea {n}: {m}','Zeile {n}: {m}','Riga {n}: {m}','Linha {n}: {m}'],
x_date:['date illisible','unreadable date','fecha ilegible','Datum nicht lesbar','data illeggibile','data ilegível'],
x_type:['type inconnu','unknown type','tipo desconocido','unbekannter Typ','tipo sconosciuto','tipo desconhecido'],
x_ex:['exercice manquant','missing exercise','falta el ejercicio','Übung fehlt','esercizio mancante','falta o exercício'],
x_min:['durée manquante','missing duration','falta la duración','Dauer fehlt','durata mancante','falta a duração'],
x_reps:['répétitions manquantes','missing reps','faltan las repeticiones','Wiederholungen fehlen','ripetizioni mancanti','faltam as repetições'],
x_w:['poids illisible','unreadable weight','peso ilegible','Gewicht nicht lesbar','peso illeggibile','peso ilegível'],
importN:['Importer {n} séance§Importer {n} séances','Import {n} session§Import {n} sessions','Importar {n} sesión§Importar {n} sesiones','{n} Einheit importieren§{n} Einheiten importieren','Importa {n} sessione§Importa {n} sessioni','Importar {n} treino§Importar {n} treinos'],
muscles:['Muscles','Muscles','Músculos','Muskeln','Muscoli','Músculos'],
worked:['Muscles travaillés','Muscles worked','Músculos trabajados','Trainierte Muskeln','Muscoli allenati','Músculos treinados'],
lastDays:['{n} jours','{n} days','{n} días','{n} Tage','{n} giorni','{n} dias'],
notWorked:['Pas travaillés :','Not worked:','Sin trabajar:','Nicht trainiert:','Non allenati:','Não treinados:'],
noMuscle:['Ajoute un exercice pour voir les muscles s’allumer.','Add an exercise to see the muscles light up.','Añade un ejercicio para ver los músculos iluminarse.','Füge eine Übung hinzu, damit die Muskeln aufleuchten.','Aggiungi un esercizio per vedere i muscoli illuminarsi.','Adicione um exercício para ver os músculos acenderem.'],
noRecent:['Aucune séance sur cette période.','No sessions in this period.','No hay sesiones en este período.','Keine Einheiten in diesem Zeitraum.','Nessuna sessione in questo periodo.','Nenhum treino neste período.'],
nSets:['{s} série§{s} séries','{s} set§{s} sets','{s} serie§{s} series','{s} Satz§{s} Sätze','{s} serie§{s} serie','{s} série§{s} séries'],
pickMus:['Choisir les muscles','Choose the muscles','Elegir los músculos','Muskeln wählen','Scegli i muscoli','Escolher os músculos'],
pickHelp:['Touche une fois pour principal, deux fois pour secondaire.','Tap once for main, twice for secondary.','Toca una vez para principal, dos para secundario.','Einmal tippen: Hauptmuskel, zweimal: Hilfsmuskel.','Tocca una volta per principale, due per secondario.','Toque uma vez para principal, duas para secundário.'],
main:['principal','main','principal','Haupt','principale','principal'],
second:['secondaire','secondary','secundario','Hilfs','secondario','secundário'],
saveB:['Enregistrer','Save','Guardar','Speichern','Salva','Salvar'],
m_chest:['Pectoraux','Chest','Pecho','Brust','Pettorali','Peitoral'],
m_df:['Épaules, avant','Front delts','Hombro anterior','Vordere Schulter','Spalle anteriori','Ombro anterior'],
m_dr:['Épaules, arrière','Rear delts','Hombro posterior','Hintere Schulter','Spalle posteriori','Ombro posterior'],
m_tri:['Triceps','Triceps','Tríceps','Trizeps','Tricipiti','Tríceps'],
m_bi:['Biceps','Biceps','Bíceps','Bizeps','Bicipiti','Bíceps'],
m_fore:['Avant-bras','Forearms','Antebrazos','Unterarme','Avambracci','Antebraços'],
m_trap:['Trapèzes','Traps','Trapecios','Trapez','Trapezi','Trapézio'],
m_lat:['Dorsaux','Upper back','Dorsales','Oberer Rücken','Dorsali','Dorsais'],
m_low:['Lombaires','Lower back','Lumbares','Unterer Rücken','Lombari','Lombar'],
m_abs:['Abdos','Abs','Abdominales','Bauch','Addominali','Abdômen'],
m_obl:['Obliques','Obliques','Oblicuos','Schräger Bauch','Obliqui','Oblíquos'],
m_quad:['Quadriceps','Quads','Cuádriceps','Quadrizeps','Quadricipiti','Quadríceps'],
m_ham:['Ischios','Hamstrings','Isquios','Beinbeuger','Femorali','Posteriores'],
m_glut:['Fessiers','Glutes','Glúteos','Gesäß','Glutei','Glúteos'],
m_add:['Adducteurs','Adductors','Aductores','Adduktoren','Adduttori','Adutores'],
m_calf:['Mollets','Calves','Gemelos','Waden','Polpacci','Panturrilhas'],
tomorrow:['demain','tomorrow','mañana','morgen','domani','amanhã'],
nDays:['{n} jour§{n} jours','{n} day§{n} days','{n} día§{n} días','{n} Tag§{n} Tage','{n} giorno§{n} giorni','{n} dia§{n} dias'],
reminders:['Rappels','Reminders','Recordatorios','Erinnerungen','Promemoria','Lembretes'],
remOff:['Désactivés','Off','Desactivados','Aus','Disattivati','Desativados'],
remState:['Après {d} sans séance, à {h}','After {d} without a session, at {h}','Tras {d} sin sesión, a las {h}','Nach {d} ohne Einheit, um {h}','Dopo {d} senza sessioni, alle {h}','Após {d} sem treino, às {h}'],
remHelp:['Une notification te propose une séance si tu n’as rien noté.','A notification suggests a session when you have not logged any.','Una notificación te propone una sesión si no has registrado ninguna.','Eine Benachrichtigung schlägt dir eine Einheit vor, wenn du nichts notiert hast.','Una notifica ti propone una sessione se non ne hai registrate.','Uma notificação sugere um treino se você não registrou nenhum.'],
remOn:['Me relancer','Remind me','Recordármelo','Mich erinnern','Ricordamelo','Lembrar-me'],
remEvery:['Après combien de temps sans séance ?','After how long without a session?','¿Tras cuánto tiempo sin sesión?','Nach wie langer Pause?','Dopo quanto tempo senza sessioni?','Após quanto tempo sem treino?'],
remTime:['À quelle heure ?','At what time?','¿A qué hora?','Um wie viel Uhr?','A che ora?','A que horas?'],
remNext:['Prochain rappel : {d} à {h}','Next reminder: {d} at {h}','Próximo recordatorio: {d} a las {h}','Nächste Erinnerung: {d} um {h}','Prossimo promemoria: {d} alle {h}','Próximo lembrete: {d} às {h}'],
remTest:['Recevoir un exemple maintenant','Get an example now','Recibir un ejemplo ahora','Jetzt ein Beispiel erhalten','Ricevi un esempio ora','Receber um exemplo agora'],
remBlocked:['Android bloque les notifications. Touche ici pour les autoriser.','Android is blocking notifications. Tap here to allow them.','Android bloquea las notificaciones. Toca aquí para permitirlas.','Android blockiert Benachrichtigungen. Tippe hier, um sie zu erlauben.','Android blocca le notifiche. Tocca qui per consentirle.','O Android está bloqueando as notificações. Toque aqui para permitir.'],
sugAsk:['Propose-moi une séance','Suggest a session','Proponme una sesión','Schlag mir eine Einheit vor','Proponimi una sessione','Sugira um treino'],
sugTitle:['Séance {t} proposée','Suggested {t} session','Sesión de {t} propuesta','{t}-Einheit für dich','Sessione {t} proposta','Treino de {t} sugerido'],
sugSince:['{n} jour depuis la dernière séance {t}§{n} jours depuis la dernière séance {t}','{n} day since your last {t} session§{n} days since your last {t} session','{n} día desde la última sesión de {t}§{n} días desde la última sesión de {t}','{n} Tag seit der letzten {t}-Einheit§{n} Tage seit der letzten {t}-Einheit','{n} giorno dall’ultima sessione {t}§{n} giorni dall’ultima sessione {t}','{n} dia desde o último treino de {t}§{n} dias desde o último treino de {t}'],
sugToday:['Tu as déjà noté une séance {t} aujourd’hui','You already logged a {t} session today','Ya has registrado una sesión de {t} hoy','Du hast heute schon eine {t}-Einheit notiert','Hai già registrato una sessione {t} oggi','Você já registrou um treino de {t} hoje'],
sugNever:['Tu n’as encore jamais noté de séance {t}','You have never logged a {t} session','Aún no has registrado ninguna sesión de {t}','Du hast noch nie eine {t}-Einheit notiert','Non hai ancora registrato sessioni {t}','Você ainda não registrou um treino de {t}'],
sugUp:['un peu plus que la dernière fois','a bit more than last time','un poco más que la última vez','etwas mehr als letztes Mal','un po’ più dell’ultima volta','um pouco mais que da última vez'],
sugNew:['nouveau, poids à ajuster','new, adjust the weight','nuevo, ajusta el peso','neu, Gewicht anpassen','nuovo, regola il peso','novo, ajuste o peso'],
sugOther:['Une autre','Another','Otra','Andere','Un’altra','Outro'],
sugAdd:['Ajouter aujourd’hui','Add for today','Añadir para hoy','Für heute hinzufügen','Aggiungi per oggi','Adicionar para hoje'],
sugAdded:['Séance ajoutée, à toi de jouer','Session added, your turn','Sesión añadida, te toca','Einheit hinzugefügt, leg los','Sessione aggiunta, tocca a te','Treino adicionado, é com você'],
r0t:['{t}, ça te dit ?','Fancy a {t} session?','¿Te apetece {t}?','Lust auf {t}?','Ti va {t}?','Que tal {t}?'],
r0b:['Tu n’en as encore jamais noté. Pour commencer : {l}','You have never logged one. To start with: {l}','Aún no has registrado ninguna. Para empezar: {l}','Du hast noch keine notiert. Für den Anfang: {l}','Non ne hai ancora registrate. Per iniziare: {l}','Você ainda não registrou nenhum. Para começar: {l}'],
r1t:['{n} jour sans {t}§{n} jours sans {t}','{n} day without {t}§{n} days without {t}','{n} día sin {t}§{n} días sin {t}','{n} Tag ohne {t}§{n} Tage ohne {t}','{n} giorno senza {t}§{n} giorni senza {t}','{n} dia sem {t}§{n} dias sem {t}'],
r1b:['On ne juge pas, on compte. Ta séance est prête : {l}','No judging, just counting. Your session is ready: {l}','No juzgamos, solo contamos. Tu sesión está lista: {l}','Kein Urteil, wir zählen nur. Deine Einheit steht: {l}','Non giudichiamo, contiamo. La tua sessione è pronta: {l}','Sem julgar, só contando. Seu treino está pronto: {l}'],
r2t:['La barre t’attend','The bar is waiting','La barra te espera','Die Stange wartet','Il bilanciere ti aspetta','A barra está esperando'],
r2b:['Elle commence à prendre la poussière. Au programme : {l}','It is gathering dust. On the menu: {l}','Está cogiendo polvo. En el programa: {l}','Sie setzt schon Staub an. Auf dem Plan: {l}','Sta prendendo polvere. In programma: {l}','Já está juntando poeira. No programa: {l}'],
r3t:['Tes muscles ont une question','Your muscles have a question','Tus músculos tienen una pregunta','Deine Muskeln haben eine Frage','I tuoi muscoli hanno una domanda','Seus músculos têm uma pergunta'],
r3b:['« On y va quand ? » Réponds-leur avec : {l}','“When are we going?” Answer them with: {l}','«¿Cuándo vamos?» Respóndeles con: {l}','„Wann geht’s los?“ Antworte mit: {l}','«Quando si va?» Rispondi con: {l}','“Quando a gente vai?” Responda com: {l}'],
r4t:['Ta séance {t} est prête','Your {t} session is ready','Tu sesión de {t} está lista','Deine {t}-Einheit steht','La tua sessione {t} è pronta','Seu treino de {t} está pronto'],
r4b:['Tu ouvres, tu ajoutes, tu soulèves : {l}','Open, add, lift: {l}','Abre, añade, levanta: {l}','Öffnen, hinzufügen, heben: {l}','Apri, aggiungi, solleva: {l}','Abra, adicione, levante: {l}'],
r5t:['Canapé 1, toi 0','Couch 1, you 0','Sofá 1, tú 0','Sofa 1, du 0','Divano 1, tu 0','Sofá 1, você 0'],
r5b:['Il est encore temps d’égaliser : {l}','There is still time to equalize: {l}','Aún puedes empatar: {l}','Noch kannst du ausgleichen: {l}','Puoi ancora pareggiare: {l}','Ainda dá tempo de empatar: {l}'],
r6t:['Même courte, ça compte','Even a short one counts','Aunque sea corta, cuenta','Auch eine kurze zählt','Anche breve, conta','Mesmo curto, conta'],
r6b:['Trois exercices et tu es tranquille : {l}','Three exercises and you are done: {l}','Tres ejercicios y listo: {l}','Drei Übungen und du hast Ruhe: {l}','Tre esercizi e sei a posto: {l}','Três exercícios e pronto: {l}'],
rzt:['On te laisse tranquille','We will leave you alone','Te dejamos en paz','Wir lassen dich in Ruhe','Ti lasciamo in pace','Vamos deixar você em paz'],
rzb:['C’était le dernier rappel. Ta séance t’attend quand tu veux.','That was the last reminder. Your session is there whenever you want.','Este era el último recordatorio. Tu sesión te espera cuando quieras.','Das war die letzte Erinnerung. Deine Einheit wartet, wann immer du willst.','Era l’ultimo promemoria. La tua sessione ti aspetta quando vuoi.','Este foi o último lembrete. Seu treino espera por você quando quiser.'],
wWeek:['{n} séance cette semaine§{n} séances cette semaine','{n} session this week§{n} sessions this week','{n} sesión esta semana§{n} sesiones esta semana','{n} Einheit diese Woche§{n} Einheiten diese Woche','{n} sessione questa settimana§{n} sessioni questa settimana','{n} treino esta semana§{n} treinos esta semana'],
wWeek0:['Aucune séance cette semaine','No session this week','Ninguna sesión esta semana','Keine Einheit diese Woche','Nessuna sessione questa settimana','Nenhum treino esta semana'],
wSince:['{n} jour depuis la dernière§{n} jours depuis la dernière','{n} day since the last one§{n} days since the last one','{n} día desde la última§{n} días desde la última','{n} Tag seit der letzten§{n} Tage seit der letzten','{n} giorno dall’ultima§{n} giorni dall’ultima','{n} dia desde o último§{n} dias desde o último'],
wToday:['Déjà faite aujourd’hui','Already done today','Ya hecha hoy','Heute schon gemacht','Già fatta oggi','Já feito hoje'],
wSee:['Voir la séance','See the session','Ver la sesión','Einheit ansehen','Vedi la sessione','Ver o treino'],
speed:['Vitesse','Speed','Velocidad','Tempo','Velocità','Velocidade'],
dist:['Distance','Distance','Distancia','Distanz','Distanza','Distância'],
eqK:['Soit {v} parcourus','That makes {v}','Equivale a {v}','Das sind {v}','Pari a {v}','Isso dá {v}'],
eqV:['Soit {v} de moyenne','That makes {v} on average','Equivale a {v} de media','Das sind {v} im Schnitt','Pari a {v} di media','Isso dá {v} em média'],
eqNone:['Facultatif : laisse à 0 pour ne rien noter','Optional: leave at 0 to skip','Opcional: déjalo en 0 para no anotar nada','Optional: auf 0 lassen, um nichts zu notieren','Facoltativo: lascia 0 per non annotare nulla','Opcional: deixe em 0 para não anotar'],
eqC:['Environ {k}','About {k}','Unas {k}','Etwa {k}','Circa {k}','Cerca de {k}'],
kTitle:['Calories dépensées','Calories burned','Calorías gastadas','Verbrannte Kalorien','Calorie bruciate','Calorias gastas'],
kAsk:['Combien de calories brûles-tu ?','How many calories do you burn?','¿Cuántas calorías quemas?','Wie viele Kalorien verbrennst du?','Quante calorie bruci?','Quantas calorias você gasta?'],
kAskS:['Indique ton poids, ta taille et ton âge','Enter your weight, height and age','Indica tu peso, altura y edad','Gib Gewicht, Größe und Alter an','Inserisci peso, altezza ed età','Informe seu peso, altura e idade'],
kSport:['{k} de sport aujourd’hui','{k} of exercise today','{k} de deporte hoy','{k} durch Sport heute','{k} di sport oggi','{k} de exercício hoje'],
kTotalS:['Environ {k} sur toute la journée','About {k} over the whole day','Unas {k} en todo el día','Etwa {k} am ganzen Tag','Circa {k} in tutta la giornata','Cerca de {k} no dia inteiro'],
kDay:['dépensées sur la journée entière, environ','burned over the whole day, roughly','gastadas en todo el día, aproximadamente','ungefähr am ganzen Tag verbrannt','bruciate nell’intera giornata, circa','gastas no dia inteiro, aproximadamente'],
kBase:['Sans le sport','Without exercise','Sin el deporte','Ohne Sport','Senza lo sport','Sem o exercício'],
kBaseS:['Ton corps et ta vie courante','Your body and daily life','Tu cuerpo y tu vida diaria','Dein Körper und dein Alltag','Il tuo corpo e la vita quotidiana','Seu corpo e o dia a dia'],
kNone:['Pas de sport noté ce jour-là.','No exercise logged that day.','Sin deporte registrado ese día.','An diesem Tag kein Sport notiert.','Nessuno sport registrato quel giorno.','Nenhum exercício registrado nesse dia.'],
kNote:['C’est une estimation, l’écart avec la réalité peut être important. En musculation, on compte 3 minutes par série, repos compris.','This is an estimate and can be well off. For weights, each set counts as 3 minutes, rest included.','Es una estimación y puede alejarse bastante de la realidad. En pesas se cuentan 3 minutos por serie, descanso incluido.','Das ist eine Schätzung und kann deutlich abweichen. Beim Krafttraining zählt jeder Satz 3 Minuten, Pause inklusive.','È una stima e può scostarsi molto dalla realtà. Con i pesi ogni serie conta 3 minuti, recupero incluso.','É uma estimativa e pode se afastar bastante da realidade. Na musculação, cada série conta 3 minutos, com descanso.'],
kWeek:['{k} de sport sur la semaine','{k} of exercise over the week','{k} de deporte esa semana','{k} durch Sport in der Woche','{k} di sport in quella settimana','{k} de exercício na semana'],
kPrev:['Semaine précédente','Previous week','Semana anterior','Vorherige Woche','Settimana precedente','Semana anterior'],
kNext:['Semaine suivante','Next week','Semana siguiente','Nächste Woche','Settimana successiva','Próxima semana'],
kEdit:['Modifier mon profil','Edit my profile','Editar mi perfil','Mein Profil ändern','Modifica il mio profilo','Editar meu perfil'],
me:['Mon profil','My profile','Mi perfil','Mein Profil','Il mio profilo','Meu perfil'],
meHelp:['Pour estimer tes calories. Reste sur ton téléphone.','Used to estimate your calories. Stays on your phone.','Para estimar tus calorías. No sale de tu teléfono.','Zum Schätzen deiner Kalorien. Bleibt auf deinem Telefon.','Per stimare le calorie. Resta sul tuo telefono.','Para estimar suas calorias. Fica no seu telefone.'],
meKg:['Poids','Weight','Peso','Gewicht','Peso','Peso'],
meCm:['Taille','Height','Altura','Größe','Altezza','Altura'],
meAge:['Âge','Age','Edad','Alter','Età','Idade'],
years:['ans','years','años','Jahre','anni','anos'],
meSex:['Sexe, pour le calcul','Sex, for the calculation','Sexo, para el cálculo','Geschlecht, für die Berechnung','Sesso, per il calcolo','Sexo, para o cálculo'],
meM:['Homme','Male','Hombre','Mann','Uomo','Homem'],
meF:['Femme','Female','Mujer','Frau','Donna','Mulher'],
meAct:['Une journée type, sans le sport','A typical day, without exercise','Un día normal, sin deporte','Ein typischer Tag, ohne Sport','Una giornata tipo, senza sport','Um dia típico, sem exercício'],
calWord:['calories','calories','calorías','Kalorien','calorie','calorias'],
kTotalB:['Environ {k}, repos compris','About {k}, rest included','Unas {k}, reposo incluido','Etwa {k}, Ruhebedarf inklusive','Circa {k}, riposo compreso','Cerca de {k}, com o repouso'],
kAct:['{k} d’activité aujourd’hui','{k} of activity today','{k} de actividad hoy','{k} durch Aktivität heute','{k} di attività oggi','{k} de atividade hoje'],
kDayB:['repos de la journée et activité jusqu’ici','the day’s rest plus activity so far','reposo del día y actividad hasta ahora','Ruhebedarf des Tages und Aktivität bisher','riposo della giornata e attività finora','repouso do dia e atividade até agora'],
kRest:['Au repos','At rest','En reposo','In Ruhe','A riposo','Em repouso'],
kRestS:['Ton corps et la digestion','Your body and digestion','Tu cuerpo y la digestión','Dein Körper und die Verdauung','Il tuo corpo e la digestione','Seu corpo e a digestão'],
kMove:['Activité','Activity','Actividad','Aktivität','Attività','Atividade'],
kMoveS:['{p} pas, mesurée par Band 10','{p} steps, measured by Band 10','{p} pasos, medida por Band 10','{p} Schritte, gemessen von Band 10','{p} passi, misurata da Band 10','{p} passos, medida pelo Band 10'],
kMoveN:['Ton sport noté. Band 10 a mesuré {k}','Your logged exercise. Band 10 measured {k}','Tu deporte anotado. Band 10 midió {k}','Dein notierter Sport. Band 10 maß {k}','Il tuo sport annotato. Band 10 ha misurato {k}','Seu exercício anotado. Band 10 mediu {k}'],
kIn:['Sport noté, déjà compris dans l’activité','Logged exercise, already part of the activity','Deporte anotado, ya incluido en la actividad','Notierter Sport, schon in der Aktivität enthalten','Sport annotato, già compreso nell’attività','Exercício anotado, já incluído na atividade'],
kBaseN:['Rien de Band 10 ce jour-là, estimé avec tes pas habituels','Nothing from Band 10 that day, estimated from your usual steps','Nada de Band 10 ese día, estimado con tus pasos habituales','Nichts von Band 10 an diesem Tag, aus deinen üblichen Schritten geschätzt','Niente da Band 10 quel giorno, stimato con i tuoi passi abituali','Nada do Band 10 nesse dia, estimado com seus passos habituais'],
meSrc:['Ton activité','Your activity','Tu actividad','Deine Aktivität','La tua attività','Sua atividade'],
srcSteps:['Mes pas','My steps','Mis pasos','Meine Schritte','I miei passi','Meus passos'],
estBand:['Environ {k} par jour au repos, plus l’activité mesurée. Un jour sans mesure, ton choix de pas reprend.','About {k} a day at rest, plus the measured activity. On a day without data, your steps setting is used.','Unas {k} al día en reposo, más la actividad medida. Un día sin datos, se usa tu elección de pasos.','Etwa {k} pro Tag in Ruhe, plus die gemessene Aktivität. An Tagen ohne Daten gilt deine Schrittauswahl.','Circa {k} al giorno a riposo, più l’attività misurata. In un giorno senza dati vale la tua scelta dei passi.','Cerca de {k} por dia em repouso, mais a atividade medida. Em um dia sem dados, vale sua escolha de passos.'],
bandAt:['Dernière synchro : {d}','Last sync: {d}','Última sincronización: {d}','Letzte Synchronisierung: {d}','Ultima sincronizzazione: {d}','Última sincronização: {d}'],
bandNone:['Ouvre Band 10 une fois pour recevoir les premières mesures.','Open Band 10 once to get the first measures.','Abre Band 10 una vez para recibir las primeras medidas.','Öffne Band 10 einmal, um die ersten Messwerte zu erhalten.','Apri Band 10 una volta per ricevere le prime misure.','Abra o Band 10 uma vez para receber as primeiras medidas.'],
lv0:['Très calme','Very quiet','Muy tranquilo','Sehr ruhig','Molto tranquilla','Muito calmo'],
lv1:['Calme','Quiet','Tranquilo','Ruhig','Tranquilla','Calmo'],
lv2:['Modéré','Moderate','Moderado','Mittel','Moderata','Moderado'],
lv3:['Actif','Active','Activo','Aktiv','Attiva','Ativo'],
lv4:['Très actif','Very active','Muy activo','Sehr aktiv','Molto attiva','Muito ativo'],
stepsN:['{p} pas','{p} steps','{p} pasos','{p} Schritte','{p} passi','{p} passos'],
stepsMax:['{p} pas ou moins','{p} steps or fewer','{p} pasos o menos','{p} Schritte oder weniger','{p} passi o meno','{p} passos ou menos'],
stepsMin:['{p} pas ou plus','{p} steps or more','{p} pasos o más','{p} Schritte oder mehr','{p} passi o più','{p} passos ou mais'],
estDay:['Environ {k} par jour sans le sport','About {k} a day without exercise','Unas {k} al día sin deporte','Etwa {k} pro Tag ohne Sport','Circa {k} al giorno senza sport','Cerca de {k} por dia sem exercício'],
estRun:['Ne compte pas les pas de tes courses, elles s’ajoutent à part.','Leave out the steps from your runs, they are added separately.','No cuentes los pasos de tus carreras, se suman aparte.','Schritte vom Laufen nicht mitzählen, sie kommen extra dazu.','Non contare i passi delle corse, si aggiungono a parte.','Não conte os passos das corridas, elas são somadas à parte.'],
importedN:['{n} séance importée§{n} séances importées','{n} session imported§{n} sessions imported','{n} sesión importada§{n} sesiones importadas','{n} Einheit importiert§{n} Einheiten importiert','{n} sessione importata§{n} sessioni importate','{n} treino importado§{n} treinos importados']};
// groupes musculaires : clé française de data.js, puis en, es, de, it, pt
const GROUPS={
'Pectoraux':['Chest','Pecho','Brust','Petto','Peito'],
'Épaules':['Shoulders','Hombros','Schultern','Spalle','Ombros'],
'Triceps':['Triceps','Tríceps','Trizeps','Tricipiti','Tríceps'],
'Dos':['Back','Espalda','Rücken','Schiena','Costas'],
'Biceps':['Biceps','Bíceps','Bizeps','Bicipiti','Bíceps'],
'Trapèzes et arrière d’épaule':['Traps and rear delts','Trapecios y hombro posterior','Nacken und hintere Schulter','Trapezi e deltoidi posteriori','Trapézio e ombro posterior'],
'Quadriceps':['Quads','Cuádriceps','Quadrizeps','Quadricipiti','Quadríceps'],
'Ischios et fessiers':['Hamstrings and glutes','Isquios y glúteos','Beinbeuger und Gesäß','Femorali e glutei','Posteriores e glúteos'],
'Mollets et abdos':['Calves and abs','Gemelos y abdominales','Waden und Bauch','Polpacci e addominali','Panturrilhas e abdômen'],
'Machines':['Machines','Máquinas','Geräte','Macchine','Aparelhos'],
'Sans machine':['No machine','Sin máquina','Ohne Gerät','Senza macchina','Sem aparelho']};
// exercices : identifiant de data.js | en | es | de | it | pt
const NAMES={};`
dc-barre|Barbell bench press|Press de banca con barra|Bankdrücken mit Langhantel|Panca piana con bilanciere|Supino reto com barra
dc-halt|Dumbbell bench press|Press de banca con mancuernas|Bankdrücken mit Kurzhanteln|Panca piana con manubri|Supino reto com halteres
di-halt|Incline dumbbell press|Press inclinado con mancuernas|Schrägbankdrücken mit Kurzhanteln|Panca inclinata con manubri|Supino inclinado com halteres
di-barre|Incline barbell press|Press inclinado con barra|Schrägbankdrücken mit Langhantel|Panca inclinata con bilanciere|Supino inclinado com barra
chest|Chest press machine|Press de pecho en máquina|Brustpresse|Chest press|Supino na máquina
ecarte|Dumbbell fly|Aperturas con mancuernas|Fliegende mit Kurzhanteln|Croci con manubri|Crucifixo com halteres
ecarte-p|Cable fly|Cruce de poleas|Fliegende am Kabelzug|Croci ai cavi|Crossover na polia
pec-deck|Pec deck|Pec deck|Butterfly-Maschine|Pectoral machine|Peck deck
dips|Dips|Fondos|Dips|Dip|Paralelas
pompes|Push-ups|Flexiones|Liegestütze|Piegamenti|Flexões
elev-lat|Lateral raise|Elevaciones laterales|Seitheben|Alzate laterali|Elevação lateral
dm-halt|Dumbbell shoulder press|Press militar con mancuernas|Schulterdrücken mit Kurzhanteln|Shoulder press con manubri|Desenvolvimento com halteres
dm-barre|Barbell overhead press|Press militar con barra|Schulterdrücken mit Langhantel|Military press con bilanciere|Desenvolvimento com barra
push-ep|Plate-loaded shoulder press|Press de hombros con discos|Schulterpresse mit Scheiben|Shoulder press a dischi|Desenvolvimento com anilhas
hammer-ep|Hammer Strength shoulder press|Press de hombros Hammer Strength|Hammer-Strength-Schulterpresse|Shoulder press Hammer Strength|Desenvolvimento Hammer Strength
oiseau|Dumbbell rear delt fly|Pájaros con mancuernas|Reverse Flys mit Kurzhanteln|Alzate posteriori con manubri|Crucifixo invertido com halteres
elev-lat-p|Cable lateral raise|Elevaciones laterales en polea|Seitheben am Kabelzug|Alzate laterali al cavo|Elevação lateral na polia
elev-front|Front raise|Elevaciones frontales|Frontheben|Alzate frontali|Elevação frontal
tri-corde|Rope pushdown|Extensión de tríceps con cuerda|Trizepsdrücken mit Seil|Pushdown con corda|Tríceps corda
tri-nuque|Overhead dumbbell extension|Extensión de tríceps tras nuca|Trizepsstrecken über Kopf|Estensioni sopra la testa|Tríceps francês
barre-front|Skull crusher|Press francés|French Press|French press|Tríceps testa
kickback|Triceps kickback|Patada de tríceps|Trizeps-Kickback|Kickback tricipiti|Tríceps coice
bucheron|One-arm dumbbell row|Remo con mancuerna a una mano|Einarmiges Kurzhantelrudern|Rematore con manubrio|Remada serrote
rowing|Row|Remo|Rudern|Rematore|Remada
tir-hor|Seated cable row|Remo sentado en polea|Kabelrudern im Sitzen|Pulley basso|Remada baixa
tir-ver-s|Close-grip lat pulldown|Jalón al pecho agarre estrecho|Latzug enger Griff|Lat machine presa stretta|Puxada pegada fechada
tir-ver-l|Wide-grip lat pulldown|Jalón al pecho agarre ancho|Latzug weiter Griff|Lat machine presa larga|Puxada pegada aberta
row-mach|Machine row|Remo en máquina|Rudern an der Maschine|Rematore alla macchina|Remada na máquina
tractions|Pull-ups|Dominadas|Klimmzüge|Trazioni|Barra fixa
pullover|Cable pullover|Pullover en polea|Überzüge am Kabelzug|Pullover al cavo|Pullover na polia
sdt|Deadlift|Peso muerto|Kreuzheben|Stacco da terra|Levantamento terra
curl-2|Two-arm curl|Curl con dos brazos|Beidarmige Curls|Curl a due braccia|Rosca com os dois braços
curl-mil|Standing dumbbell curl|Curl de pie con mancuernas|Kurzhantelcurls im Stehen|Curl in piedi con manubri|Rosca em pé com halteres
curl-mart|Hammer curl|Curl martillo|Hammercurls|Curl a martello|Rosca martelo
curl-inc|Incline curl|Curl inclinado|Schrägbankcurls|Curl su panca inclinata|Rosca inclinada
curl-pup|Preacher curl|Curl predicador|Scottcurls|Curl alla panca Scott|Rosca Scott
curl-poul|Cable curl|Curl en polea|Kabelcurls|Curl al cavo|Rosca na polia
face|Face pull|Face pull|Face Pulls|Face pull|Face pull
shrug|Shrugs|Encogimientos de hombros|Shrugs|Scrollate|Encolhimento de ombros
squat|Squat|Sentadilla|Kniebeuge|Squat|Agachamento
presse|Leg press|Prensa de piernas|Beinpresse|Leg press|Leg press
leg-ext|Leg extension|Extensión de cuádriceps|Beinstrecker|Leg extension|Cadeira extensora
hack|Hack squat|Sentadilla hack|Hackenschmidt-Kniebeuge|Hack squat|Agachamento hack
fentes|Dumbbell lunges|Zancadas con mancuernas|Ausfallschritte mit Kurzhanteln|Affondi con manubri|Afundo com halteres
bulgare|Bulgarian split squat|Sentadilla búlgara|Bulgarische Kniebeuge|Squat bulgaro|Agachamento búlgaro
rdl|Romanian deadlift|Peso muerto rumano|Rumänisches Kreuzheben|Stacco rumeno|Levantamento terra romeno
leg-curl|Leg curl|Curl femoral|Beinbeuger|Leg curl|Mesa flexora
hip|Hip thrust|Hip thrust|Hip Thrusts|Hip thrust|Elevação pélvica
abduc|Hip abduction|Abductores|Abduktoren|Abduttori|Cadeira abdutora
adduc|Hip adduction|Aductores|Adduktoren|Adduttori|Cadeira adutora
mol-deb|Standing calf raise|Gemelos de pie|Wadenheben im Stehen|Calf in piedi|Panturrilha em pé
mol-ass|Seated calf raise|Gemelos sentado|Wadenheben im Sitzen|Calf da seduto|Panturrilha sentado
crunch|Machine crunch|Crunch en máquina|Crunch-Maschine|Crunch alla macchina|Abdominal na máquina
rel-jambes|Leg raise|Elevación de piernas|Beinheben|Sollevamento gambe|Elevação de pernas
tapis|Treadmill|Cinta de correr|Laufband|Tapis roulant|Esteira
velo|Stationary bike|Bicicleta estática|Fahrradergometer|Cyclette|Bicicleta ergométrica
rameur|Rower|Máquina de remo|Rudergerät|Vogatore|Remo ergométrico
ellip|Elliptical|Elíptica|Crosstrainer|Ellittica|Elíptico
escalier|Stair climber|Escaladora|Treppensteiger|Stair climber|Escada
course|Outdoor run|Correr al aire libre|Laufen im Freien|Corsa all’aperto|Corrida ao ar livre
corde|Jump rope|Saltar la cuerda|Seilspringen|Salto con la corda|Pular corda
natation|Swimming|Natación|Schwimmen|Nuoto|Natação`.trim().split('\n').forEach(l=>{const[id,...n]=l.split('|');NAMES[id]=n});
let lang='fr',li=0,LCAT=CAT;
const exIn=(e,i)=>i?(NAMES[e.id]||[])[i-1]||e.n:e.n;
function phoneLang(){for(const l of navigator.languages||[navigator.language||'']){const c=l.slice(0,2).toLowerCase();if(LANGS.some(x=>x[0]===c))return c}return'en'}
function setLang(l){lang=l||phoneLang();li=Math.max(0,LANGS.findIndex(x=>x[0]===lang));document.documentElement.lang=lang;
  LCAT=CAT.map(e=>({...e,n:exIn(e,li),g:li?(GROUPS[e.g]||[])[li-1]||e.g:e.g}))}
function t(k,v={}){let s=T[k][li];if(s.includes('§'))s=s.split('§')[(lang==='fr'?v.n<2:v.n===1)?0:1];return s.replace(/\{(\w+)\}/g,(_,x)=>v[x])}
