// Banque de mots multilingue - Mot de Passe Party
function buildBank(baseWords, targetLength, extraWords = []) {
  const seen = new Set();
  const bank = [];

  for (const word of [...baseWords, ...extraWords]) {
    const normalized = String(word).trim();
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    bank.push(normalized);
    if (bank.length >= targetLength) break;
  }

  return bank.slice(0, targetLength);
}

const arBase = [
  "شمس", "كرهبة", "موسيقى", "شوكلاطة", "جبل", "كمبيوتر",
  "بحر", "تلفون", "جنان", "سينما", "قطوس", "كلب", "طيارة",
  "قهوة", "واد", "شباك", "كتاب", "مدرسة", "طبيب", "بيتزا",
  "بيسكليت", "نجمة", "شتاء", "طاولة", "مرايه", "تبسيمة", "سفر",
  "كلافيي", "انترنات", "تصويرة", "متحف", "بوليسية", "عطلة",
  "رستوران", "كايك", "برتقان", "موز", "كورة", "قيثارة",
  "بواتا", "رقص", "سبيطار", "مطار", "كاميو", "فلوكة",
  "غابة", "صحراء", "تلج", "ربيع", "شتوية", "صيف", "خريف",
  "قمرة", "كوكب", "روبو", "صاروخ", "قصر", "أمير", "تنين",
  "قرصان", "حورية البحر", "عفريت", "ساحرة", "ساحر", "كنز",
  "هدية", "عيد ميلاد", "عرس", "عايلة", "صاحب", "حب",
  "خدمة", "بيرو", "معمل", "فيرمة", "بقرة", "حصان", "خروف",
  "حوت", "عصفور", "فراشة", "نحلة", "عنكبوت", "حنش",
  "مفتاح", "نهر", "مطر", "شمعة", "مروحة", "سلة", "مغناطيس",
  "سفينة", "مصباح", "مرآة", "قارب", "بركة", "زهرة", "أرض",
  "قمر", "بيت", "حديقة", "مطرقة", "مكتبة", "مستشفى", "سوق",
  "ماء", "عنب", "تفاح", "طماطم", "جبن", "خبز", "أرز", "دجاج",
  "فلفل", "ملح", "سكر", "حليب", "شاي", "مكياج", "صابون",
  "باب", "سقف", "أرائك", "كرسي", "مصباح", "ساعة", "قلم",
  "دفتر", "حقيبة", "معلم", "طالب", "شاطئ", "سحاب", "عاصفة",
  "رياح", "قوس قزح", "بركان", "شاحنة", "دراجة", "حافلة",
  "قطار", "مترو", "تاكسي", " قدم", "تنس", "سباحة", " سلة",
  "كاراتيه", "يوغا", "كاميرا", "ميكروفون", "أغنية", "فيلم",
  "ممثل", "مشهد", "قصة", "علم", "طبيعة", "طاقة", "فضاء",
  "مجرة", "جسر", "بيانو", "أميرة", "زهرة", "مظلة", "تلسكوب"
];

const frBase = [
  "soleil", "voiture", "musique", "chocolat", "montagne", "ordinateur",
  "mer", "telephone", "jardin", "cinema", "chat", "chien", "avion",
  "cafe", "riviere", "fenetre", "livre", "ecole", "medecin", "pizza",
  "velo", "etoile", "pluie", "table", "miroir", "sourire", "voyage",
  "clavier", "internet", "photo", "musee", "police", "vacances",
  "restaurant", "gateau", "orange", "banane", "ballon", "guitare",
  "danse", "hopital", "aeroport", "bateau", "foret", "desert",
  "neige", "printemps", "hiver", "ete", "automne", "lune",
  "planete", "robot", "fusée", "chateau", "prince", "dragon",
  "pirate", "sirene", "fantome", "sorciere", "magicien", "tresor",
  "cadeau", "anniversaire", "mariage", "famille", "ami", "amour",
  "travail", "bureau", "usine", "vache", "cheval", "mouton",
  "poisson", "oiseau", "papillon", "abeille", "araignee", "serpent",
  "pomme", "fraise", "citron", "tomate", "fromage", "pain",
  "riz", "poulet", "poivre", "sel", "sucre", "lait",
  "the", "eau", "jus", "glace", "parfum", "savon",
  "maison", "porte", "toit", "canape", "chaise", "lampe",
  "horloge", "stylo", "cahier", "cartable", "professeur", "etudiant",
  "plage", "nuage", "orage", "vent", "arc-en-ciel", "volcan",
  "camion", "moto", "bus", "train", "metro", "taxi",
  "football", "tennis", "natation", "basket", "karate", "yoga",
  "camera", "micro", "chanson", "film", "acteur", "scene",
  "histoire", "science", "nature", "energie", "espace", "galaxie",
  "éclair", "piano", "princesse", "bicyclette", "souris", "ordinateur portable",
  "fleur", "pont", "parapluie", "ciel", "bouteille", "campagne", "poubelle",
  "puzzle", "papier", "crayon", "sac", "chaussure", "souris",
  "ordinateur", "écran", "clé", "paysage", "village", "ville",
  "montre", "parfum", "piscine", "salle", "classe", "réveil",
  "brique", "potion", "étoile", "météo", "plume", "carnet",
  "moulin", "festival", "surprise", "ballet", "voyageur"
];

