/**
 * Showroom Société — données mock (prêtes à brancher sur Firestore).
 * Structure pensée pour scalabilité : un showroom par société, sections indépendantes.
 */

export type ShowroomCategory =
  | "Peinture"
  | "Plomberie"
  | "Électricité"
  | "Climatisation"
  | "Matériaux"
  | "Outils"
  | "Décoration";

export interface ShowroomProduct {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  image: string;
  available: boolean;
  colors?: string[];
  pdfUrl?: string;
  badge?: "new" | "trending" | "recommended";
}

export interface Training {
  id: string;
  title: string;
  description: string;
  duration: string;
  date: string;
  participants: number;
  certificate: boolean;
  image: string;
}

export interface Reel {
  id: string;
  title: string;
  poster: string;
  duration: string;
  views: number;
}

export interface BeforeAfter {
  id: string;
  title: string;
  before: string;
  after: string;
  location: string;
}

export interface Promotion {
  id: string;
  title: string;
  discount: number;
  endsAt: string; // ISO
  stock: number;
  image: string;
}

export interface Sample {
  id: string;
  title: string;
  description: string;
  image: string;
}

export interface Project {
  id: string;
  title: string;
  location: string;
  image: string;
  products: string[];
  partners: string[];
}

export interface Review {
  id: string;
  author: string;
  role: string;
  rating: number;
  quality: number;
  ease: number;
  durability: number;
  value: number;
  comment: string;
  date: string;
}

export interface Tool {
  id: string;
  title: string;
  icon: string;
  description: string;
  kind: "paint-calc" | "tile-calc" | "plumbing-est" | "material-est";
}

export interface FeedItem {
  id: string;
  kind: "product" | "promo" | "training" | "reel" | "post";
  title: string;
  subtitle?: string;
  image: string;
  tag?: string;
}

export interface Showroom {
  id: string;
  name: string;
  category: ShowroomCategory;
  logo: string;
  cover: string;
  rating: number;
  reviewsCount: number;
  followers: number;
  verified: boolean;
  phone: string;
  whatsapp: string;
  about: string;
  products: ShowroomProduct[];
  newProducts: ShowroomProduct[];
  trainings: Training[];
  reels: Reel[];
  beforeAfter: BeforeAfter[];
  promotions: Promotion[];
  samples: Sample[];
  projects: Project[];
  reviews: Review[];
  tools: Tool[];
  feed: FeedItem[];
}

// Images Unsplash optimisées (q=80, w=800) — lazy-loadées côté composants
const img = (q: string, w = 800) =>
  `https://images.unsplash.com/${q}?auto=format&fit=crop&q=70&w=${w}`;

