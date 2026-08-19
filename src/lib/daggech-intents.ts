/**
 * Dictionnaire intelligent Daggech AI.
 * Couvre dialecte tunisien (darija), arabe classique, français, anglais
 * + Arabizi (3, 7, 9, 5, 8), fautes courantes, mélanges de langues,
 * lettres manquantes, terminaisons malformées et expressions populaires.
 */

export type DaggechAction =
  | { kind: "category"; category: string; label: string }
  | { kind: "navigate"; to: string; label: string }
  | { kind: "createRequest"; label: string }
  | { kind: "suggest"; options: { label: string; category: string }[] }
  | { kind: "unknown" };

const WAKE_WORDS = [
  "daggech", "dagach", "deggech", "degach", "dagech", "dagich", "dagchi",
  "da9ech", "da9esh", "da8ech",
  "دڨش", "دقش", "دكش", "داقش", "دگش", "دڨاش",
];

export function stripWakeWord(input: string): string {
  let s = ` ${input.toLowerCase()} `;
  for (const w of WAKE_WORDS) {
    s = s.replaceAll(` ${w} `, " ");
  }
  return s.trim();
}

export function hasWakeWord(input: string): boolean {
  const s = ` ${input.toLowerCase()} `;
  return WAKE_WORDS.some((w) => s.includes(` ${w} `));
}

