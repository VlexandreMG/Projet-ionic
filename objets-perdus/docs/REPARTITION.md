# Répartition du travail en binôme

## Le scénario de l'application

Nalou se connecte avec son compte. Il voit la liste des annonces **de tous les utilisateurs**. Il touche une annonce pour voir sa fiche, ou appuie sur le bouton **+** pour publier l'annonce de l'objet qu'il a perdu. Une fois l'annonce publiée, une notification « Annonce publiée ✅ » s'affiche et l'annonce apparaît dans la liste.

```
Login / Register  →  Liste (/items)  ─┬─  Fiche (/items/:id)
                                      └─  + → Formulaire (/items/new) → 🔔 → Liste
```

## Principe

- On découpe par **fonctionnalité complète** : chacun fait **son interface, sa logique et son accès Firebase**. Comme ça, les deux apprennent tout (Vue, Ionic, Firebase, Capacitor) et chacun peut expliquer son code à la soutenance.
- La **base commune** est faite **à deux**, pour partir sur les mêmes fondations.
- Chacun travaille sur **sa branche Git**, pour ne pas écraser le travail de l'autre.

---

## Phase 1 : Ensemble (fondations)

| Tâche | Fichiers |
|---|---|
| Projet vierge, compréhension des fichiers | ✅ déjà fait |
| Installer Pinia et le brancher | `main.ts` |
| Écrire les modèles | `src/types/user.ts`, `src/types/item.ts` |
| Créer le projet sur la console Firebase, activer Auth et Firestore, coller les règles | console |
| Connexion à Firebase | `.env`, `src/firebase/config.ts` |
| Supprimer les onglets du modèle (`TabsPage`, `Tab1/2/3Page`, `ExploreContainer`) | `views/`, `components/` |
| Préparer les **routes vides** : `/login`, `/register`, `/items`, `/items/new`, `/items/:id` | `router/index.ts` |
| Se mettre d'accord sur la signature de `useCamera()` et `uploadImage()` (A les utilise, B les écrit) | — |

👉 À la fin de cette phase, chacun a les mêmes fichiers de base. Ensuite, on se sépare.

---

## Phase 2 : En parallèle

### 👤 Personne A : « Entrer et publier »

| # | Tâche | Fichiers | Charge |
|---|---|---|---|
| A1 | Service d'authentification | `services/auth.service.ts` | ⭐⭐ |
| A2 | Store de l'utilisateur connecté | `stores/auth.store.ts` | ⭐⭐ |
| A3 | Page de connexion | `views/LoginPage.vue` | ⭐⭐ |
| A4 | Page d'inscription et création de `users/{uid}` | `views/RegisterPage.vue` | ⭐⭐ |
| A5 | Guard du routeur (redirection si non connecté) | `router/index.ts` | ⭐ |
| A6 | Bouton de déconnexion dans la barre du haut de la liste | `views/ItemListPage.vue` (en-tête) | ⭐ |
| A7 | Formulaire de publication avec validation (utilise la caméra de B) | `views/ItemFormPage.vue` | ⭐⭐⭐ |
| A8 | `addItem()` | `services/item.service.ts` (partie écriture) | ⭐ |
| A9 | Notification locale « Annonce publiée ✅ » | `services/notification.service.ts` | ⭐ |
| | | **Total** | **15 ⭐** |

### 👤 Personne B : « Voir, photo et Android »

| # | Tâche | Fichiers | Charge |
|---|---|---|---|
| B1 | Lecture temps réel `listenItems()` et `getItem()` | `services/item.service.ts` (partie lecture) | ⭐⭐ |
| B2 | Store des annonces | `stores/item.store.ts` | ⭐⭐ |
| B3 | Composant carte d'annonce | `components/ItemCard.vue` | ⭐⭐ |
| B4 | Liste de toutes les annonces, avec le bouton **+** flottant | `views/ItemListPage.vue` | ⭐⭐ |
| B5 | Fiche détaillée (photo, infos, contact) | `views/ItemDetailPage.vue` | ⭐⭐ |
| B6 | Caméra et galerie | `composables/useCamera.ts` | ⭐⭐ |
| B7 | Upload Cloudinary | `services/upload.service.ts` | ⭐⭐ |
| B8 | Android Studio et JDK 21, `npx cap add android`, permissions caméra et notifications | — | ⭐⭐ |
| | | **Total** | **16 ⭐** |

---

## Phase 3 : Ensemble (finition)

| Tâche |
|---|
| Fusionner les branches et corriger les conflits |
| Couleurs, icône et nom (`theme/variables.css`, `index.html`) |
| Tests sur un vrai téléphone (checklist de `TODO.md`, étape 8) |
| Générer l'APK et le tester sur un téléphone « propre » |
| Préparer la soutenance : chacun présente **sa partie** |
| *(Bonus, s'il reste du temps)* Mes annonces, statut « Résolu », filtres, push FCM |

---

## Dépendances : qui attend qui ?

```
Phase 1 (ensemble)
      │
      ├──► A : Auth (A1→A6) ──────────────► A : Formulaire (A7→A9)
      │                                         ▲
      └──► B : Liste/Fiche (B1→B5)               │ utilise useCamera() et uploadImage()
           (avec des annonces créées             │
            à la main dans la console)           │
           B : Caméra + Cloudinary (B6→B7) ──────┘
           B : Android (B8)
                                             ▼
                                   Phase 3 (ensemble)
```

- **B n'attend pas A :** il ajoute 3 ou 4 annonces à la main dans la console Firestore pour construire la liste et la fiche.
- **A n'attend pas B :** il commence le formulaire sans photo (ou avec une URL d'image en dur), et branche la caméra quand B l'a terminée.
- **Seuls points de contact :**
  - `item.service.ts` : A écrit `addItem()`, B écrit les fonctions de **lecture**. Gardez deux blocs séparés dans le fichier.
  - `ItemListPage.vue` : B fait la page, A ajoute seulement le bouton de déconnexion dans l'en-tête.
  - `router/index.ts` : A ajoute le guard. Prévenez-vous avant de le modifier.
  - Le bouton **+** de B ouvre le formulaire de A (`/items/new`).
  - Le formulaire de A appelle `useCamera()` et `uploadImage()` de B.

---

## Organisation Git

```bash
# Une fois la phase 1 terminée et committée sur main :
git checkout -b feature/auth-formulaire    # Personne A
git checkout -b feature/liste-photo        # Personne B

# Régulièrement : récupérer le travail de l'autre
git checkout main && git pull
git checkout ma-branche && git merge main

# Quand une fonctionnalité marche : la fusionner dans main
git checkout main && git merge ma-branche && git push
```

**Règles :**
- Faire des petits commits avec un message clair (`ajout page login`, `liste temps réel`).
- Ne jamais committer `.env` (les clés Firebase et Cloudinary) : on se les envoie en privé.
- Fusionner souvent, au moins une fois tous les 2 ou 3 jours, pour éviter les gros conflits.

---

## Pourquoi c'est équitable

| Critère | A | B |
|---|---|---|
| Charge estimée | 15 ⭐ | 16 ⭐ |
| Pages Vue | 3 (Login, Register, Formulaire) | 2 (Liste, Fiche), plus 1 composant |
| Firebase | Auth et écriture Firestore | Lecture Firestore en temps réel |
| Natif (Capacitor) | Notification locale | Caméra et projet Android |
| Service externe | — | Cloudinary |
| Points de la consigne | 1 (login), 3 (formulaire), 4 (notification) | 2 (liste et fiche), 3 (image) |

Chacun touche **toutes les couches** : interface, logique, Firebase et fonctions natives.
