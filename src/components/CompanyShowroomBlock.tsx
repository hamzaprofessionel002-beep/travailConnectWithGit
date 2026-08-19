/**
 * CompanyShowroomBlock — bloc "Showroom" affiché sur la fiche société.
 * Clickable : au clic sur une option, déploie 4+ détails liés au métier.
 * Les détails dépendent de la catégorie (Peinture, Plomberie, etc.).
 */
import { useState } from "react";
import { ChevronDown, Sparkles, Tag, GraduationCap, Video } from "lucide-react";

type Option = {
  key: string;
  label: string;
  Icon: typeof Sparkles;
  color: string;
  details: string[];
};

function buildOptions(category: string): Option[] {
  const C: Record<string, { news: string[]; promos: string[]; trainings: string[]; tutos: string[] }> = {
    "Peinture": {
      news: [
        "Nouvelle gamme de peintures écologiques sans COV",
        "Arrivage de finitions mates effet velours",
        "Catalogue 2026 — 120 nuances inédites",
        "Service de conseil couleur à domicile",
      ],
      promos: [
        "−20% sur les peintures intérieures (10L et +)",
        "Pack façade : 3 seaux achetés, le 4ᵉ offert",
        "Devis gratuit pour toute surface > 80 m²",
        "Remise fidélité 10% dès la 2ᵉ commande",
      ],
      trainings: [
        "Formation : techniques décoratives (stuc, glacis)",
        "Atelier : préparation de supports professionnels",
        "Session : peinture spéciale humidité & salle de bain",
        "Initiation : harmonies de couleurs",
      ],
      tutos: [
        "Comment éviter les traces de rouleau",
        "Préparer un mur abîmé en 5 étapes",
        "Choisir la bonne sous-couche selon le support",
        "Réussir une bande de finition propre",
      ],
    },
    "Plomberie": {
      news: [
        "Nouvelle gamme de chauffe-eau connectés",
        "Service d'urgence 24/7 étendu à toute la région",
        "Détection de fuite par caméra thermique",
        "Garantie 5 ans sur installations neuves",
      ],
      promos: [
        "Diagnostic fuite offert ce mois-ci",
        "−15% sur le remplacement de robinetterie",
        "Pack entretien annuel chaudière à prix réduit",
        "Contrat maintenance : 2ᵉ visite offerte",
      ],
      trainings: [
        "Formation : soudure cuivre & PER",
        "Atelier : pose de chauffe-eau thermodynamique",
        "Session : raccordement aux normes 2026",
        "Initiation : dépannage rapide sanitaire",
      ],
      tutos: [
        "Déboucher un évier sans produits chimiques",
        "Changer un joint de robinet en 2 minutes",
        "Détecter une fuite cachée chez soi",
        "Purger un radiateur correctement",
      ],
    },
    "Électricité": {
      news: [
        "Tableaux électriques connectés en stock",
        "Bornes de recharge VE — installation certifiée",
        "Nouveau service : audit énergétique gratuit",
        "Domotique sans fil compatible toute marque",
      ],
      promos: [
        "−25% sur l'éclairage LED salle de bain",
        "Mise aux normes : devis offert",
        "Pack domotique 3 pièces à prix promo",
        "Installation interphone : -100 DT ce mois",
      ],
      trainings: [
        "Formation : norme NF C 15-100 mise à jour",
        "Atelier : pose et configuration domotique",
        "Session : sécurité différentielle & terre",
        "Initiation : panneaux solaires résidentiels",
      ],
      tutos: [
        "Remplacer une prise en toute sécurité",
        "Identifier un disjoncteur qui saute",
        "Installer un variateur de lumière",
        "Brancher correctement un va-et-vient",
      ],
    },
    "Climatisation": {
      news: [
        "Nouvelle génération de climatiseurs inverter A+++",
        "Pompes à chaleur réversibles en stock",
        "Service entretien printemps disponible",
        "Filtres anti-allergènes — pose offerte",
      ],
      promos: [
        "Entretien clim : −30% jusqu'à fin du mois",
        "Pack pose + 2 ans d'entretien à prix unique",
        "Remplacement filtre offert avec révision",
        "Devis pose multi-split gratuit",
      ],
      trainings: [
        "Formation : manipulation des fluides frigorigènes",
        "Atelier : diagnostic panne climatisation",
        "Session : pose pompe à chaleur air-eau",
        "Initiation : entretien préventif saisonnier",
      ],
      tutos: [
        "Nettoyer les filtres soi-même",
        "Optimiser la consommation de sa clim",
        "Réglages idéaux selon la saison",
        "Détecter une fuite de fluide",
      ],
    },
    "Construction": {
      news: [
        "Nouveaux matériaux isolants biosourcés",
        "Service BIM pour vos projets de A à Z",
        "Equipe agrandie : délais raccourcis",
        "Certification chantier propre obtenue",
      ],
      promos: [
        "Étude de faisabilité offerte",
        "−10% sur les extensions < 30 m²",
        "Pack rénovation cuisine + SDB",
        "Tarifs négociés sur le gros œuvre",
      ],
      trainings: [
        "Formation : lecture de plans & métrés",
        "Atelier : pose placo & cloisons sèches",
        "Session : sécurité chantier (PPSPS)",
        "Initiation : étanchéité toiture-terrasse",
      ],
      tutos: [
        "Préparer une dalle béton propre",
        "Choisir un isolant adapté à sa région",
        "Lire un plan d'architecte rapidement",
        "Anticiper les démarches d'urbanisme",
      ],
    },
  };

  const data =
    C[category] ?? {
      news: [
        "Nouveau service dédié aux particuliers",
        "Mise à jour de notre catalogue produits",
        "Élargissement de la zone d'intervention",
        "Équipe renforcée — délais raccourcis",
      ],
      promos: [
        "Devis gratuit toute prestation",
        "−15% pour les nouveaux clients",
        "Pack annuel à tarif préférentiel",
        "Remise fidélité sur 2ᵉ commande",
      ],
      trainings: [
        "Formation initiation au métier",
        "Atelier perfectionnement professionnel",
        "Session de mise à jour réglementaire",
        "Programme certifiant sur 5 jours",
      ],
      tutos: [
        "Conseils d'entretien essentiels",
        "Erreurs courantes à éviter",
        "Petit dépannage à faire soi-même",
        "Bien choisir son prestataire",
      ],
    };

  return [
    { key: "news", label: "Nouveautés", Icon: Sparkles, color: "text-primary bg-primary/10", details: data.news },
    { key: "promos", label: "Promotions", Icon: Tag, color: "text-tc-orange bg-tc-orange/10", details: data.promos },
    { key: "trainings", label: "Formations", Icon: GraduationCap, color: "text-tc-company bg-tc-company/10", details: data.trainings },
    { key: "tutos", label: "Tutos", Icon: Video, color: "text-tc-verified bg-tc-verified/10", details: data.tutos },
  ];
}

