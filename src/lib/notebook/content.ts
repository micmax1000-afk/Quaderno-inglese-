import type { Level } from "./types";

export type SeedWord = {
  en: string;
  it: string;
  example: string;
  level: Level;
};

export type WritePrompt = {
  id: string;
  level: Level;
  title: string;
  promptIt: string;
  tips: string[];
  keywords: string[];
  example: string;
};

export type ListenItem = {
  id: string;
  level: Level;
  it: string;
  en: string;
};

export type DialogueChoice = { label: string; en: string };

export type DialogueBeat = {
  tutor: string;
  tutorIt: string;
  choices: DialogueChoice[];
};

export type DialoguePack = {
  id: string;
  title: string;
  beats: DialogueBeat[];
};

export const SEED_WORDS: SeedWord[] = [
  { level: "A1", en: "hello", it: "ciao", example: "Hello, my name is Luca." },
  { level: "A1", en: "please", it: "per favore", example: "A coffee, please." },
  { level: "A1", en: "thank you", it: "grazie", example: "Thank you for your help." },
  { level: "A1", en: "water", it: "acqua", example: "Can I have some water?" },
  { level: "A1", en: "bread", it: "pane", example: "I eat bread in the morning." },
  { level: "A1", en: "house", it: "casa", example: "Our house is near the station." },
  { level: "A1", en: "friend", it: "amico", example: "She is my best friend." },
  { level: "A1", en: "family", it: "famiglia", example: "My family lives in Bari." },
  { level: "A1", en: "today", it: "oggi", example: "Today is Monday." },
  { level: "A1", en: "tomorrow", it: "domani", example: "I work tomorrow." },
  { level: "A1", en: "morning", it: "mattina", example: "I study in the morning." },
  { level: "A1", en: "school", it: "scuola", example: "The school is closed today." },

  { level: "A2", en: "usually", it: "di solito", example: "I usually take the bus." },
  { level: "A2", en: "sometimes", it: "a volte", example: "Sometimes we cook together." },
  { level: "A2", en: "ticket", it: "biglietto", example: "I need a ticket to Florence." },
  { level: "A2", en: "reservation", it: "prenotazione", example: "I have a reservation for two." },
  { level: "A2", en: "weather", it: "tempo (meteo)", example: "The weather is cold today." },
  { level: "A2", en: "journey", it: "viaggio", example: "The journey takes two hours." },
  { level: "A2", en: "enough", it: "abbastanza", example: "This bag is big enough." },
  { level: "A2", en: "early", it: "presto", example: "I arrived early." },
  { level: "A2", en: "late", it: "in ritardo", example: "Sorry, I am late." },
  { level: "A2", en: "borrow", it: "prendere in prestito", example: "Can I borrow your pen?" },
  { level: "A2", en: "neighbour", it: "vicino di casa", example: "My neighbour is very kind." },
  { level: "A2", en: "recipe", it: "ricetta", example: "This recipe is easy." },

  { level: "B1", en: "although", it: "sebbene", example: "Although it rained, we went out." },
  { level: "B1", en: "instead", it: "invece", example: "Let's walk instead of driving." },
  { level: "B1", en: "appointment", it: "appuntamento", example: "I have an appointment at four." },
  { level: "B1", en: "delay", it: "ritardo", example: "There is a delay on the train." },
  { level: "B1", en: "suggest", it: "suggerire", example: "I suggest we leave earlier." },
  { level: "B1", en: "experience", it: "esperienza", example: "It was a useful experience." },
  { level: "B1", en: "improve", it: "migliorare", example: "I want to improve my writing." },
  { level: "B1", en: "convenient", it: "comodo", example: "The metro is more convenient." },
  { level: "B1", en: "apology", it: "scusa (formale)", example: "Please accept my apology." },
  { level: "B1", en: "opinion", it: "opinione", example: "In my opinion, the film is too long." },
  { level: "B1", en: "manage", it: "riuscire", example: "I managed to finish on time." },
  { level: "B1", en: "neighbourhood", it: "quartiere", example: "The neighbourhood is quiet." },

  { level: "B2", en: "nevertheless", it: "tuttavia", example: "It was risky. Nevertheless, she tried." },
  { level: "B2", en: "drawback", it: "svantaggio", example: "The main drawback is the cost." },
  { level: "B2", en: "worthwhile", it: "che vale la pena", example: "The course was worthwhile." },
  { level: "B2", en: "reluctant", it: "riluttante", example: "He was reluctant to ask for help." },
  { level: "B2", en: "overlook", it: "trascurare", example: "Don't overlook the small details." },
  { level: "B2", en: "trade-off", it: "compromesso", example: "Remote work is a trade-off." },
  { level: "B2", en: "compelling", it: "convincente", example: "She made a compelling argument." },
  { level: "B2", en: "assumption", it: "supposizione", example: "That assumption is not quite right." },
  { level: "B2", en: "nuance", it: "sfumatura", example: "The word has a slight nuance." },
  { level: "B2", en: "undermine", it: "indebolire", example: "Rumours can undermine trust." },
  { level: "B2", en: "outcome", it: "esito", example: "The outcome was better than expected." },
  { level: "B2", en: "feasible", it: "fattibile", example: "The plan is feasible this month." },

  // Oxford essential vocabulary — A1 additions
  { level: "A1", en: "goodbye", it: "arrivederci", example: "Goodbye, see you tomorrow." },
  { level: "A1", en: "yes", it: "sì", example: "Yes, I would like some tea." },
  { level: "A1", en: "no", it: "no", example: "No, thank you. I am full." },
  { level: "A1", en: "sorry", it: "scusa", example: "Sorry, I do not understand." },
  { level: "A1", en: "excuse me", it: "mi scusi", example: "Excuse me, where is the station?" },
  { level: "A1", en: "name", it: "nome", example: "My name is Marco." },
  { level: "A1", en: "book", it: "libro", example: "This is a good book." },
  { level: "A1", en: "food", it: "cibo", example: "Italian food is delicious." },
  { level: "A1", en: "drink", it: "bevanda", example: "Can I have a cold drink?" },
  { level: "A1", en: "cat", it: "gatto", example: "The cat is under the table." },
  { level: "A1", en: "dog", it: "cane", example: "My dog likes to run." },
  { level: "A1", en: "car", it: "automobile", example: "The red car is new." },
  { level: "A1", en: "city", it: "città", example: "Rome is a big city." },
  { level: "A1", en: "street", it: "strada", example: "The street is quiet at night." },
  { level: "A1", en: "shop", it: "negozio", example: "The shop opens at nine." },
  { level: "A1", en: "teacher", it: "insegnante", example: "My teacher is very kind." },
  { level: "A1", en: "student", it: "studente", example: "I am a student." },
  { level: "A1", en: "day", it: "giorno", example: "Today is a beautiful day." },
  { level: "A1", en: "night", it: "notte", example: "Good night, sleep well." },
  { level: "A1", en: "week", it: "settimana", example: "See you next week." },
  { level: "A1", en: "year", it: "anno", example: "This year I travel to London." },
  { level: "A1", en: "time", it: "tempo; ora", example: "What time is it?" },
  { level: "A1", en: "money", it: "denaro", example: "I have no money today." },
  { level: "A1", en: "phone", it: "telefono", example: "My phone is in my bag." },

  // Oxford essential vocabulary — A2 additions
  { level: "A2", en: "always", it: "sempre", example: "I always drink coffee in the morning." },
  { level: "A2", en: "often", it: "spesso", example: "We often go to the market." },
  { level: "A2", en: "never", it: "mai", example: "I never eat meat." },
  { level: "A2", en: "arrive", it: "arrivare", example: "We arrive at noon." },
  { level: "A2", en: "leave", it: "partire; lasciare", example: "The train leaves at eight." },
  { level: "A2", en: "buy", it: "comprare", example: "I buy bread every day." },
  { level: "A2", en: "sell", it: "vendere", example: "They sell fruit here." },
  { level: "A2", en: "pay", it: "pagare", example: "Can I pay by card?" },
  { level: "A2", en: "price", it: "prezzo", example: "The price is ten euros." },
  { level: "A2", en: "cheap", it: "economico", example: "This bag is cheap." },
  { level: "A2", en: "expensive", it: "costoso", example: "That watch is expensive." },
  { level: "A2", en: "hotel", it: "albergo", example: "The hotel is near the beach." },
  { level: "A2", en: "room", it: "stanza", example: "My room is on the second floor." },
  { level: "A2", en: "key", it: "chiave", example: "Here is your key." },
  { level: "A2", en: "map", it: "mappa", example: "Look at the map, please." },
  { level: "A2", en: "bus", it: "autobus", example: "The bus stops here." },
  { level: "A2", en: "train", it: "treno", example: "The train is fast." },
  { level: "A2", en: "airport", it: "aeroporto", example: "We go to the airport at six." },
  { level: "A2", en: "doctor", it: "medico", example: "I need a doctor." },
  { level: "A2", en: "hospital", it: "ospedale", example: "The hospital is open all night." },
  { level: "A2", en: "ill", it: "malato", example: "She is ill today." },
  { level: "A2", en: "tired", it: "stanco", example: "I am tired after work." },
  { level: "A2", en: "hungry", it: "affamato", example: "The children are hungry." },
  { level: "A2", en: "thirsty", it: "assetato", example: "I am thirsty after running." },

  // Oxford essential vocabulary — B1 additions
  { level: "B1", en: "agree", it: "essere d'accordo", example: "I agree with you." },
  { level: "B1", en: "decide", it: "decidere", example: "We must decide today." },
  { level: "B1", en: "choose", it: "scegliere", example: "Please choose a colour." },
  { level: "B1", en: "hope", it: "sperare", example: "I hope it does not rain." },
  { level: "B1", en: "believe", it: "credere", example: "I believe it is true." },
  { level: "B1", en: "remember", it: "ricordare", example: "I remember that day well." },
  { level: "B1", en: "forget", it: "dimenticare", example: "Do not forget your keys." },
  { level: "B1", en: "understand", it: "capire", example: "I understand now, thank you." },
  { level: "B1", en: "explain", it: "spiegare", example: "Can you explain this rule?" },
  { level: "B1", en: "describe", it: "descrivere", example: "Describe your house." },
  { level: "B1", en: "suggest", it: "suggerire", example: "I suggest a walk." },
  { level: "B1", en: "allow", it: "permettere", example: "They do not allow dogs here." },
  { level: "B1", en: "avoid", it: "evitare", example: "Avoid the busy road." },
  { level: "B1", en: "notice", it: "notare", example: "I did not notice the sign." },
  { level: "B1", en: "environment", it: "ambiente", example: "We must protect the environment." },
  { level: "B1", en: "healthy", it: "sano", example: "Fruit is healthy food." },
  { level: "B1", en: "exercise", it: "esercizio fisico", example: "Daily exercise is good for you." },
  { level: "B1", en: "diet", it: "dieta; alimentazione", example: "A balanced diet matters." },
  { level: "B1", en: "weather", it: "tempo (meteo)", example: "The weather is sunny today." },
  { level: "B1", en: "season", it: "stagione", example: "Autumn is my favourite season." },
  { level: "B1", en: "journey", it: "viaggio", example: "The journey took three hours." },
  { level: "B1", en: "ticket", it: "biglietto", example: "I have lost my ticket." },
  { level: "B1", en: "passport", it: "passaporto", example: "Do not forget your passport." },
  { level: "B1", en: "luggage", it: "bagaglio", example: "My luggage is very heavy." },

  // Oxford essential vocabulary — B2 additions
  { level: "B2", en: "achieve", it: "raggiungere (obiettivo)", example: "You can achieve your goal." },
  { level: "B2", en: "benefit", it: "vantaggio; beneficio", example: "Exercise has many benefits." },
  { level: "B2", en: "challenge", it: "sfida", example: "Learning English is a challenge." },
  { level: "B2", en: "consider", it: "considerare", example: "Consider all the options." },
  { level: "B2", en: "contain", it: "contenere", example: "This box contains old photos." },
  { level: "B2", en: "create", it: "creare", example: "She creates beautiful art." },
  { level: "B2", en: "develop", it: "sviluppare", example: "We develop new skills." },
  { level: "B2", en: "discuss", it: "discutere", example: "Let us discuss the plan." },
  { level: "B2", en: "encourage", it: "incoraggiare", example: "Teachers encourage students." },
  { level: "B2", en: "expand", it: "espandere", example: "The company wants to expand." },
  { level: "B2", en: "feature", it: "caratteristica", example: "Safety is an important feature." },
  { level: "B2", en: "focus", it: "concentrarsi", example: "Focus on your goal." },
  { level: "B2", en: "improve", it: "migliorare", example: "Practice improves your English." },
  { level: "B2", en: "increase", it: "aumentare", example: "Prices increase every year." },
  { level: "B2", en: "involve", it: "coinvolgere", example: "The project involves ten people." },
  { level: "B2", en: "maintain", it: "mantenere", example: "Maintain a healthy routine." },
  { level: "B2", en: "manage", it: "riuscire a gestire", example: "I can manage without help." },
  { level: "B2", en: "opportunity", it: "opportunità", example: "This is a great opportunity." },
  { level: "B2", en: "prevent", it: "prevenire", example: "Exercise can prevent illness." },
  { level: "B2", en: "provide", it: "fornire", example: "The hotel provides breakfast." },
  { level: "B2", en: "require", it: "richiedere", example: "This job requires patience." },
  { level: "B2", en: "respond", it: "rispondere", example: "Please respond today." },
  { level: "B2", en: "solve", it: "risolvere", example: "We need to solve this problem." },
  { level: "B2", en: "support", it: "sostenere; supporto", example: "Friends support each other." },

  // Most useful everyday words — A1 additions
  { level: "A1", en: "welcome", it: "benvenuto", example: "Welcome to my house." },
  { level: "A1", en: "yesterday", it: "ieri", example: "Yesterday I stayed at home." },
  { level: "A1", en: "now", it: "adesso", example: "I am busy now." },
  { level: "A1", en: "here", it: "qui", example: "Come here, please." },
  { level: "A1", en: "there", it: "lì", example: "The shop is over there." },
  { level: "A1", en: "man", it: "uomo", example: "The man is my father." },
  { level: "A1", en: "woman", it: "donna", example: "The woman is a doctor." },
  { level: "A1", en: "mother", it: "madre", example: "My mother cooks well." },
  { level: "A1", en: "father", it: "padre", example: "My father works in Bari." },
  { level: "A1", en: "happy", it: "felice", example: "I am happy today." },
  { level: "A1", en: "big", it: "grande", example: "This is a big house." },
  { level: "A1", en: "small", it: "piccolo", example: "I have a small dog." },

  // Most useful everyday words — A2 additions
  { level: "A2", en: "everyone", it: "tutti", example: "Everyone is ready now." },
  { level: "A2", en: "something", it: "qualcosa", example: "I want something to drink." },
  { level: "A2", en: "nothing", it: "niente", example: "There is nothing to eat." },
  { level: "A2", en: "because", it: "perché", example: "I stayed home because it rained." },
  { level: "A2", en: "also", it: "anche", example: "She also speaks French." },
  { level: "A2", en: "very", it: "molto", example: "The film was very good." },
  { level: "A2", en: "too", it: "troppo", example: "This coffee is too hot." },
  { level: "A2", en: "look for", it: "cercare", example: "I am looking for my keys." },
  { level: "A2", en: "wait", it: "aspettare", example: "Please wait a moment." },
  { level: "A2", en: "start", it: "iniziare", example: "The film starts at eight." },
  { level: "A2", en: "easy", it: "facile", example: "This exercise is easy." },
  { level: "A2", en: "difficult", it: "difficile", example: "English is difficult but fun." },

  // Most useful everyday words — B1 additions
  { level: "B1", en: "however", it: "tuttavia", example: "It is cheap. However, it is not very good." },
  { level: "B1", en: "finally", it: "finalmente", example: "We finally arrived home." },
  { level: "B1", en: "already", it: "già", example: "I have already eaten." },
  { level: "B1", en: "still", it: "ancora", example: "I still live in Bari." },
  { level: "B1", en: "maybe", it: "forse", example: "Maybe it will rain tomorrow." },
  { level: "B1", en: "really", it: "davvero", example: "I really like this city." },
  { level: "B1", en: "probably", it: "probabilmente", example: "She will probably come late." },
  { level: "B1", en: "answer", it: "rispondere", example: "Please answer my question." },
  { level: "B1", en: "question", it: "domanda", example: "I have a question." },
  { level: "B1", en: "problem", it: "problema", example: "We have a small problem." },
  { level: "B1", en: "solution", it: "soluzione", example: "We need a good solution." },
  { level: "B1", en: "finish", it: "finire", example: "I finish work at six." },

  // Most useful everyday words — B2 additions
  { level: "B2", en: "meanwhile", it: "nel frattempo", example: "Meanwhile, we can have lunch." },
  { level: "B2", en: "otherwise", it: "altrimenti", example: "Hurry, otherwise we will be late." },
  { level: "B2", en: "besides", it: "inoltre", example: "Besides, it is very cheap." },
  { level: "B2", en: "available", it: "disponibile", example: "Is this book available?" },
  { level: "B2", en: "necessary", it: "necessario", example: "It is necessary to book early." },
  { level: "B2", en: "important", it: "importante", example: "This is an important decision." },
  { level: "B2", en: "different", it: "diverso", example: "This city is very different." },
  { level: "B2", en: "similar", it: "simile", example: "The two houses are similar." },
  { level: "B2", en: "same", it: "stesso", example: "We have the same teacher." },
  { level: "B2", en: "possible", it: "possibile", example: "It is possible to change it." },
  { level: "B2", en: "certain", it: "certo", example: "I am certain about this." },
  { level: "B2", en: "eventually", it: "alla fine; prima o poi", example: "We eventually found the house." },
];

