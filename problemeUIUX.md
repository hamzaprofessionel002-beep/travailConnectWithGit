# Travail Connect — Audit UI / UX

> Document vivant. Recense les défauts visuels & ergonomiques détectés dans
> l'app et les pistes de correction inspirées des standards mobiles 2026
> (simplicité, hiérarchie claire, palette unifiée, confiance immédiate).

---

## 1. Problèmes identifiés

### 1.1 Cohérence visuelle
- **Palette dispersée** : chaque rôle (client / artisan / entreprise) utilise
  des dégradés différents (bleu, orange, vert) sans système clair. Risque de
  perte d'identité.
- **Cartes hétérogènes** : `WorkerCard`, `CompanyCard`, cartes de devis et
  cartes de demandes ont des paddings/rayons/ombres différents.
- **Headers de page non standardisés** : certaines pages ont un sticky
  blur+border, d'autres un fond plat, d'autres aucun header.

### 1.2 Hiérarchie & lisibilité
- Titres parfois trop petits (`text-lg` 18px) pour un titre de page sur
  mobile — la reco UI moderne est 22–24px.
- Sous-titres et descriptions souvent au même poids/couleur que le corps,
  perte de hiérarchie.
- Trop de boutons "ghost" et "outline" côte-à-côte → confusion sur l'action
  primaire.

### 1.3 Espacements
- Padding latéral incohérent : `px-3`, `px-4`, `px-5`, `px-6` selon les
  écrans. Reco : un seul `px-4` (16dp) standard.
- Manque d'air vertical entre les blocs (notamment listes de cartes).

### 1.4 Navigation
- BottomNav à 5 onglets ✅ mais l'icône d'action principale (publier une
  demande) est absente du centre. Reco 2026 : FAB central ou onglet "+".
- Onglet "Espace pro" restait actif quand on allait sur "Profil" (corrigé).
- Modales fixes apparaissaient sous la BottomNav (corrigé, z-index).

### 1.5 Formulaires
- Pas de validation instantanée (erreurs visibles uniquement au submit).
- Labels parfois absents (placeholder seul → mauvaise accessibilité).
- Bouton "envoyer" parfois caché derrière le clavier mobile (corrigé pour
  devis, à généraliser).

### 1.6 États vides & chargement
- Spinners utilisés partout → préférer des **skeletons** pour la perception
  de vitesse.
- Pages vides ("aucun devis", "aucun rendez-vous") manquent d'un CTA clair
  pour relancer l'utilisateur.

### 1.7 Confiance & sécurité
- Page "Conditions générales" se fermait toute seule (corrigé : ajoutée aux
  routes publiques).
- Badges "Vérifié Pro" peu visibles sur certaines cartes.
- Pas de feedback toast systématique après création/suppression.

### 1.8 Mode invité
- Les boutons "contacter / WhatsApp / RDV" ont été gatés (corrigé), mais le
  message d'invitation à se connecter mérite un design plus clair (modal
  doux plutôt que toast).

### 1.9 RTL (arabe)
- Quelques icônes (flèches, chevrons) ne se retournent pas en RTL.
- Espacements `ms-/me-` manquants à certains endroits → utiliser `pl-/pr-`
  pose problème pour l'arabe.

### 1.10 Accessibilité
- Contraste insuffisant sur le texte muted (`text-muted-foreground`) sur
  fond clair.
- Pas de `aria-label` sur plusieurs boutons icônes (notifications, fermer).
- Tap targets parfois < 44×44 (recommandation Apple/Google).

---

## 2. Système de design cible

### 2.1 Palette unifiée
| Token             | Hex      | Usage                                |
|-------------------|----------|--------------------------------------|
| `--primary`       | #2563EB  | Confiance, actions principales       |
| `--success`       | #10B981  | Succès, validations                  |
| `--accent`        | #F97316  | Actions secondaires, artisans        |
| `--destructive`   | #EF4444  | Erreurs, suppressions                |
| `--background`    | #F8FAFC  | Fond global                          |
| `--foreground`    | #0F172A  | Texte principal                      |
| `--muted-fg`      | #64748B  | Texte secondaire                     |