export function CompanyShowroomBlock({ category, companyName }: { category: string; companyName: string }) {
  const options = buildOptions(category);
  const [open, setOpen] = useState<string | null>("news");

  return (
    <div className="px-4 mt-5">
      <div className="rounded-2xl bg-card tc-shadow-card overflow-hidden border border-border">
        <div className="px-4 py-3 flex items-center gap-2 bg-gradient-brand-soft">
          <span className="text-lg">🛍️</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold leading-tight">Showroom — {companyName}</p>
            <p className="text-[11px] text-muted-foreground">Nouveautés, promos, formations & tutos</p>
          </div>
        </div>

        <div className="p-3 grid grid-cols-2 gap-2">
          {options.map((o) => {
            const isOpen = open === o.key;
            return (
              <button
                key={o.key}
                onClick={() => setOpen(isOpen ? null : o.key)}
                className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all text-left ${
                  isOpen ? "border-primary bg-primary/5" : "border-border bg-background active:scale-[0.98]"
                }`}
              >
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${o.color}`}>
                  <o.Icon size={15} />
                </span>
                <span className="flex-1 text-xs font-semibold">{o.label}</span>
                <ChevronDown size={14} className={`text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>
            );
          })}
        </div>

        {open && (
          <div className="px-3 pb-3 -mt-1">
            <div className="rounded-xl bg-secondary/60 p-3 space-y-2">
              {options
                .find((o) => o.key === open)!
                .details.map((d, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="mt-1 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                    <p className="text-xs leading-relaxed">{d}</p>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
