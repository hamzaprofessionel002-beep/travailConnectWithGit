/**
 * Adapter: convertit une Company (base/données enregistrées) en Showroom
 * pour réutiliser l'UI riche de /showroom sur les fiches société.
 */
import type { Company } from "@/data/companies";
import type {
  Showroom,
  ShowroomCategory,
  ShowroomProduct,
  Training,
  Reel,
  BeforeAfter,
  Promotion,
  Sample,
  Project,
  Review,
  Tool,
  FeedItem,
} from "@/lib/showroom-data";

const img = (q: string, w = 800) =>
  `https://images.unsplash.com/${q}?auto=format&fit=crop&q=70&w=${w}`;

type Pack = {
  cover: string;
  products: { title: string; description: string; price: number; image: string; colors?: string[] }[];
  newProducts: { title: string; description: string; price: number; image: string; badge: "new" | "trending" | "recommended" }[];
  trainings: { title: string; description: string; image: string }[];
  reels: { title: string; poster: string }[];
  beforeAfter: { title: string; before: string; after: string }[];
  promos: { title: string; discount: number; image: string }[];
  samples: { title: string; description: string; image: string }[];
  projects: { title: string; image: string; products: string[] }[];
  tools: { title: string; icon: string; description: string; kind: Tool["kind"] }[];
};