export const WRITE_PROMPTS: WritePrompt[] = [
  {
    id: "a1-hello",
    level: "A1",
    title: "Presentati",
    promptIt: "Scrivi 3 frasi: come ti chiami, di dove sei e una cosa che ti piace.",
    tips: ["I am…", "I am from…", "I like…"],
    keywords: ["i am", "from", "like"],
    example: "I am Giulia. I am from Naples. I like the sea and good coffee.",
  },
  {
    id: "a1-breakfast",
    level: "A1",
    title: "La colazione",
    promptIt: "Descrivi la tua colazione di oggi. Cosa mangi e bevi?",
    tips: ["For breakfast I…", "I have…", "I drink…"],
    keywords: ["breakfast", "eat", "drink"],
    example: "For breakfast I eat bread and fruit. I drink coffee with milk.",
  },
  {
    id: "a1-family",
    level: "A1",
    title: "La famiglia",
    promptIt: "Presenta due persone della tua famiglia. Chi sono e cosa fanno?",
    tips: ["This is my…", "He is / She is…", "They live…"],
    keywords: ["my", "is", "live"],
    example: "This is my sister. She is a teacher. My father lives in Rome.",
  },
  {
    id: "a2-weekend",
    level: "A2",
    title: "Il weekend",
    promptIt: "Racconta il weekend scorso: dove sei andato e con chi.",
    tips: ["Last weekend I…", "I went to…", "It was…"],
    keywords: ["last", "went", "was"],
    example: "Last weekend I went to the market with a friend. It was busy but fun.",
  },
  {
    id: "a2-hotel",
    level: "A2",
    title: "In albergo",
    promptIt: "Scrivi un messaggio alla reception: hai una prenotazione e chiedi una camera tranquilla.",
    tips: ["I have a reservation…", "Could I…?", "under the name…"],
    keywords: ["reservation", "room", "could"],
    example: "Hello, I have a reservation under the name Rossi. Could I have a quiet room, please?",
  },
  {
    id: "a2-weather",
    level: "A2",
    title: "Che tempo fa",
    promptIt: "Descrivi il tempo oggi e cosa metti per uscire.",
    tips: ["It is…", "I am wearing…", "because…"],
    keywords: ["weather", "wearing", "because"],
    example: "The weather is cold and windy. I am wearing a coat because I walk to work.",
  },
  {
    id: "b1-city",
    level: "B1",
    title: "La tua città",
    promptIt: "Dai un'opinione sulla tua città: un vantaggio e un problema.",
    tips: ["In my opinion…", "The best thing…", "However…"],
    keywords: ["opinion", "however", "because"],
    example:
      "In my opinion my city is lively. The best thing is the food. However, the traffic is a real problem because the buses are often late.",
  },
  {
    id: "b1-sorry",
    level: "B1",
    title: "Una scusa",
    promptIt: "Scrivi una mail breve: sei in ritardo a un appuntamento e proponi un altro orario.",
    tips: ["I am sorry…", "I was delayed…", "Would … be possible?"],
    keywords: ["sorry", "delayed", "would"],
    example:
      "I am sorry I missed our appointment. The train was delayed. Would 4:30 be possible instead?",
  },
  {
    id: "b2-remote",
    level: "B2",
    title: "Lavoro da remoto",
    promptIt: "Argomenta: un vantaggio e un limite del lavoro da casa, poi la tua conclusione.",
    tips: ["On the one hand…", "The drawback is…", "Overall…"],
    keywords: ["drawback", "although", "overall"],
    example:
      "On the one hand remote work saves the commute. The drawback is that it is harder to switch off. Although I like the quiet, overall I prefer two days in the office.",
  },
  {
    id: "b2-film",
    level: "B2",
    title: "Una recensione",
    promptIt: "Recensisci un film o una serie senza spoiler: tono, punto forte, e a chi lo consiglieresti.",
    tips: ["What stands out…", "It is worth…", "I would recommend it to…"],
    keywords: ["although", "worth", "recommend"],
    example:
      "What stands out is the pacing. Although the ending is abrupt, it is worth seeing. I would recommend it to anyone who likes quiet dramas.",
  },
];