export const SHOWROOMS: Showroom[] = [
  {
    id: "atlas-peinture",
    name: "Peinture Atlas Tunisie",
    category: "Peinture",
    logo: img("photo-1607435097405-db48f377bff6", 200),
    cover: img("photo-1562259949-e8e7689d7828", 1200),
    rating: 4.8,
    reviewsCount: 312,
    followers: 12400,
    verified: true,
    phone: "+216 71 234 567",
    whatsapp: "+21671234567",
    about:
      "Leader de la peinture professionnelle. Produits résistants, formations certifiantes et accompagnement des artisans depuis 1998.",
    products: [
      {
        id: "p1",
        title: "Peinture Anti-Humidité Atlas Pro",
        description: "Résiste à l'humidité intérieure pendant 5 ans.",
        price: 89,
        currency: "DT",
        image: img("photo-1589939705384-5185137a7f0f"),
        available: true,
        colors: ["#f5f5f0", "#dcd8c8", "#b8b3a0"],
        pdfUrl: "#",
      },
      {
        id: "p2",
        title: "Peinture Sable Décoratif",
        description: "Effet sable premium, finition mate, application facile.",
        price: 145,
        currency: "DT",
        image: img("photo-1581858726788-75bc0f6a952d"),
        available: true,
        colors: ["#e8d8b0", "#c9a875", "#8a6f48"],
        pdfUrl: "#",
      },
      {
        id: "p3",
        title: "Sous-couche universelle",
        description: "Accroche maximale sur tout support.",
        price: 65,
        currency: "DT",
        available: true,
        image: img("photo-1572883454114-1cf0031ede2a"),
      },
      {
        id: "p4",
        title: "Peinture façade longue durée",
        description: "Protection UV + intempéries 10 ans garantie.",
        price: 210,
        currency: "DT",
        available: false,
        image: img("photo-1503594384566-461fe158e797"),
      },
    ],
    newProducts: [
      {
        id: "n1",
        title: "Atlas Velvet — Finition velours",
        description: "Toucher doux, ultra lavable, sans odeur.",
        price: 175,
        currency: "DT",
        image: img("photo-1615529182904-14819c35db37"),
        available: true,
        badge: "new",
      },
      {
        id: "n2",
        title: "Eco Line Bio",
        description: "100% sans COV, certifiée éco-responsable.",
        price: 198,
        currency: "DT",
        image: img("photo-1558618666-fcd25c85cd64"),
        available: true,
        badge: "trending",
      },
      {
        id: "n3",
        title: "Atlas Color Match",
        description: "Plus de 4000 teintes sur mesure en 5 min.",
        price: 120,
        currency: "DT",
        image: img("photo-1513519245088-0e12902e5a38"),
        available: true,
        badge: "recommended",
      },
    ],
    trainings: [
      {
        id: "t1",
        title: "Techniques modernes peinture décorative",
        description: "Stucco, tadelakt et effets métallisés.",
        duration: "2 jours",
        date: "12 juin 2026",
        participants: 24,
        certificate: true,
        image: img("photo-1581094288338-2314dddb7ece"),
      },
      {
        id: "t2",
        title: "Diagnostic humidité & traitement",
        description: "Identifier la cause et appliquer la bonne solution.",
        duration: "1 jour",
        date: "28 juin 2026",
        participants: 18,
        certificate: true,
        image: img("photo-1581094651181-35942459ef82"),
      },
    ],
    reels: [
      { id: "r1", title: "Appliquer l'anti-humidité correctement", poster: img("photo-1589939705384-5185137a7f0f", 600), duration: "0:42", views: 18400 },
      { id: "r2", title: "Préparer un mur avant peinture", poster: img("photo-1572883454114-1cf0031ede2a", 600), duration: "1:05", views: 9200 },
      { id: "r3", title: "Réussir un effet sable", poster: img("photo-1581858726788-75bc0f6a952d", 600), duration: "0:58", views: 14100 },
    ],
    beforeAfter: [
      {
        id: "ba1",
        title: "Salle de bain rénovée",
        before: img("photo-1564540583246-934409427776"),
        after: img("photo-1552321554-5fefe8c9ef14"),
        location: "Tunis",
      },
      {
        id: "ba2",
        title: "Façade villa restaurée",
        before: img("photo-1503594384566-461fe158e797"),
        after: img("photo-1600585154340-be6161a56a0c"),
        location: "Sfax",
      },
    ],
    promotions: [
      {
        id: "pr1",
        title: "Pack peintre pro -20%",
        discount: 20,
        endsAt: new Date(Date.now() + 1000 * 60 * 60 * 72).toISOString(),
        stock: 42,
        image: img("photo-1607435097405-db48f377bff6"),
      },
      {
        id: "pr2",
        title: "Atlas Velvet 5L offerte dès 3 achetés",
        discount: 33,
        endsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 6).toISOString(),
        stock: 88,
        image: img("photo-1615529182904-14819c35db37"),
      },
    ],
    samples: [
      { id: "s1", title: "Échantillon peinture sable décoratif", description: "Pot 250ml pour tester teinte.", image: img("photo-1581858726788-75bc0f6a952d", 500) },
      { id: "s2", title: "Nuancier Atlas Color Match", description: "300 teintes physiques sur carton.", image: img("photo-1513519245088-0e12902e5a38", 500) },
      { id: "s3", title: "Catalogue produits 2026", description: "PDF + version imprimée.", image: img("photo-1581094288338-2314dddb7ece", 500) },
    ],
    projects: [
      {
        id: "pj1",
        title: "Villa à Sfax avec Atlas Pro",
        location: "Sfax",
        image: img("photo-1600585154340-be6161a56a0c"),
        products: ["Atlas Pro", "Atlas Velvet"],
        partners: ["Karim B.", "Atelier Sahara"],
      },
      {
        id: "pj2",
        title: "Hôtel boutique — La Marsa",
        location: "La Marsa",
        image: img("photo-1582719478250-c89cae4dc85b"),
        products: ["Sable Décoratif", "Eco Line"],
        partners: ["Studio Nord"],
      },
    ],
    reviews: [
      { id: "rv1", author: "Karim B.", role: "Peintre pro", rating: 5, quality: 5, ease: 4, durability: 5, value: 5, comment: "Anti-humidité parfait, tient sur les chantiers difficiles.", date: "Mai 2026" },
      { id: "rv2", author: "Sonia L.", role: "Architecte", rating: 4, quality: 5, ease: 4, durability: 4, value: 4, comment: "Finition velours bluffante, clients ravis.", date: "Avril 2026" },
    ],
    tools: [
      { id: "tl1", title: "Calculateur peinture (m²)", icon: "🎨", description: "Estime litres + coût.", kind: "paint-calc" },
      { id: "tl2", title: "Quantité carreaux", icon: "🧱", description: "Surface + format.", kind: "tile-calc" },
      { id: "tl3", title: "Estimation plomberie", icon: "🚿", description: "Devis rapide.", kind: "plumbing-est" },
      { id: "tl4", title: "Estimation matériaux", icon: "📦", description: "Liste complète.", kind: "material-est" },
    ],
    feed: [
      { id: "f1", kind: "promo", title: "-20% pack peintre", image: img("photo-1607435097405-db48f377bff6", 600), tag: "Promo" },
      { id: "f2", kind: "training", title: "Formation déco juin", image: img("photo-1581094288338-2314dddb7ece", 600), tag: "Formation" },
      { id: "f3", kind: "reel", title: "Tuto anti-humidité", image: img("photo-1589939705384-5185137a7f0f", 600), tag: "Reel" },
      { id: "f4", kind: "product", title: "Atlas Velvet nouveau", image: img("photo-1615529182904-14819c35db37", 600), tag: "Nouveau" },
    ],
  },
  {
    id: "plombix",
    name: "Plombix Pro",
    category: "Plomberie",
    logo: img("photo-1581094794329-c8112a89af12", 200),
    cover: img("photo-1604147706283-d7119b5b822c", 1200),
    rating: 4.7,
    reviewsCount: 184,
    followers: 7800,
    verified: true,
    phone: "+216 70 555 100",
    whatsapp: "+21670555100",
    about: "Solutions de plomberie sans soudure, formations agréées et SAV 24/7.",
    products: [
      { id: "p1", title: "Kit raccord rapide PressFit", description: "Installation sans flamme.", price: 320, currency: "DT", image: img("photo-1581092580497-e0d23cbdf1dc"), available: true },
      { id: "p2", title: "Chauffe-eau ECO 100L", description: "Classe A+++, garantie 5 ans.", price: 1290, currency: "DT", image: img("photo-1581094271901-8022df4466f9"), available: true },
    ],
    newProducts: [
      { id: "n1", title: "Système plomberie sans soudure", description: "Gain de temps 60%.", price: 540, currency: "DT", image: img("photo-1581092580497-e0d23cbdf1dc"), available: true, badge: "new" },
    ],
    trainings: [
      { id: "t1", title: "Installation PressFit niveau 1", description: "Certifiant.", duration: "1 jour", date: "20 juin 2026", participants: 12, certificate: true, image: img("photo-1607472586893-edb57bdc0e39") },
    ],
    reels: [
      { id: "r1", title: "Raccord rapide en 30 sec", poster: img("photo-1581092580497-e0d23cbdf1dc", 600), duration: "0:30", views: 12000 },
    ],
    beforeAfter: [
      { id: "ba1", title: "Salle de bain refaite à neuf", before: img("photo-1564540583246-934409427776"), after: img("photo-1552321554-5fefe8c9ef14"), location: "Sousse" },
    ],
    promotions: [
      { id: "pr1", title: "Pack plombier pro -20%", discount: 20, endsAt: new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString(), stock: 25, image: img("photo-1604147706283-d7119b5b822c") },
    ],
    samples: [
      { id: "s1", title: "Échantillon raccord PressFit", description: "Pour test sur chantier.", image: img("photo-1581092580497-e0d23cbdf1dc", 500) },
    ],
    projects: [
      { id: "pj1", title: "Résidence à Sousse", location: "Sousse", image: img("photo-1600585154340-be6161a56a0c"), products: ["PressFit"], partners: ["Mehdi K."] },
    ],
    reviews: [
      { id: "rv1", author: "Mehdi K.", role: "Plombier", rating: 5, quality: 5, ease: 5, durability: 5, value: 4, comment: "Plus de soudure, juste rapide et propre.", date: "Mai 2026" },
    ],
    tools: [
      { id: "tl1", title: "Estimation plomberie", icon: "🚿", description: "Calcul rapide devis.", kind: "plumbing-est" },
      { id: "tl2", title: "Estimation matériaux", icon: "📦", description: "Liste complète.", kind: "material-est" },
    ],
    feed: [
      { id: "f1", kind: "product", title: "Système sans soudure", image: img("photo-1581092580497-e0d23cbdf1dc", 600), tag: "Nouveau" },
      { id: "f2", kind: "promo", title: "Pack pro -20%", image: img("photo-1604147706283-d7119b5b822c", 600), tag: "Promo" },
    ],
  },
];

export function getShowroom(id: string): Showroom | null {
  return SHOWROOMS.find((s) => s.id === id) ?? null;
}
