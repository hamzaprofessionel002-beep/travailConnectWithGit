# Travail Connect — Architecture & Modèle Freemium

> Document de référence : structure des fichiers, parcours utilisateur et
> répartition **Gratuit vs Payant**.
> Source de vérité côté code : `src/lib/access.ts` + `src/lib/subscriptions.ts`.

---

## 1. Philosophie

Le **gratuit doit suffire** pour attirer un maximum d'utilisateurs (clients,
artisans, sociétés). Le **payant** ne supprime aucune fonctionnalité de base :
il ajoute uniquement de la **visibilité**, de la **priorité d'accès aux
clients** et des **outils marketing / gestion** convoités.

Tout est en TND (DT) ou en **TC Coins** (devise virtuelle déjà configurée
dans `src/lib/coins.ts`).

---

## 2. Répartition Gratuit / Payant

### ✅ Gratuit (tout le monde)

#### Client
- Recherche d'artisans & d'entreprises
- Consultation **complète** de tous les profils (plus de masquage)
- Photos, vidéos, réalisations, avis & notes
- Envoyer une demande, recevoir des devis
- Chat + appel téléphonique
- Notifications, favoris, recherche vocale (Daggech AI)
- Géolocalisation, historique des demandes

#### Artisan
- Création de profil + photos / vidéos
- Métiers, compétences
- **Réception et réponse** aux demandes (5/jour en gratuit)
- Chat avec clients, publications simples
- Réception d'avis, gestion basique du profil

