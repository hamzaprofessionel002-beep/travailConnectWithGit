# Travail Connect — Refonte en rôles dynamiques

## Principe directeur

Un seul type de compte : **Utilisateur**. Le rôle n'est plus une catégorie figée mais un **ensemble de modules activables**. Tout utilisateur connecté a accès au socle commun (recherche, demande, chat, réservation, paiement, évaluation). Les modules Pro (Portfolio, Devis, Équipe…) s'ajoutent à la demande, sans recréer de compte.

```text
Utilisateur (socle commun)
├── Recherche · Demande · Chat · Réservation · Paiement · Évaluation · Favoris
└── Modules activables
    ├── [Pro Artisan]   Portfolio · Devis · Disponibilités · Stats · Visibilité · Badges
    └── [Pro Société]   Tout Artisan + Équipe · Recrutement · Projets · Multi-comptes · Rapports
```

Le mode invité (déjà en place) reste un sous-ensemble lecture seule du socle commun.

---

## Étape 1 — Socle commun pour tous les rôles connectés

**Objectif :** que chaque utilisateur connecté (client, artisan, société) puisse publier une demande, contacter, sauvegarder en favori, réserver, payer, noter — peu importe son rôle initial.

- Retirer toute condition `role === "client"` qui bloque actuellement les artisans/sociétés de publier une demande ou de chercher d'autres pros.
- `RequestModal` accessible depuis l'Accueil pour tous (artisan cherchant un électricien, société publiant un appel d'offres).
- Favoris, chat, devis : disponibles pour les 3 rôles.
- `useRequireAuth` (déjà créé) reste la garde douce pour les invités.

## Étape 2 — Modules activables sur le profil

**Objectif :** un utilisateur peut activer/désactiver des "casquettes" sans changer de compte.

Ajout au profil Firestore :
```ts
modules: {
  proArtisan: boolean;   // active Portfolio, Devis, Stats, Disponibilités
  proCompany: boolean;   // active Équipe, Recrutement, Projets, Rapports
}
```

- Nouveau composant `ModulesManager` dans `/profile/edit` : 2 toggles avec description claire ("Je propose aussi mes services en tant qu'artisan", "Je gère une équipe / une société").
- Activer `proArtisan` crée/synchronise l'entrée dans `workers/{uid}` (réutilise `syncPublicListing`).
- Activer `proCompany` crée/synchronise l'entrée dans `companies/{uid}` + active les sous-modules Équipe.
- Les deux peuvent coexister (artisan indépendant qui crée sa société).
- Le champ `role` historique devient un **rôle d'affichage** (label par défaut) ; la logique métier lit `modules.*`.

## Étape 3 — Navigation adaptative

**Objectif :** la BottomNav et l'Espace Pro reflètent les modules actifs, pas le rôle figé.

- `BottomNav` : 5 onglets dynamiques. Toujours : Accueil, Explorer, Demandes, Profil. Le 5ᵉ devient :
  - **Favoris** par défaut (consommateur),
  - **Espace Pro** si `modules.proArtisan` ou `modules.proCompany`.
- `/pro` devient un hub à onglets : *Tableau de bord · Portfolio · Devis · Disponibilités · Stats* (+ *Équipe · Projets · Recrutement* si `proCompany`).
- Accueil : la section "Quel est votre besoin ?" reste universelle (un artisan peut chercher un autre artisan). Ajout d'une section conditionnelle "Vos demandes reçues" si modules pro activés.

## Étape 4 — Fonctionnalités manquantes à ajouter

Priorisées par valeur :

1. **Demandes reçues / Boîte Pro** — vue dédiée des demandes correspondant aux catégories de l'utilisateur Pro (existe partiellement dans `requests.tsx`, à enrichir avec filtres et statuts).
2. **Devis structurés** — modèle Firestore `quotes/{id}` (montant, délai, conditions, statut accepté/refusé) + UI dans le chat de demande.
3. **Rendez-vous / Réservation** — collection `appointments/{id}` avec création depuis un devis accepté, modification, annulation, rappels.
4. **Appels d'offres Société** — flag `tender: true` sur `requests`, multi-réponses, comparaison côte à côte (`tenders.ts` existe déjà, à brancher dans l'UI).
5. **Équipe & multi-comptes** — `teams/{teamId}` + `team_members/{uid, role}`, invitations par email, permissions (admin/gestionnaire/membre).
6. **Suivi d'intervention** — statuts (planifié → en cours → terminé) sur les rendez-vous, photos avant/après.
7. **Historique commandes & demandes récurrentes** — déjà en germe dans `SentRequests`, à exposer côté client dans `/profile`.

## Étape 5 — Améliorations des fonctionnalités existantes

- **Recherche unifiée** : un seul champ qui cherche en parallèle dans workers, companies, services, par localisation et prix. Filtres avancés dans une `Sheet` (note min, distance, fourchette de prix).
- **Chat** : messages vocaux + indicateur "vu" (Firestore `read: true` par message).
- **Notifications** : déjà en place — ajouter regroupement par type et badge sur la BottomNav.
- **Paiement** : compléter le flux `checkout` avec génération de facture PDF (la lib `quote-pdf.ts` peut être réutilisée).
- **Profil public** : page partageable `/u/{username}` qui affiche les modules actifs (avis, portfolio si Pro).

---

## Livraison proposée (incréments)

| Lot | Contenu | Effort |
|---|---|---|
| **L1** | Étape 1 (socle commun) + Étape 2 (modules sur profil) | Moyen |
| **L2** | Étape 3 (BottomNav + hub Pro adaptatifs) | Moyen |
| **L3** | Étape 4.1–4.3 (Boîte Pro, Devis structurés, Rendez-vous) | Grand |
| **L4** | Étape 4.4–4.7 (Appels d'offres, Équipe, Suivi, Historique) | Grand |
| **L5** | Étape 5 (raffinements UX recherche/chat/paiement/profil public) | Moyen |

## Détails techniques (pour référence)

- Schéma profil étendu : ajouter `modules: { proArtisan, proCompany }` dans `AuthProfile` (`src/integrations/firebase/auth-context.tsx`), valeurs par défaut dérivées de l'ancien `role` pour rétrocompatibilité.
- Règles Firestore (`firestore.rules`) : lecture publique de `workers`/`companies` inchangée ; écriture conditionnée à `modules.proArtisan`/`modules.proCompany` du document `profiles/{uid}`.
- Nouveau hook `useModules()` qui renvoie `{ proArtisan, proCompany, isPro }` lu du profil, consommé par BottomNav, Espace Pro et les composants conditionnels.
- Le mode invité (`isGuestMode`) reste prioritaire sur tout : tant qu'il est actif, `useRequireAuth` intercepte les actions sensibles.

---

## Question avant démarrage

Par quel lot voulez-vous commencer ? Je recommande **L1 + L2 en un seul passage** : c'est la fondation qui débloque tout le reste, sans rien casser de l'existant. Dites *« go L1+L2 »* et j'attaque.