const arExtra = [
  "قمر", "مطر", "شجرة", "طائر", "غيمة", "سفينة", "مدينة", "أرض", "مكتبة",
  "متحف", "محطة", "حديقة", "مستشفى", "مزرعة", "ساحل", "غروب", "فنجان",
  "صحن", "شوك", "سكين", "ملعقة", "مقلاة", "طباخ", "مغسلة", "حمام", "نافذة",
  "باب", "سلم", "مصعد", "مكيف", "مروحة", "مفتاح", "مؤذن", "مكتبة", "قنينة"
];

const frExtra = [
  "boulangerie", "piano", "télévision", "cactus", "bijou", "pêche",
  "kiwi", "panda", "singe", "éléphant", "tortue", "requin", "crocodile",
  "marmotte", "lapin", "tulipe", "rose", "camembert", "sandwich",
  "croissant", "sorbet", "tarte", "glacier", "bouteille", "verre",
  "assiette", "fourchette", "couteau", "cuillère", "scooter", "trotinette",
  "patin", "skate", "parasol", "serviette", "drapeau", "saut", "sprint",
  "piscine", "carnaval", "festival", "puzzle", "carnet", "sacoche",
  "maillot", "casquette", "gants", "écharpe", "polo", "tissu", "bague",
  "collier", "bracelet", "montre", "mouchoir", "peinture", "sculpture",
  "tapisserie", "poterie", "fresque", "ciel", "nuage", "orage", "brouillard",
  "neige", "glace", "froid", "chaud", "sable", "rocher", "rivage",
  "caverne", "cascade", "vallée", "prairie", "champ", "jardinage", "verger",
  "meuble", "armoire", "étagère", "chaussure", "sous-vêtements", "cadenas"
];

const enExtra = [
  "painter", "bridge", "engine", "pillow", "blanket", "jacket", "hat", "glove",
  "socks", "wallet", "backpack", "candle", "lantern", "suitcase", "passport",
  "compass", "map", "garden", "vase", "painting", "sculpture", "piano", "violin",
  "guitar", "drum", "saxophone", "trumpet", "harbor", "island", "volcano", "canyon"
];

const enBase = [
  "sun", "car", "music", "chocolate", "mountain", "computer",
  "sea", "phone", "garden", "cinema", "cat", "dog", "airplane",
  "coffee", "river", "window", "book", "school", "doctor", "pizza",
  "bike", "star", "rain", "table", "mirror", "smile", "travel",
  "keyboard", "internet", "photo", "museum", "police", "holiday",
  "restaurant", "cake", "orange", "banana", "ball", "guitar",
  "dance", "hospital", "airport", "boat", "forest", "desert",
  "snow", "spring", "winter", "summer", "autumn", "moon",
  "planet", "robot", "rocket", "castle", "prince", "dragon",
  "pirate", "mermaid", "ghost", "witch", "wizard", "treasure",
  "gift", "birthday", "wedding", "family", "friend", "love",
  "work", "office", "factory", "cow", "horse", "sheep",
  "fish", "bird", "butterfly", "bee", "spider", "snake",
  "apple", "strawberry", "lemon", "tomato", "cheese", "bread",
  "rice", "chicken", "pepper", "salt", "sugar", "milk",
  "tea", "water", "juice", "icecream", "perfume", "soap",
  "house", "door", "roof", "sofa", "chair", "lamp",
  "clock", "pen", "notebook", "backpack", "teacher", "student",
  "beach", "cloud", "storm", "wind", "rainbow", "volcano",
  "truck", "motorbike", "bus", "train", "subway", "taxi",
  "football", "tennis", "swimming", "basketball", "karate", "yoga",
  "camera", "microphone", "song", "movie", "actor", "scene",
  "story", "science", "nature", "energy", "space", "galaxy",
  "bridge", "piano", "princess", "flower", "umbrella", "river", "telescope",
  "pencil", "pocket", "piano", "lantern", "signal", "jungle",
  "island", "desert", "planet", "battery", "engine", "wallet",
  "mirror", "screen", "keyboard", "printer", "rocket", "sailboat",
  "lighthouse", "bridge", "tunnel", "forest", "village", "market"
];

module.exports = {
  ar: buildBank(arBase, 200, arExtra),
  fr: buildBank(frBase, 200, frExtra),
  en: buildBank(enBase, 200, enExtra),
};