#### Société
- Profil société + services
- Réception de demandes, chat
- Équipe basique (jusqu'à 3 membres)
- Publications simples

### 🔥 Payant

#### Artisan Essentiel — **10 DT / mois**
- Badge ⭐ Vérifié
- Alertes instantanées
- Portfolio illimité
- Stats de base
- 50 TC Coins / mois

#### Artisan Pro — **20 DT / mois** (le plus populaire)
- Mise en avant **top résultats**
- Apparition sur la **page d'accueil**
- Suggestion par **l'IA**
- Badge 💎 Pro vérifié
- Réponses **illimitées** aux demandes
- **Accès prioritaire** aux coordonnées clients
- Multi-devis sur une même demande
- Vidéo de présentation, portfolio illimité
- Promotions & offres spéciales
- Statistiques avancées
- 150 TC Coins / mois

#### Société Business — **49 DT / mois**
- Tout le Pro +
- Publication illimitée d'offres d'emploi
- Base de données artisans + filtres avancés
- CRM intégré, dashboard complet, rapports
- Multi-utilisateurs (5 sièges)
- Publicité interne
- Badge 👑 Business
- Support 24/7
- 500 TC Coins / mois

---

## 3. Structure des fichiers

```
src/
├── lib/
│   ├── access.ts              ⭐ Source de vérité freemium (PLAN_FEATURES, useAccess)
│   ├── subscriptions.ts       Plans, prix, processPayment(), getSubscription()
│   ├── coins.ts               TC Coins (devise virtuelle) + earn/spend
│   ├── boosts.ts              Boost de visibilité (Pro/Business)
│   ├── loyalty.ts             Tiers de fidélité (Bronze→Diamant)
│   ├── ida.ts / ambassador.ts Programmes annexes
│   ├── tenders.ts             Appels d'offres (Société)
│   └── ...                    geoloc, validation, rtl, throttle, etc.
│
├── hooks/
│   ├── useModules.ts          Lit modules.proArtisan / modules.proCompany
│   ├── useRequireAuth.ts      Gate doux pour le mode invité
│   └── useGeolocation.ts
│
├── routes/                    (TanStack Router — file based)
│   ├── index.tsx              🏠 Accueil (gratuit, premium en tête)
│   ├── browse.tsx             🔍 Explorer  ⟶ TOUS profils visibles, tri premium d'abord
│   ├── worker.$workerId.tsx   👷 Profil artisan (gratuit)
│   ├── company.$companyId.tsx 🏢 Profil société (gratuit)
│   ├── requests.tsx           📩 Mes demandes envoyées (gratuit)
│   ├── quotes.tsx             📝 Mes devis reçus / envoyés (gratuit)
│   ├── appointments.tsx       📅 Rendez-vous (gratuit)
│   ├── favorites.tsx          ⭐ Favoris (gratuit)
│   ├── notifications.tsx      🔔 (gratuit, instantanées en Pro)
│   ├── profile.tsx / edit     👤 Profil utilisateur
│   ├── pro.tsx                🛠️ Espace Pro (activé si modules.pro*)
│   ├── premium.tsx            💎 Page upgrade (paywall)
│   ├── checkout.tsx           💳 Paiement plan / coins
│   └── admin.*.tsx            🔐 Back-office
│
├── components/
│   ├── search/LockedProfileCard.tsx   ⚠️ DEPRECATED (plus utilisé dans browse)
│   ├── coins/                          CoinBalance, EarnCoinsSheet, DailyReward
│   ├── premium/PremiumSheet.tsx        Bottom-sheet d'upgrade
│   ├── pro/                            Outils Pro (boost, stats, IDA, success)
│   ├── auth/AuthLanding.tsx            Connexion / Invité
│   ├── daggech/DaggechAI.tsx           Assistant vocal (gratuit)
│   ├── BottomNav.tsx                   Nav 5 onglets adaptative
│   ├── SplashScreen.tsx
│   ├── RequestModal.tsx / QuoteModal.tsx
│   ├── AppointmentBookingModal.tsx
│   └── ui/ (PageHeader, AppCard, EmptyState, ListSkeleton, ...)
│
├── integrations/firebase/   auth-context, services, notifications, messaging
├── i18n/                    fr / ar / ar_tn / en
├── data/                    workers.ts, companies.ts (seed/static)
└── store/useAppStore.ts     Zustand global state
```

---

## 4. Parcours utilisateurs (flow)

### Client (gratuit)
```
Splash → AuthLanding → (login OU invité)
  → Accueil → Recherche / Daggech AI
    → Profil artisan → Chat / Appel / Demander un devis
    → Mes demandes → Comparer devis → Accepter → Rendez-vous → Avis
```

### Artisan / Société (gratuit)
```
Splash → AuthLanding → Inscription (rôle choisi)
  → Profil complet → Reçoit demandes (5/j)
    → Répond → Chat → Devis → Rendez-vous
  → Promo en bas de l'écran : "Passer Pro pour réponses illimitées"
```

### Upgrade Premium
```
N'importe quelle action premium-gated
  → PremiumSheet (s'ouvre)
  → /premium (choix plan)
  → /checkout (D17, Flouci, Konnect, carte, GPay, ApplePay)
  → subscriptions/{uid}.status = active, plan = pro/business
  → Features débloquées via useAccess().has('feature')
```

---

## 5. Comment gater une feature (côté code)

```tsx
import { useAccess } from "@/lib/access";
import { PremiumSheet } from "@/components/premium/PremiumSheet";

function MyComponent() {
  const { has, isPremium } = useAccess();
  const [showUpgrade, setShowUpgrade] = useState(false);

  if (!has("unlimited_quote_responses")) {
    return <button onClick={() => setShowUpgrade(true)}>Passer Pro</button>;
  }
  // ...
}
```

Les features gratuites **ne doivent JAMAIS** appeler `useAccess().has(...)`.
Elles sont disponibles inconditionnellement.

---

## 6. Fichiers modifiés / créés pour ce refactor

### Créés
- `src/lib/access.ts` — registre central des features payantes + `useAccess()`
- `APP_STRUCTURE.md` — ce document

### Modifiés
- `src/lib/subscriptions.ts` — nouveaux plans (10 / 20 / 49 DT) alignés sur le brief
- `src/routes/browse.tsx` — **suppression du paywall** (`LockedProfileCard`, `FREE_RESULTS`)
  tous les profils sont désormais visibles ; les premium sont triés en tête.

### À retirer progressivement (deprecated, plus consommé)
- `src/components/search/LockedProfileCard.tsx`

---

## 7. Règles d'or

1. **Aucune feature de base ne doit être derrière un paywall.** Si un client
   ne peut pas voir un profil, contacter un artisan ou envoyer une demande
   sans payer, c'est un bug du modèle.
2. Le payant achète **du temps, de la visibilité et de la priorité** —
   pas l'accès à une fonctionnalité existante.
3. Toute nouvelle feature payante doit être ajoutée à `PLAN_FEATURES`
   dans `src/lib/access.ts` avant d'être gatée dans l'UI.
