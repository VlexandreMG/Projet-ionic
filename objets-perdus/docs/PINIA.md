# Ajout de Pinia

Phase 1 (base commune), sur la branche **`M83`**.

---

## 1. Le concept : c'est quoi un store ?

**Pinia** est la librairie officielle de Vue pour gérer un **store** : un endroit où ranger des **données partagées par toute l'application**.

**Sans store**, chaque page doit relire elle-même les données dans Firestore :
```
☁️ Firestore ──► 📄 Page Liste      (lecture 1)
☁️ Firestore ──► 📄 Page Fiche      (lecture 2, les mêmes données relues)
```

**Avec un store**, on lit une seule fois, on range le résultat, et toutes les pages le consultent :
```
☁️ Firestore ──listenItems()──► 🗃️ Store Pinia (items) ──► 📄 Page Liste
                                                       └──► 📄 Page Fiche
```

**Image :** le store est un **tableau d'affichage** dans le couloir. Une personne y affiche les annonces, et tout le monde vient les lire au même endroit, sans redemander à l'entrepôt.

### Les stores du projet

| Store | Rôle | Qui |
|---|---|---|
| `stores/auth.store.ts` | L'utilisateur connecté (`user`) | Personne A |
| `stores/item.store.ts` | La liste des annonces, remplie par `listenItems()` | Personne B (tâche B2) |

### Les 3 parties d'un store

| Partie | Rôle | Exemple pour `item.store` |
|---|---|---|
| **state** | Les données | `items: Item[]` |
| **getters** | Des valeurs calculées à partir des données | `getById(id)` pour retrouver une annonce |
| **actions** | Des fonctions qui modifient les données | `startListening()`, qui appelle `listenItems()` |

---

## 2. Installation

### Étape 1 : Installer la librairie ✅
```bash
cd ~/S5/MrRojo/Projet-ionic/objets-perdus
npm install pinia
```
npm télécharge Pinia dans `node_modules/` et ajoute `"pinia"` dans les `dependencies` de `package.json`.

### Étape 2 : Brancher Pinia dans `src/main.ts`

**a) L'import**, en haut, sous `import { createApp } from 'vue';` :
```ts
import { createPinia } from 'pinia';
```

**b) Le branchement**, vers la fin. Remplacer :
```ts
const app = createApp(App).use(IonicVue).use(router);
```
par :
```ts
const app = createApp(App).use(IonicVue).use(createPinia()).use(router);
```

| Code | Rôle |
|---|---|
| `createPinia()` | Crée le « placard » qui contiendra tous les stores |
| `.use(...)` | Branche un module sur l'application (comme Ionic et le routeur) |
| Placé **avant** `router` | Le guard du routeur (personne A) pourra utiliser le store d'authentification |

⚠️ L'import seul ne suffit pas : **sans `.use(createPinia())`**, l'application plante dès qu'une page utilise un store, avec l'erreur `getActivePinia() was called but there was no active Pinia`.

### Étape 3 : Vérifier
- Relancer `ionic serve` : l'application s'affiche comme avant.
- Console du navigateur (F12) : aucune erreur rouge.

### Étape 4 : Committer sur `M83`
```bash
git add objets-perdus/package.json objets-perdus/package-lock.json objets-perdus/src/main.ts
git commit -m "Ajout de Pinia"
git push
```

**Pour le binôme :** après `git pull`, lancer **`npm install`**, puisque `package.json` a changé.

---

## 3. Aperçu : à quoi ressemblera un store (tâche B2, plus tard)

On ne l'écrit **pas maintenant**. Ce sera sur la branche personnelle de B, après `listenItems()`.

```ts
// src/stores/item.store.ts
import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Item } from '@/types/item';

export const useItemStore = defineStore('items', () => {
  const items = ref<Item[]>([]);          // state : la liste des annonces

  function getById(id: string) {          // getter : retrouver une annonce
    return items.value.find((item) => item.id === id);
  }

  return { items, getById };
});
```

Et dans une page :
```ts
const itemStore = useItemStore();
itemStore.items;            // la liste, partagée avec toutes les autres pages
```