Identification par rôle :
- 🔵 **Bleu** = Client (par défaut)
- 🟠 **Orange** = Artisan
- 🟢 **Vert** = Entreprise

### 2.2 Typographie
- Titre page : `text-2xl font-bold` (24sp)
- Titre section : `text-lg font-semibold` (18sp)
- Corps : `text-base` (16sp)
- Petit : `text-sm` (14sp)
- Jamais < 12sp.

### 2.3 Espacements
- Échelle : 8 / 16 / 24 / 32 dp
- Padding latéral standard : `px-4` (16dp)
- Entre sections : `space-y-6` (24dp)

### 2.4 Composants
- **Bouton primaire** : `rounded-2xl py-3 px-6 bg-primary text-white shadow-md`
- **Carte** : `rounded-2xl p-4 bg-card shadow-sm border border-border`
- **Header sticky** : blur + bordure basse, hauteur 60dp
- **Skeleton loading** pour toutes les listes (à généraliser).

### 2.5 Micro-interactions
- Transitions 200–300ms `ease-out`
- `active:scale-95` sur les boutons (déjà partiellement appliqué).
- Toast top-center pour succès, bottom pour info contextuelle.

---

## 3. Plan de correction (par priorité)

### ✅ Déjà corrigé
- Page `/terms` accessible sans connexion.
- Titres `menu.*` rendus correctement (suppression des casts).
- Bouton validation devis visible au-dessus du clavier.
- Z-index BottomNav vs modales.
- Onglet actif BottomNav (profil ≠ pro).
- Gating mode invité (contact, WhatsApp, RDV).
- **FAB central « + »** ajouté dans la BottomNav (publier une demande).
- **Composant `<PageHeader />`** réutilisable (blur sticky 60dp + back accessible).
- **Composant `<AppCard />`** unifié (radius 2xl, padding 4, ombre, border).
- **Composant `<EmptyState />`** illustré avec CTA primaire.
- **`<GuestGateDialog />`** : modal douce remplaçant les toasts d'invitation.
- **`<ListSkeleton />`** pour remplacer les spinners sur listes.
- **Contraste muted** renforcé (oklch L 0.5 → 0.42) → conforme AA.
- **Helper `.rtl-flip`** + `rtl:rotate-180` sur flèche back pour RTL.
- **Tap targets** : back button et icônes nav ≥ 44×44 via `min-h-11 min-w-11`.
- **`aria-label`** ajouté sur back / fermer / FAB / nav principale.

### 🔜 À traiter ensuite
1. Appliquer `<PageHeader />` et `<AppCard />` sur quotes, requests,
   appointments, browse, favorites, notifications.
2. Remplacer chaque `Loader2` plein écran par `<ListSkeleton />`.
3. Brancher `<EmptyState />` à la place des écrans "aucun …".
4. Audit RTL complet : tous les chevrons → ajouter `rtl-flip`.
5. Validation instantanée (zod + react-hook-form) sur tous les forms.

---

## 4. Référence rapide pour le code

```tsx
// Bouton primaire
<button className="w-full rounded-2xl py-3 bg-primary text-primary-foreground font-semibold shadow-md active:scale-95 transition-transform">
  Action
</button>

// Carte standard
<article className="rounded-2xl p-4 bg-card border border-border shadow-sm space-y-3">
  …
</article>

// Header sticky
<header className="sticky top-0 z-30 backdrop-blur-xl bg-card/80 border-b border-border">
  <div className="max-w-lg mx-auto flex items-center gap-3 px-4 py-3">
    <BackButton />
    <h1 className="text-xl font-bold flex-1 truncate">Titre</h1>
  </div>
</header>
```

---

*Dernière mise à jour : 2026-06-10 — maintenu manuellement à chaque
itération UI.*
