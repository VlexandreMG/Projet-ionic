# B3 : Composant carte d'annonce (`ItemCard.vue`)

Branche : `feature/sprint-turfu`. Personne B.

## Objectif
Afficher **une** annonce sous forme de carte : photo, catégorie, titre, lieu et date. La page Liste (B4) l'utilisera une fois par annonce.

```
ItemListPage.vue
├── <ItemCard :item="annonce1" />
└── <ItemCard :item="annonce2" />   ← même composant, données différentes
```

---

## Fichiers créés

| Fichier | Rôle |
|---|---|
| `src/components/ItemCard.vue` | La carte d'une annonce |
| `src/utils/format.ts` | Fonctions d'affichage : `formatDate()` et `formatCategory()` |

Aucun fichier existant n'a été modifié.

---

## 🔗 Lien avec le TP Gargote (`tp-ionic-mrRojo`)

| Gargote | Objets perdus | Ce qui change |
|---|---|---|
| `utils/format.ts` → `formatDate(iso: string)` | `utils/format.ts` → `formatDate(date: Timestamp)` | La gargote recevait une **chaîne** de l'API (`"2026-10-25T09:30:00Z"`). Firestore renvoie un **`Timestamp`**, qu'on convertit avec `.toDate()` |
| `PlatDetailPage.vue` → `<ion-card>` + `ion-card-header` / `title` / `subtitle` / `content` | `ItemCard.vue` | Même structure de carte, mais **dans un composant séparé** qui reçoit l'annonce par une **prop** |
| `{{ plat.categorie?.nom }}` | `{{ formatCategory(item.category) }}` | La gargote avait un objet catégorie. Ici, c'est un code (`'cles'`) qu'on traduit en libellé (`'Clés'`) |

---

## Le code expliqué

### `utils/format.ts`
```ts
export function formatDate(date?: Timestamp | null): string {
  if (!date) return '';
  return date.toDate().toLocaleDateString('fr-FR');
}
```
| Code | Rôle |
|---|---|
| `date?: Timestamp \| null` | La date peut manquer (annonce mal remplie) : on l'accepte sans planter |
| `if (!date) return ''` | Pas de date, donc rien à afficher |
| `.toDate()` | `Timestamp` Firestore → date JavaScript |
| `.toLocaleDateString('fr-FR')` | Écrit la date à la française : `25/11/2026` |

```ts
const LIBELLES_CATEGORIE: Record<ItemCategory, string> = { electronique: 'Électronique', ... };
```
- `Record<ItemCategory, string>` : un objet avec **une clé par catégorie**. Si on ajoute une catégorie dans `types/item.ts` sans l'ajouter ici, TypeScript signale une erreur.

### `components/ItemCard.vue`
```ts
defineProps<{ item: Item }>();
```
**La prop :** le composant **attend** une annonce, nommée `item`. C'est la page qui la lui donne (`<ItemCard :item="..." />`).

| Template | Rôle |
|---|---|
| `<img v-if="item.imageUrl" :src="item.imageUrl">` | Affiche la photo **si elle existe** |
| `<div v-else class="sans-photo">` | Sinon, un cadre gris « Pas de photo ». Utile car `addItem()` enregistre `imageUrl: ''` tant que Cloudinary (B7) n'est pas branché |
| `:src` | Le `:` signifie « valeur = code » : la vraie URL, pas le texte `"item.imageUrl"` |

| Style | Rôle |
|---|---|
| `scoped` | Le style ne s'applique qu'à cette carte |
| `object-fit: cover` | L'image remplit les 180 px sans être déformée |
| `var(--ion-color-light)` | Couleur du thème Ionic : s'adapte au mode sombre |

---

## Vérification
- `npx vue-tsc --noEmit` : aucune erreur dans les nouveaux fichiers.
- La carte n'est **pas encore visible** : elle sera utilisée dans la liste à l'étape **B4**.