const PACKS: Record<string, Pack> = {
  "Peinture": {
    cover: img("photo-1562259949-e8e7689d7828", 1200),
    products: [
      { title: "Peinture intérieure mate", description: "Lavable, faible odeur, séchage rapide.", price: 89, image: img("photo-1589939705384-5185137a7f0f"), colors: ["#f5f5f0", "#dcd8c8", "#b8b3a0"] },
      { title: "Peinture façade", description: "Protection UV + intempéries 10 ans.", price: 210, image: img("photo-1503594384566-461fe158e797") },
      { title: "Sous-couche universelle", description: "Accroche maximale tout support.", price: 65, image: img("photo-1572883454114-1cf0031ede2a") },
      { title: "Effet sable décoratif", description: "Finition mate, application facile.", price: 145, image: img("photo-1581858726788-75bc0f6a952d"), colors: ["#e8d8b0", "#c9a875"] },
    ],
    newProducts: [
      { title: "Finition velours", description: "Toucher doux, ultra lavable.", price: 175, image: img("photo-1615529182904-14819c35db37"), badge: "new" },
      { title: "Eco Line Bio", description: "100% sans COV.", price: 198, image: img("photo-1558618666-fcd25c85cd64"), badge: "trending" },
      { title: "Color Match 4000", description: "Teintes sur mesure en 5 min.", price: 120, image: img("photo-1513519245088-0e12902e5a38"), badge: "recommended" },
    ],
    trainings: [
      { title: "Techniques décoratives", description: "Stucco, tadelakt, effets métallisés.", image: img("photo-1581094288338-2314dddb7ece") },
      { title: "Diagnostic humidité", description: "Identifier la cause et traiter.", image: img("photo-1581094651181-35942459ef82") },
    ],
    reels: [
      { title: "Appliquer l'anti-humidité", poster: img("photo-1589939705384-5185137a7f0f", 600) },
      { title: "Préparer un mur", poster: img("photo-1572883454114-1cf0031ede2a", 600) },
      { title: "Réussir l'effet sable", poster: img("photo-1581858726788-75bc0f6a952d", 600) },
    ],
    beforeAfter: [
      { title: "Salle de bain rénovée", before: img("photo-1564540583246-934409427776"), after: img("photo-1552321554-5fefe8c9ef14") },
      { title: "Façade restaurée", before: img("photo-1503594384566-461fe158e797"), after: img("photo-1600585154340-be6161a56a0c") },
    ],
    promos: [
      { title: "Pack peintre pro -20%", discount: 20, image: img("photo-1607435097405-db48f377bff6") },
      { title: "Velvet 5L offerte dès 3", discount: 33, image: img("photo-1615529182904-14819c35db37") },
    ],
    samples: [
      { title: "Échantillon sable décoratif", description: "Pot 250ml pour test.", image: img("photo-1581858726788-75bc0f6a952d", 500) },
      { title: "Nuancier 300 teintes", description: "Cartonné, livré sous 48h.", image: img("photo-1513519245088-0e12902e5a38", 500) },
    ],
    projects: [
      { title: "Villa moderne", image: img("photo-1600585154340-be6161a56a0c"), products: ["Velvet", "Eco Line"] },
      { title: "Hôtel boutique", image: img("photo-1582719478250-c89cae4dc85b"), products: ["Sable Décoratif"] },
    ],
    tools: [
      { title: "Calculateur peinture", icon: "🎨", description: "Litres + coût estimé.", kind: "paint-calc" },
      { title: "Estimation matériaux", icon: "📦", description: "Liste complète.", kind: "material-est" },
    ],
  },
  "Plomberie": {
    cover: img("photo-1604147706283-d7119b5b822c", 1200),
    products: [
      { title: "Kit raccord rapide", description: "Installation sans flamme.", price: 320, image: img("photo-1581092580497-e0d23cbdf1dc") },
      { title: "Chauffe-eau 100L A+++", description: "Garantie 5 ans.", price: 1290, image: img("photo-1581094271901-8022df4466f9") },
      { title: "Mitigeur thermostatique", description: "Confort & économies d'eau.", price: 220, image: img("photo-1581092580497-e0d23cbdf1dc") },
      { title: "Pompe surpresseur", description: "Pression constante.", price: 540, image: img("photo-1604147706283-d7119b5b822c") },
    ],
    newProducts: [
      { title: "Système sans soudure", description: "Gain de temps 60%.", price: 540, image: img("photo-1581092580497-e0d23cbdf1dc"), badge: "new" },
      { title: "Détecteur de fuite WiFi", description: "Alerte temps réel.", price: 180, image: img("photo-1607472586893-edb57bdc0e39"), badge: "trending" },
    ],
    trainings: [
      { title: "Soudure cuivre & PER", description: "Niveau 1 certifiant.", image: img("photo-1607472586893-edb57bdc0e39") },
      { title: "Pose chauffe-eau thermo", description: "Atelier pratique.", image: img("photo-1581094271901-8022df4466f9") },
    ],
    reels: [
      { title: "Raccord rapide 30s", poster: img("photo-1581092580497-e0d23cbdf1dc", 600) },
      { title: "Détecter une fuite", poster: img("photo-1604147706283-d7119b5b822c", 600) },
    ],
    beforeAfter: [
      { title: "Salle de bain refaite", before: img("photo-1564540583246-934409427776"), after: img("photo-1552321554-5fefe8c9ef14") },
    ],
    promos: [
      { title: "Diagnostic fuite offert", discount: 100, image: img("photo-1604147706283-d7119b5b822c") },
      { title: "Pack robinetterie -15%", discount: 15, image: img("photo-1581092580497-e0d23cbdf1dc") },
    ],
    samples: [
      { title: "Échantillon raccord", description: "Pour test sur chantier.", image: img("photo-1581092580497-e0d23cbdf1dc", 500) },
    ],
    projects: [
      { title: "Résidence rénovée", image: img("photo-1600585154340-be6161a56a0c"), products: ["PressFit"] },
    ],
    tools: [
      { title: "Estimation plomberie", icon: "🚿", description: "Calcul rapide.", kind: "plumbing-est" },
      { title: "Estimation matériaux", icon: "📦", description: "Liste complète.", kind: "material-est" },
    ],
  },
  "Électricité": {
    cover: img("photo-1565608438257-fac3c27beb36", 1200),
    products: [
      { title: "Tableau électrique connecté", description: "Pilotage à distance.", price: 890, image: img("photo-1565608438257-fac3c27beb36") },
      { title: "Borne de recharge VE", description: "Type 2, 7-22 kW.", price: 1450, image: img("photo-1593941707882-a5bba14938c7") },
      { title: "Pack LED salle de bain", description: "IP65, dimmable.", price: 180, image: img("photo-1558002038-1055907df827") },
      { title: "Interphone vidéo", description: "Wi-Fi, écran 7\".", price: 420, image: img("photo-1581094794329-c8112a89af12") },
    ],
    newProducts: [
      { title: "Domotique sans fil", description: "Compatible toute marque.", price: 320, image: img("photo-1558002038-1055907df827"), badge: "new" },
      { title: "Audit énergétique", description: "Diagnostic complet.", price: 0, image: img("photo-1593941707882-a5bba14938c7"), badge: "recommended" },
    ],
    trainings: [
      { title: "Norme NF C 15-100", description: "Mise à jour 2026.", image: img("photo-1565608438257-fac3c27beb36") },
      { title: "Configuration domotique", description: "Atelier pratique.", image: img("photo-1558002038-1055907df827") },
    ],
    reels: [
      { title: "Remplacer une prise", poster: img("photo-1581094794329-c8112a89af12", 600) },
      { title: "Disjoncteur qui saute ?", poster: img("photo-1565608438257-fac3c27beb36", 600) },
    ],
    beforeAfter: [
      { title: "Tableau mis aux normes", before: img("photo-1565608438257-fac3c27beb36"), after: img("photo-1558002038-1055907df827") },
    ],
    promos: [
      { title: "LED SDB -25%", discount: 25, image: img("photo-1558002038-1055907df827") },
      { title: "Devis mise aux normes offert", discount: 100, image: img("photo-1565608438257-fac3c27beb36") },
    ],
    samples: [
      { title: "Catalogue luminaires", description: "Édition 2026.", image: img("photo-1558002038-1055907df827", 500) },
    ],
    projects: [
      { title: "Villa connectée", image: img("photo-1600585154340-be6161a56a0c"), products: ["Domotique", "LED"] },
    ],
    tools: [
      { title: "Estimation matériaux", icon: "📦", description: "Liste complète.", kind: "material-est" },
    ],
  },
  "Climatisation": {
    cover: img("photo-1631545806609-08ee69bc8a6c", 1200),
    products: [
      { title: "Climatiseur inverter A+++", description: "Silencieux, économique.", price: 1890, image: img("photo-1631545806609-08ee69bc8a6c") },
      { title: "Pompe à chaleur réversible", description: "Chauffe & rafraîchit.", price: 3200, image: img("photo-1631545806609-08ee69bc8a6c") },
      { title: "Filtre anti-allergènes", description: "Pose offerte.", price: 95, image: img("photo-1581094794329-c8112a89af12") },
      { title: "Multi-split 3 pièces", description: "Tout-en-un.", price: 4500, image: img("photo-1631545806609-08ee69bc8a6c") },
    ],
    newProducts: [
      { title: "Clim connectée Wi-Fi", description: "Contrôle smartphone.", price: 2100, image: img("photo-1631545806609-08ee69bc8a6c"), badge: "new" },
    ],
    trainings: [
      { title: "Fluides frigorigènes", description: "Manipulation sécurisée.", image: img("photo-1631545806609-08ee69bc8a6c") },
    ],
    reels: [
      { title: "Nettoyer ses filtres", poster: img("photo-1631545806609-08ee69bc8a6c", 600) },
    ],
    beforeAfter: [
      { title: "Pose multi-split", before: img("photo-1564540583246-934409427776"), after: img("photo-1631545806609-08ee69bc8a6c") },
    ],
    promos: [
      { title: "Entretien clim -30%", discount: 30, image: img("photo-1631545806609-08ee69bc8a6c") },
    ],
    samples: [
      { title: "Catalogue clim 2026", description: "Toutes gammes.", image: img("photo-1631545806609-08ee69bc8a6c", 500) },
    ],
    projects: [
      { title: "Bureau climatisé", image: img("photo-1600585154340-be6161a56a0c"), products: ["Multi-split"] },
    ],
    tools: [
      { title: "Estimation matériaux", icon: "📦", description: "Liste complète.", kind: "material-est" },
    ],
  },
  "Construction": {
    cover: img("photo-1503387762-592deb58ef4e", 1200),
    products: [
      { title: "Isolant biosourcé", description: "Performance + écologie.", price: 45, image: img("photo-1503387762-592deb58ef4e") },
      { title: "Carrelage grand format", description: "60x120 cm rectifié.", price: 38, image: img("photo-1600585154340-be6161a56a0c") },
      { title: "Béton prêt à l'emploi", description: "Livraison toupie.", price: 180, image: img("photo-1503387762-592deb58ef4e") },
      { title: "Placo hydrofuge", description: "Spécial pièces humides.", price: 22, image: img("photo-1600585154340-be6161a56a0c") },
    ],
    newProducts: [
      { title: "Service BIM complet", description: "Du plan à la livraison.", price: 0, image: img("photo-1503387762-592deb58ef4e"), badge: "new" },
    ],
    trainings: [
      { title: "Lecture de plans", description: "Métrés & quantitatif.", image: img("photo-1503387762-592deb58ef4e") },
      { title: "Sécurité chantier", description: "PPSPS & EPI.", image: img("photo-1600585154340-be6161a56a0c") },
    ],
    reels: [
      { title: "Préparer une dalle", poster: img("photo-1503387762-592deb58ef4e", 600) },
    ],
    beforeAfter: [
      { title: "Extension réalisée", before: img("photo-1564540583246-934409427776"), after: img("photo-1600585154340-be6161a56a0c") },
    ],
    promos: [
      { title: "Étude faisabilité offerte", discount: 100, image: img("photo-1503387762-592deb58ef4e") },
      { title: "Extensions -10%", discount: 10, image: img("photo-1600585154340-be6161a56a0c") },
    ],
    samples: [
      { title: "Échantillon carrelage", description: "Choix de format.", image: img("photo-1600585154340-be6161a56a0c", 500) },
    ],
    projects: [
      { title: "Maison contemporaine", image: img("photo-1600585154340-be6161a56a0c"), products: ["Isolant bio", "Carrelage XL"] },
    ],
    tools: [
      { title: "Quantité carreaux", icon: "🧱", description: "Surface + format.", kind: "tile-calc" },
      { title: "Estimation matériaux", icon: "📦", description: "Liste complète.", kind: "material-est" },
    ],
  },
};