// Catégories : valeurs alignées avec data/workers.ts (categoryList)
const CATEGORIES: { name: string; label: string; words: string[] }[] = [
  {
    name: "Plomberie",
    label: "Plombier",
    words: [
      // FR + fautes
      "plombier", "plomberie", "plomber", "plonbier", "plombiya", "plombié",
      "plomberi", "plomberier", "plomby", "plomberit", "plombrie",
      // AR classique + dialecte
      "سباك", "سبّاك", "صبان", "سبكي", "السباك", "السباكة", "سباكة",
      "بلومبي", "بلومبيي", "البلومبي",
      // Arabizi
      "sabbak", "sebbek", "sebbak", "sabek", "essabbak",
      // problèmes liés
      "fuite", "fuite eau", "fuite d eau", "fuite deau", "leak", "leakage",
      "ماء", "الماء", "ماء يهرب", "يهرب", "هرب الماء", "ma yehreb", "el ma yehreb",
      "روبيني", "روبينة", "robinet", "robine", "robini",
      "lavabo", "lavabou", "toilette", "toilettes", "wc", "twalet", "tualett",
      "canalisation", "canalisat", "ballou3a", "بلوعة", "البلوعة",
      "chauffe eau", "chauffe-eau", "chauffeau", "سخان", "السخان", "skheen", "skhana",
      "حمام", "doush", "douche", "hammam",
      "tuyau", "tuyo", "أنبوب", "ماسورة",
      "pompe", "بومبا", "bomba", "bompa",
      "bouché", "bouche", "tasdid", "تسديد", "msadded",
    ],
  },
  {
    name: "Électricité",
    label: "Électricien",
    words: [
      // FR
      "electricien", "électricien", "electriciene", "elektrisien",
      "electricite", "électricité", "elektricite", "elec", "élec",
      "elektrik", "électric",
      // AR
      "كهربائي", "كهرباء", "كهربا", "الكهرباء", "الكهربائي", "كهربجي",
      "كهرباجي", "كهربيي",
      // Arabizi
      "kahraba", "kahraba2i", "kahrba", "kahrba2i", "el kahraba",
      "kahrabaji", "kahrebaji",
      // problèmes
      "courant", "le courant", "prise", "prises", "priz",
      "lumière", "lumiere", "louma", "louma3a",
      "lampe", "lamba", "لمبة", "اللمبة",
      "compteur", "compteur électrique", "كومبتور",
      "court circuit", "court-circuit", "courcircuit", "cc",
      "installation electrique", "installation électrique",
      "الضو", "ضو", "الضوء", "الضوّ", "edhaw", "dhaw",
      "مقصوص", "ma9sous", "ma9soss", "ma9sosse",
      "disjoncteur", "desjancteur", "disjoncter",
      "panne", "el panne", "9ate3 lectricite", "قاطع",
      "fil", "fils", "câble", "cable", "kibel", "كابل",
      "ventilateur", "ventila", "مروحة",
      "tableau", "tableau electrique", "tab tableau",
    ],
  },
  {
    name: "Peinture",
    label: "Peintre",
    words: [
      // FR
      "peintre", "peinture", "peindre", "peintur", "peintere",
      "paint", "painting", "painter",
      // AR
      "دهان", "صباغ", "يصبغ", "صبغلي", "نصبغ", "صبغ", "صباغة", "الصباغ",
      "دهانة", "الدهان",
      // Arabizi
      "sebbagh", "sebagh", "esbagh", "essbegh", "sbegh", "yosbgh",
      "dahhan", "dahen", "dehene",
      // problèmes / supports
      "حيط", "حائط", "الحيط", "حيوط", "7it", "7yout",
      "façade", "facade", "façadi", "fasada", "mur", "murs",
      "plafond", "blafoun", "بلافون",
      "ripolin", "vernis", "ورنيش",
      "couleur", "couleurs", "كولور", "لون", "ألوان",
      "chambre", "salon", "بيت", "صالة",
    ],
  },
  {
    name: "Climatisation",
    label: "Technicien clim",
    words: [
      // FR
      "climatiseur", "climatisation", "clim", "climat", "climatisat",
      "clima", "klimm", "clime",
      // AR
      "مكيف", "المكيف", "تكييف", "التكييف",
      // Arabizi
      "kliima", "klima", "klyma", "mkayyef", "mkayef", "mkeyef",
      "kelima", "el klima",
      // sens
      "froid", "chaud", "ac", "a/c", "air conditionné", "aircon",
      "barda", "برد", "البرد", "skhana", "سخانة",
      "gaz clim", "freon", "فريون",
      "installation clim", "réparation clim", "reparation clim",
      "ventilation", "هواء", "هوا",
    ],
  },
  {
    name: "Construction",
    label: "Maçon",
    words: [
      // FR
      "maçon", "macon", "maconnerie", "maçonnerie", "construction",
      "constructor", "batiment", "bâtiment", "btp",
      // AR
      "بناي", "بناء", "البناي", "بناية", "البناية", "بنا",
      "معمار", "المعمار",
      // Arabizi
      "banneh", "benna", "bena", "el bnay", "bnayya",
      // termes
      "mur", "dalle", "béton", "beton", "biton", "ciment", "siment",
      "brique", "brik", "ajurr", "آجر",
      "fondation", "chantier", "chantye", "شانتي",
      "كريزاج", "carreaux", "carrelage", "carleur", "carrelleur",
      "زليج", "ezzlij", "zellij",
      "هدم", "هدمة", "démolition", "demolition",
      "rénovation", "renovation", "تجديد", "rebuild",
    ],
  },
  {
    name: "Menuiserie",
    label: "Menuisier",
    words: [
      // FR
      "menuisier", "menuiserie", "menuzier", "menusier", "menuiz",
      "ébéniste", "ebeniste",
      // AR
      "نجار", "النجار", "نجارة", "النجارة", "نجاير",
      // Arabizi
      "najjar", "najar", "ennajar", "nejjar", "nejer",
      // objets
      "bois", "lwouh", "loh", "لوح", "ألواح",
      "porte", "portes", "بيبان", "باب", "البيبان",
      "fenêtre", "fenetre", "fenetres", "fenetri",
      "shoubek", "شباك", "الشباك", "شبابيك",
      "meuble", "meubles", "اثاث", "أثاث", "موبيليا",
      "cuisine", "cuizine", "مطبخ", "كوزينة",
      "placard", "placar", "armoire", "armoir", "خزانة", "بلاكار",
      "lit", "table", "chaise", "كرسي", "طاولة",
    ],
  },
  {
    name: "Jardinage",
    label: "Jardinier",
    words: [
      // FR
      "jardin", "jardinier", "jardinage", "jardiniere", "jardine",
      "gardener", "garden",
      // AR
      "شجر", "أشجار", "حديقة", "الحديقة", "غرس", "زراعة",
      "بستان", "البستان",
      // Arabizi
      "jardin tn", "jardini", "ghorsa", "ghars",
      // termes
      "gazon", "plante", "plantes", "irrigation", "espace vert",
      "tonte", "elagage", "élagage", "tailler", "ta9liim",
      "arrosage", "arroser", "سقي", "سقيان",
      "palmier", "نخلة", "أزهار", "fleurs",
    ],
  },
];