export const LISTEN_ITEMS: ListenItem[] = [
  { id: "l1", level: "A1", it: "Mi chiamo Anna e vivo a Torino.", en: "My name is Anna and I live in Turin." },
  { id: "l2", level: "A1", it: "Vorrei un tè, per favore.", en: "I would like a tea, please." },
  { id: "l3", level: "A1", it: "Oggi non lavoro.", en: "I do not work today." },
  { id: "l4", level: "A1", it: "Dov'è la stazione?", en: "Where is the station?" },
  { id: "l5", level: "A2", it: "Di solito prendo l'autobus alle otto.", en: "I usually take the bus at eight." },
  { id: "l6", level: "A2", it: "Ho una prenotazione a nome Bianchi.", en: "I have a reservation under the name Bianchi." },
  { id: "l7", level: "A2", it: "Scusa, sono in ritardo.", en: "Sorry, I am late." },
  { id: "l8", level: "A2", it: "Puoi ripetere, per favore?", en: "Could you repeat that, please?" },
  { id: "l9", level: "B1", it: "Secondo me è meglio partire prima.", en: "In my opinion it is better to leave earlier." },
  { id: "l10", level: "B1", it: "Il treno è in ritardo di venti minuti.", en: "The train is delayed by twenty minutes." },
  { id: "l11", level: "B1", it: "Sono riuscito a finire il testo.", en: "I managed to finish the text." },
  { id: "l12", level: "B2", it: "Il vantaggio principale è il tempo libero.", en: "The main advantage is the free time." },
  { id: "l13", level: "B2", it: "Nonostante il costo, ne è valsa la pena.", en: "Despite the cost, it was worthwhile." },
  { id: "l14", level: "B2", it: "Non darei per scontata quella conclusione.", en: "I would not take that conclusion for granted." },
];