const DEFAULT_PACK: Pack = PACKS["Peinture"];

export function companyToShowroom(c: Company): Showroom {
  const pack = PACKS[c.category] ?? DEFAULT_PACK;
  const category = (c.category as ShowroomCategory) ?? "Peinture";
  const cover = c.cover || pack.cover;

  const products: ShowroomProduct[] = pack.products.map((p, i) => ({
    id: `${c.id}-p-${i}`, title: p.title, description: p.description,
    price: p.price, currency: "DT", image: p.image, available: true, colors: p.colors,
  }));
  const newProducts: ShowroomProduct[] = pack.newProducts.map((p, i) => ({
    id: `${c.id}-n-${i}`, title: p.title, description: p.description,
    price: p.price, currency: "DT", image: p.image, available: true, badge: p.badge,
  }));
  const trainings: Training[] = pack.trainings.map((t, i) => ({
    id: `${c.id}-t-${i}`, title: t.title, description: t.description,
    duration: i === 0 ? "2 jours" : "1 jour",
    date: i === 0 ? "12 juin 2026" : "28 juin 2026",
    participants: 12 + i * 4, certificate: true, image: t.image,
  }));
  const reels: Reel[] = pack.reels.map((r, i) => ({
    id: `${c.id}-r-${i}`, title: r.title, poster: r.poster,
    duration: i === 0 ? "0:42" : "1:05", views: 5000 + i * 2400,
  }));
  const beforeAfter: BeforeAfter[] = pack.beforeAfter.map((b, i) => ({
    id: `${c.id}-ba-${i}`, title: b.title, before: b.before, after: b.after, location: c.city,
  }));
  const promotions: Promotion[] = pack.promos.map((p, i) => ({
    id: `${c.id}-pr-${i}`, title: p.title, discount: p.discount,
    endsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * (3 + i * 2)).toISOString(),
    stock: 40 + i * 12, image: p.image,
  }));
  const samples: Sample[] = pack.samples.map((s, i) => ({
    id: `${c.id}-s-${i}`, title: s.title, description: s.description, image: s.image,
  }));
  const projects: Project[] = pack.projects.map((p, i) => ({
    id: `${c.id}-pj-${i}`, title: p.title, location: c.city, image: p.image,
    products: p.products, partners: [c.name],
  }));
  const reviews: Review[] = [
    { id: `${c.id}-rv-1`, author: "Sami T.", role: "Client", rating: 5, quality: 5, ease: 4, durability: 5, value: 5, comment: "Service professionnel, équipe compétente et ponctuelle.", date: "Il y a 3 jours" },
    { id: `${c.id}-rv-2`, author: "Leila M.", role: "Architecte", rating: 4, quality: 5, ease: 4, durability: 4, value: 4, comment: "Très bon travail, rapport qualité-prix excellent.", date: "Il y a 1 semaine" },
    { id: `${c.id}-rv-3`, author: "Karim B.", role: "Artisan", rating: 5, quality: 5, ease: 5, durability: 5, value: 4, comment: "Travail soigné et finitions parfaites.", date: "Il y a 2 semaines" },
  ];
  const tools: Tool[] = pack.tools.map((t, i) => ({
    id: `${c.id}-tl-${i}`, title: t.title, icon: t.icon, description: t.description, kind: t.kind,
  }));
  const feed: FeedItem[] = [
    promotions[0] && { id: `${c.id}-f-1`, kind: "promo" as const, title: promotions[0].title, image: promotions[0].image, tag: "Promo" },
    trainings[0] && { id: `${c.id}-f-2`, kind: "training" as const, title: trainings[0].title, image: trainings[0].image, tag: "Formation" },
    reels[0] && { id: `${c.id}-f-3`, kind: "reel" as const, title: reels[0].title, image: reels[0].poster, tag: "Reel" },
    newProducts[0] && { id: `${c.id}-f-4`, kind: "product" as const, title: newProducts[0].title, image: newProducts[0].image, tag: "Nouveau" },
  ].filter(Boolean) as FeedItem[];

  return {
    id: c.id, name: c.name, category,
    logo: c.logo, cover,
    rating: c.rating ?? 0, reviewsCount: c.reviewsCount ?? 0,
    followers: Math.max(800, (c.reviewsCount ?? 0) * 90),
    verified: c.verified,
    phone: c.phone ?? "", whatsapp: (c.phone ?? "").replace(/[^0-9]/g, ""),
    about: c.description,
    products, newProducts, trainings, reels, beforeAfter,
    promotions, samples, projects, reviews, tools, feed,
  };
}
