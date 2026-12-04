# B4 : Liste des annonces avec cartes et bouton +

Branche : `feature/sprint-turfu`. Personne B.

## Objectif
La page `/items` affiche toutes les annonces sous forme de **cartes** (B3). Un clic sur une carte ouvre sa fiche (`/items/:id`), et le bouton **+** ouvre le formulaire (`/items/new`).

```
┌─────────────────────────────┐
│ Objets perdus   Déconnexion │  ← en-tête (bouton de A)
├─────────────────────────────┤
│ ┌─────────────────────────┐ │
│ │ [photo]                 │ │
│ │ CLÉS                    │ │  ← ItemCard (clic → /items/:id)
│ │ Trousseau de clés       │ │
│ │ Bibliothèque · 25/11    │ │
│ └─────────────────────────┘ │
│                         (+) │  ← bouton flottant → /items/new
└─────────────────────────────┘
```

---

## Fichiers modifiés

| Fichier | Changement |
|---|---|
| `src/views/ItemListPage.vue` | Réécrit : cartes, états chargement/erreur/vide, bouton +, bouton de déconnexion réparé |
| `src/services/item.service.ts` | `listenItems()` accepte un 2ᵉ paramètre **optionnel** `onError` |

---

## 🔗 Lien avec le TP Gargote (`tp-ionic-mrRojo`)

| Gargote (`MenuPage.vue`) | Objets perdus (`ItemListPage.vue`) | Ce qui change |
|---|---|---|
| `chargement`, `erreur` + `v-if` / `v-else-if` / `v-else` | Mêmes variables, même enchaînement | Ici, la fin du chargement arrive dans le **callback** de `listenItems()`, pas après un `await` |
| `<ion-spinner />` pendant le chargement | Identique | — |
| `<ion-text color="danger">` pour l'erreur | Identique | Pas de bouton « Réessayer » : `onSnapshot` se reconnecte tout seul |
| `:router-link="\`/tabs/menu/${plat.id}\`"` sur `ion-item` | `:router-link="\`/items/${item.id}\`"` sur `ItemCard` | Le lien est posé sur notre **composant** : Vue le transmet à son `<ion-card>` |
| `ion-refresher` (tirer pour rafraîchir) | ❌ Pas repris | Inutile : la liste est **en temps réel** |
| `try / catch` autour de `api.getPlats()` | Callback `onError` de `listenItems()` | Avec `onSnapshot`, une erreur n'est pas « lancée » : elle arrive dans un 2ᵉ callback |

---

## Le code expliqué