const NAV_INTENTS: { to: string; label: string; words: string[] }[] = [
  {
    to: "/notifications",
    label: "Notifications",
    words: [
      "notification", "notifications", "notif", "notifs",
      "اشعارات", "إشعارات", "تنبيهات", "الجديد", "شنية الجديد",
      "ichaarat", "tanbihat", "chnowa el jdid",
    ],
  },
  {
    to: "/profile",
    label: "Profil",
    words: [
      "profil", "profile", "profiil", "mon profil",
      "بروفيل", "حسابي", "معلوماتي", "حسابتي",
      "compte", "mon compte", "account",
      "7sebi", "hsebi", "broufil",
    ],
  },
  {
    to: "/quotes",
    label: "Mes devis",
    words: [
      "devis", "mes devis", "devi",
      "عروض", "العروض", "تسعيرة", "التسعيرة",
      "quote", "quotes", "estimation", "estimate",
      "3ourouth", "tas3ira",
    ],
  },
  {
    to: "/requests",
    label: "Mes demandes",
    words: [
      "mes demandes", "demandes", "demande", "my requests",
      "طلباتي", "الطلبات", "طلبات", "طلب",
      "talabati", "tlabati", "tlebi",
    ],
  },
  {
    to: "/appointments",
    label: "Mes rendez-vous",
    words: [
      "rendez-vous", "rendez vous", "rdv", "rendezvous",
      "موعد", "مواعيد", "المواعيد", "ميعاد",
      "maw3id", "mawa3id", "appointment", "appointments",
    ],
  },
  {
    to: "/browse",
    label: "Explorer",
    words: [
      "explorer", "browse", "rechercher", "recherche", "chercher",
      "ابحث", "تصفح", "لوّج", "لوج", "نلوج",
      "search", "find", "looking for", "loueja",
    ],
  },
  {
    to: "/entreprises",
    label: "Entreprises",
    words: [
      "entreprise", "entreprises", "société", "societe", "societes",
      "شركة", "شركات", "الشركات",
      "company", "companies", "charika", "charikat",
    ],
  },
  {
    to: "/favorites",
    label: "Favoris",
    words: [
      "favoris", "favorites", "favori", "favorite",
      "مفضلة", "المفضلة", "مفضلاتي",
      "mfadhal", "fav",
    ],
  },
  {
    to: "/premium",
    label: "Premium",
    words: [
      "premium", "abonnement", "abonement", "vip",
      "اشتراك", "الاشتراك", "بريميوم",
      "ichtirek",
    ],
  },
];

const CREATE_REQUEST_WORDS = [
  // AR
  "طلب", "نعمل طلب", "ابعث طلب", "حطلي طلب", "سجللي خدمة", "حريف يجي",
  "نحب نعمل طلب", "نحب طلب", "حط طلب", "نشري خدمة",
  "تحبني نعملك طلب", "اعمل طلب", "ابعث",
  // FR
  "publier", "publier demande", "nouvelle demande", "créer demande",
  "creer demande", "faire une demande", "demander un artisan",
  "j ai besoin", "j'ai besoin", "besoin de", "besoin d un",
  // EN
  "post request", "new request", "create request", "i need", "need a",
  // Arabizi
  "n7eb talab", "n7eb na3mel talab", "a3mel talab", "ab3eth talab",
  "talab jdid", "n7eb plomb", "n7eb sebbak",
];

function normalize(s: string): string {
  return ` ${s
    .toLowerCase()
    // chiffres arabizi → lettres latines approchées
    .replace(/3/g, "a")
    .replace(/7/g, "h")
    .replace(/9/g, "k")
    .replace(/5/g, "kh")
    .replace(/8/g, "gh")
    .replace(/2/g, "a")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    // normalisation arabe : alif variantes, ta marbouta, ya/alif maksura
    .replace(/[إأآا]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[ًٌٍَُِّْـ]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()} `;
}

function matchAny(haystack: string, words: string[]): boolean {
  return words.some((w) => {
    const norm = normalize(w).trim();
    if (!norm) return false;
    // match mot entier OU sous-chaîne (pour fautes/lettres manquantes)
    return haystack.includes(` ${norm} `) || haystack.includes(norm);
  });
}

export function parseDaggech(rawInput: string): DaggechAction {
  const cleaned = stripWakeWord(rawInput);
  const text = normalize(cleaned);

  // 1. Détection catégorie (priorité haute)
  const catMatches = CATEGORIES.filter((c) => matchAny(text, c.words));
  if (catMatches.length === 1) {
    return { kind: "category", category: catMatches[0].name, label: catMatches[0].label };
  }
  if (catMatches.length > 1) {
    return {
      kind: "suggest",
      options: catMatches.map((c) => ({ label: c.label, category: c.name })),
    };
  }

  // 2. Création de demande
  if (matchAny(text, CREATE_REQUEST_WORDS)) {
    return { kind: "createRequest", label: "Nouvelle demande" };
  }

  // 3. Navigation
  for (const nav of NAV_INTENTS) {
    if (matchAny(text, nav.words)) {
      return { kind: "navigate", to: nav.to, label: nav.label };
    }
  }

  // 4. Mot vague → suggestions
  if (
    matchAny(text, [
      "يصلح", "اصلاح", "صلح", "ysalla7", "salla7",
      "réparer", "reparer", "reparation", "réparation", "fix", "repair",
      "خدمة", "service", "خدمات", "services",
      "حاجة", "7aja", "haja", "lazemni", "لازمني",
      "aide", "help", "3awinni", "عاوني",
    ])
  ) {
    return {
      kind: "suggest",
      options: [
        { label: "Plombier", category: "Plomberie" },
        { label: "Électricien", category: "Électricité" },
        { label: "Menuisier", category: "Menuiserie" },
        { label: "Peintre", category: "Peinture" },
      ],
    };
  }

  return { kind: "unknown" };
}