export const DIALOGUES: DialoguePack[] = [
  {
    id: "travel",
    title: "Viaggio",
    beats: [
      {
        tutor: "Hi. Where are you going today?",
        tutorIt: "Dove vai oggi?",
        choices: [
          { label: "A Roma, in treno", en: "I am going to Rome by train." },
          { label: "Solo a fare una passeggiata", en: "I am just going for a walk." },
        ],
      },
      {
        tutor: "Do you have a ticket already?",
        tutorIt: "Hai già il biglietto?",
        choices: [
          { label: "Sì, sul telefono", en: "Yes, it is on my phone." },
          { label: "Non ancora", en: "Not yet. I need to buy one." },
        ],
      },
      {
        tutor: "What time do you need to leave?",
        tutorIt: "A che ora devi partire?",
        choices: [
          { label: "Prima delle sei", en: "I need to leave before six." },
          { label: "Non ho fretta", en: "I am not in a hurry." },
        ],
      },
    ],
  },
  {
    id: "food",
    title: "Al bar",
    beats: [
      {
        tutor: "What can I get you?",
        tutorIt: "Cosa ti porto?",
        choices: [
          { label: "Un cappuccino", en: "A cappuccino, please." },
          { label: "Solo acqua", en: "Just some water, please." },
        ],
      },
      {
        tutor: "Anything to eat?",
        tutorIt: "Qualcosa da mangiare?",
        choices: [
          { label: "Un cornetto", en: "A croissant, please." },
          { label: "No, grazie", en: "No, thank you. That is all." },
        ],
      },
      {
        tutor: "Here or to take away?",
        tutorIt: "Qui o da portare via?",
        choices: [
          { label: "Al tavolo", en: "I will have it here." },
          { label: "Da asporto", en: "To take away, please." },
        ],
      },
    ],
  },
  {
    id: "work",
    title: "Lavoro",
    beats: [
      {
        tutor: "How is your week going?",
        tutorIt: "Come va la settimana?",
        choices: [
          { label: "Impegnativa", en: "It is a busy week." },
          { label: "Abbastanza tranquilla", en: "It is fairly quiet so far." },
        ],
      },
      {
        tutor: "Did you finish the report?",
        tutorIt: "Hai finito la relazione?",
        choices: [
          { label: "Quasi", en: "Almost. I need another hour." },
          { label: "Sì, ieri", en: "Yes, I sent it yesterday." },
        ],
      },
      {
        tutor: "Shall we meet tomorrow morning?",
        tutorIt: "Ci vediamo domani mattina?",
        choices: [
          { label: "Alle nove va bene", en: "Nine o'clock works for me." },
          { label: "Meglio il pomeriggio", en: "The afternoon would be better." },
        ],
      },
    ],
  },
];

export function promptsFor(level: Level) {
  return WRITE_PROMPTS.filter((p) => p.level === level);
}

export function listenFor(level: Level) {
  return LISTEN_ITEMS.filter((item) => item.level === level);
}
