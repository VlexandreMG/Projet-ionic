# B5 : Fiche détaillée d'une annonce (+ fin de B1 : `getItem`)

Branche : `feature/sprint-turfu`. Personne B.

## Objectif
Quand on touche une carte dans la liste (B4), on arrive sur `/items/<id>`. Cette page lit **cette annonce-là** dans Firestore et affiche tout : photo, catégorie, titre, description, lieu, date, auteur et un bouton pour le contacter.

```
Liste ──clic sur une carte──► /items/abc123 ──► getItem('abc123') ──► la fiche
```

---

## Fichiers modifiés

| Fichier | Changement |
|---|---|
| `src/services/item.service.ts` | Nouvelle fonction **`getItem(id)`** (fin de B1) |
| `src/views/ItemDetailPage.vue` | Remplace la page vide « Page à construire » par la vraie fiche |

---

## 🔗 Lien avec le TP Gargote (`tp-ionic-mrRojo`)

| Gargote | Objets perdus | Ce qui change |
|---|---|---|
| `api.ts` → `getOnePlat(id)` avec `fetch('/plats/' + id)` | `item.service.ts` → `getItem(id)` avec `getDoc(doc(db, 'items', id))` | Firestore au lieu de l'API. Même idée : **lire un seul élément** |
| `PlatDetailPage.vue` → `useRoute()` puis `route.params.id` | Identique | Chez nous l'id est un **texte** (`'abc123'`), pas un nombre : pas de `Number(id)` |
| `ion-back-button default-href="/tabs/menu"` | `default-href="/items"` | — |
| Erreur 404 → « Ce plat n'existe pas » | `getItem` renvoie `null` → « Cette annonce n'existe pas. » | Firestore ne renvoie pas d'erreur 404 : le document **n'existe simplement pas** (`!snap.exists()`) |
| `try / catch` + `ErreurApi` | `try / catch / finally` | Ajout d'un `finally` pour arrêter le chargement dans tous les cas |
| Bouton « Ajouter au panier » | Bouton « Contacter » (`mailto:`) | Ouvre l'application e-mail du téléphone |

---

## Le code expliqué

### `getItem(id)` : lire une seule annonce
```ts
export async function getItem(id: string): Promise<Item | null> {
  const snap = await getDoc(doc(db, 'items', id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Item;
}
```
| Code | Rôle |
|---|---|
| `doc(db, 'items', id)` | L'**adresse** d'un document précis : collection `items`, document `id` |
| `getDoc(...)` | Lit ce document **une seule fois** (une « photo » unique) |
| `await` | On attend la réponse d'Internet |
| `snap.exists()` | Le document existe-t-il ? Sinon on renvoie `null` |
| `{ id: snap.id, ...snap.data() }` | Même recette que dans `listenItems()` : on recolle l'id avec les champs |
| `Promise<Item \| null>` | La fonction renvoie **plus tard** soit une annonce, soit rien |

**`getItem` vs `listenItems` :**
| | `listenItems()` | `getItem()` |
|---|---|---|
| Lit | Toutes les annonces | Une seule |
| Firestore | `onSnapshot` (écoute en continu) | `getDoc` (une seule fois) |
| Résultat | Via un callback, à chaque changement | Via `await`, une fois |
| Désabonnement | Oui (`stop?.()`) | Non, rien à arrêter |

Pour une fiche, une lecture unique suffit : on ne reste pas longtemps dessus.

### `ItemDetailPage.vue` : le script
```ts
const route = useRoute();
const id = route.params.id as string;
```
- `useRoute()` donne l'URL actuelle. Dans le routeur, la route est `/items/:id` : le `:id` est récupéré dans `route.params.id`.
- `as string` : TypeScript croit que ça peut être un tableau ; on lui dit que c'est un texte.

```ts
async function charger() {
  chargement.value = true;
  erreur.value = null;
  try {
    item.value = await getItem(id);
    if (!item.value) erreur.value = "Cette annonce n'existe pas.";
  } catch (e) {
    erreur.value = "Impossible de charger l'annonce.";
  } finally {
    chargement.value = false;
  }
}
onMounted(charger);
```
| Bloc | Quand il s'exécute |
|---|---|
| `try` | Toujours en premier : on lit l'annonce |
| `catch` | Si ça plante (pas d'Internet, règles qui refusent…) |
| `finally` | **Dans tous les cas**, à la fin : on arrête la roue |

### Le template : 3 états
| Condition | Ce qu'on voit |
|---|---|
| `v-if="chargement"` | La roue |
| `v-else-if="erreur"` | Le message rouge + bouton « Retour à la liste » |
| `v-else-if="item"` | La fiche complète |

| Élément | Rôle |
|---|---|
| `<ion-back-button default-href="/items">` | Flèche retour. `default-href` sert si on arrive **directement** sur la fiche (lien partagé, rechargement) |
| `{{ item?.title ?? 'Annonce' }}` | Titre de la barre : le titre de l'annonce, ou « Annonce » tant qu'elle n'est pas chargée |
| `<ion-list inset>` | Les infos (lieu, date, auteur) dans un bloc arrondi |
| `item.ownerName \|\| 'Anonyme'` | Si le nom est vide, affiche « Anonyme » |
| `:href="\`mailto:${item.ownerContact}\`"` | Ouvre l'appli e-mail avec l'adresse de l'auteur |

---

## Vérification
- `npx vue-tsc --noEmit` : ✅
- `vite build` : ✅
- **À tester dans `ionic serve`** :
  - [ ] Cliquer sur une carte → la fiche s'affiche avec toutes les infos
  - [ ] La flèche « Retour » revient à la liste
  - [ ] Recharger la page (F5) sur une fiche → elle se recharge correctement
  - [ ] Changer l'id dans l'URL (`/items/nimportequoi`) → « Cette annonce n'existe pas. »
  - [ ] Le bouton « Contacter » ouvre l'application e-mail