### `item.service.ts` : la gestion d'erreur
```ts
export function listenItems(
  callback: (items: Item[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  ...
  return onSnapshot(q, (snapshot) => { ... }, (error) => onError?.(error));
}
```
| Code | Rôle |
|---|---|
| `onError?:` | Le `?` rend le paramètre **optionnel** : les anciens appels `listenItems(cb)` marchent toujours |
| 3ᵉ argument de `onSnapshot` | Firestore l'appelle en cas d'échec (pas d'Internet, règles qui refusent, etc.) |
| `onError?.(error)` | On appelle `onError` **seulement s'il existe** (même principe que `stop?.()`) |

### `ItemListPage.vue` : le script
```ts
const chargement = ref(true);
const erreur = ref<string | null>(null);
```
- On démarre **en chargement** (`true`). Dès que la première liste arrive (ou une erreur), on passe à `false`.

```ts
stop = listenItems(
  (liste) => { items.value = liste; chargement.value = false; },
  (e) => { erreur.value = 'Impossible de charger les annonces.'; chargement.value = false; },
);
```
- 1ᵉʳ callback : la liste arrive, on l'affiche.
- 2ᵉ callback : une erreur arrive, on affiche un message.

**Supprimé :** la fonction `connexionTest()` (connexion de test avec le compte du `.env`). Elle ne sert plus : le vrai login de A existe, et le **guard** du routeur bloque `/items` si on n'est pas connecté.

### Le template : 4 états
| Condition | Ce qu'on voit |
|---|---|
| `v-if="chargement"` | Une roue qui tourne |
| `v-else-if="erreur"` | Le message d'erreur en rouge |
| `v-else-if="items.length === 0"` | « Aucune annonce pour le moment. » |
| `<template v-else>` | Les cartes |

`<template>` est une balise **invisible** : elle sert juste à porter le `v-else` autour du `v-for`.

### Les cartes
```vue
<item-card v-for="item in items" :key="item.id" :item="item"
           button :router-link="`/items/${item.id}`" />
```
| Attribut | Rôle |
|---|---|
| `:item="item"` | Donne l'annonce à la **prop** de `ItemCard` (B3) |
| `button` | Effet visuel au toucher (la carte « réagit ») |
| `:router-link` | Au clic, va vers `/items/<id>`. Les backticks `` ` `` + `${}` construisent l'URL avec l'id |

`ItemCard` ne déclare pas `button` ni `router-link` comme props : Vue les **transmet automatiquement** à son élément racine, le `<ion-card>`.

### Le bouton + flottant
```vue
<ion-fab slot="fixed" vertical="bottom" horizontal="end">
  <ion-fab-button router-link="/items/new"><ion-icon :icon="add" /></ion-fab-button>
</ion-fab>
```
| Code | Rôle |
|---|---|
| `ion-fab` + `slot="fixed"` | Bouton qui **reste en place** quand on fait défiler la liste |
| `vertical="bottom" horizontal="end"` | En bas à droite |
| `router-link="/items/new"` | Ouvre le formulaire de A |
| `import { add } from 'ionicons/icons'` | L'icône « + » |

---

## 🔧 Code de la personne A (tâche A6) : réparation minimale

Le bouton de déconnexion de A était présent mais **cassé** :
1. `logout()` était appelé sans être importé (erreur TypeScript).
2. Le bouton était dans un `<ion-content>` **en dehors** de `<ion-page>`, ce qui casse l'affichage.

**Ce qui a été fait :**
- Ajout de `import { logout } from '@/services/auth';`
- Bouton déplacé **dans la barre du haut** (`<ion-buttons slot="end">`)
- **Logique inchangée** : `await logout(); alert('Déconnexion réussie');`

**👉 À signaler à A :**
- Après la déconnexion, on reste sur la liste. Il faudrait sans doute rediriger vers `/` (login).
- Dans `LoginPage.vue`, la connexion redirige vers `/items/new` (formulaire) au lieu de `/items` (liste).

---

## Vérification
- `npx vue-tsc --noEmit` : ✅ aucune erreur (l'erreur `logout` a disparu)
- `vite build` : ✅
- **À tester dans `ionic serve`** :
  - [ ] Se connecter → la liste affiche des cartes
  - [ ] Une roue tourne brièvement au chargement
  - [ ] Modifier un titre dans la console Firestore → la carte change toute seule
  - [ ] Cliquer sur une carte → l'URL devient `/items/<id>` (la fiche sera faite en B5)
  - [ ] Cliquer sur **+** → ouvre `/items/new`

---

## Mise à jour : déclarer un objet avec la caméra (B4 + B6)

**Idée :** quand on déclare un objet perdu, on veut pouvoir **prendre sa photo tout de suite**. Le bouton **+** ouvre maintenant un petit menu de 3 choix :

```
        (📷)  Prendre une photo  → caméra   → formulaire (avec la photo)
        (🖼️)  Galerie            → galerie  → formulaire (avec la photo)
        (✏️)  Sans photo         →            formulaire (sans photo)
        (+)   ← on appuie ici pour ouvrir le menu
```

### Le code
```vue
<ion-fab slot="fixed" vertical="bottom" horizontal="end">
  <ion-fab-button><ion-icon :icon="add" /></ion-fab-button>
  <ion-fab-list side="top">
    <ion-fab-button color="light" @click="declarerAvecPhoto"><ion-icon :icon="cameraOutline" /></ion-fab-button>
    <ion-fab-button color="light" @click="declarerAvecGalerie"><ion-icon :icon="imagesOutline" /></ion-fab-button>
    <ion-fab-button color="light" @click="declarerSansPhoto"><ion-icon :icon="createOutline" /></ion-fab-button>
  </ion-fab-list>
</ion-fab>
```
| Élément | Rôle |
|---|---|
| `ion-fab-list side="top"` | Les petits boutons qui **sortent vers le haut** quand on appuie sur + |
| `cameraOutline`, `imagesOutline`, `createOutline` | Icônes appareil photo, galerie, crayon |

```ts
async function declarerAvecPhoto() {
  await prendrePhoto();
  if (photo.value) router.push('/items/new');
}
function declarerSansPhoto() {
  effacer();
  router.push('/items/new');
}
```
| Code | Rôle |
|---|---|
| `await prendrePhoto()` | Ouvre la caméra et attend |
| `if (photo.value)` | On ne va au formulaire **que si une photo a été prise** (si l'utilisateur annule, on reste sur la liste) |
| `router.push('/items/new')` | Ouvre le formulaire |
| `effacer()` | « Sans photo » : on vide une éventuelle ancienne photo |

Si la caméra ne s'ouvre pas, le message d'erreur de `useCamera` (`erreurCamera`) s'affiche en haut de la liste.

Voir `B6-useCamera.md` pour la photo **partagée** entre la liste et le formulaire.
