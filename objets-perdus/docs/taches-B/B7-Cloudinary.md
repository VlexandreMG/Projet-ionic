# B7 : Envoi des photos vers Cloudinary (+ branchement dans le formulaire)

Branche : `feature/sprint-turfu`. Personne B (B7) + étape de la personne A faite avec son accord.

## Objectif
La photo prise avec `useCamera` (B6) n'existe **que sur le téléphone** (`blob:…`). Pour que **tout le monde** la voie dans la liste, il faut l'**envoyer en ligne** et enregistrer son **URL publique** dans Firestore.

```
📷 useCamera (B6)        ☁️ Cloudinary (B7)                 📦 Firestore
photo = "blob:…"  ──uploadImage()──►  stocke l'image  ──URL──►  imageUrl: "https://res.cloudinary.com/…"
                                                                       │
                                               🃏 ItemCard / fiche ◄───┘ affichent la photo
```

**Pourquoi Cloudinary ?** Firebase Storage demande le forfait payant (Blaze). Cloudinary est gratuit (25 Go) et validé par le prof.

---

## Fichiers

| Fichier | Qui | Changement |
|---|---|---|
| `src/services/upload.service.ts` | B | **Créé** : `uploadImage(webPath)` |
| `.env` | B | Ajout de `VITE_CLOUDINARY_CLOUD_NAME` et `VITE_CLOUDINARY_UPLOAD_PRESET` (**vides, à remplir**) |
| `src/types/item.ts` | A | `ItemInput` : ajout de `imageUrl?: string` (optionnel) |
| `src/services/item.ts` | A | `addItem()` : `imageUrl: input.imageUrl ?? ''` au lieu de `''` |
| `src/views/ItemFormPage.vue` | A | Bloc photo + envoi à Cloudinary avant `addItem()` |

---

## 1. Configurer Cloudinary (console, une seule fois)

1. Aller sur **https://cloudinary.com** → *Sign up for free* (compte gratuit).
2. Sur le **Dashboard**, noter le **Cloud name** (ex. `dxyz123ab`).
3. Roue ⚙️ **Settings** → **Upload** → section **Upload presets** → **Add upload preset**.
4. **Signing mode : `Unsigned`** ⚠️ obligatoire (voir pourquoi plus bas).
5. Nom du preset : par exemple `objets_perdus`. **Save**.
6. Remplir le `.env` (sans guillemets, sans virgule) :
   ```
   VITE_CLOUDINARY_CLOUD_NAME=dxyz123ab
   VITE_CLOUDINARY_UPLOAD_PRESET=objets_perdus
   ```
7. **Relancer `ionic serve`** (le `.env` n'est lu qu'au démarrage).
8. Envoyer ces 2 lignes **en privé** à la binôme (le `.env` ne passe pas par Git).

**Pourquoi « Unsigned » ?** Un envoi « signé » demande la **clé secrète** (API Secret) de Cloudinary. Or tout ce qui est dans l'app peut être lu par n'importe qui (on l'a vu avec le mot de passe de test). Avec un preset **unsigned**, l'app n'a besoin d'**aucun secret** : seulement le nom du compte et du preset. ⚠️ Ne jamais mettre l'*API Secret* dans le `.env` de l'app.

---

## 🔗 Lien avec le TP Gargote (`tp-ionic-mrRojo`)

| Gargote | Objets perdus | Ce qui change |
|---|---|---|
| `services/api.ts` → `fetch(BASE_URL + chemin, { method: 'POST', body: JSON.stringify(...) })` | `upload.service.ts` → `fetch(url Cloudinary, { method: 'POST', body: formData })` | On envoie un **fichier**, pas du JSON : on utilise `FormData` et **pas** d'en-tête `Content-Type` (le navigateur le met tout seul) |
| `const BASE_URL = import.meta.env.VITE_API_URL` | `import.meta.env.VITE_CLOUDINARY_*` | Même principe : la config vient du `.env` |
| `if (!reponse.ok) throw new ErreurApi(donnees?.message ...)` | `if (!reponse.ok) throw new Error(donnees?.error?.message ...)` | Même vérification ; Cloudinary range son message dans `error.message` |
| `PanierPage` / commande : `loading` + bouton désactivé pendant l'envoi | Formulaire : bouton « Envoi en cours… » | — |

---

## 2. Le code expliqué : `uploadImage()`

```ts
const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
```
Lus dans le `.env`, comme la config Firebase.

```ts
if (!CLOUD_NAME || !UPLOAD_PRESET) throw new Error('Cloudinary non configuré ...');
```
Message clair si on a oublié de remplir le `.env`.

```ts
const fichier = await (await fetch(webPath)).blob();
```
| Code | Rôle |
|---|---|
| `fetch(webPath)` | `fetch` sait aussi lire une adresse **locale** (`blob:…` dans le navigateur, `http://localhost/_capacitor_file_/…` sur Android) |
| `.blob()` | Récupère le **contenu brut** de l'image (un « blob » = un fichier en mémoire) |

```ts
const formData = new FormData();
formData.append('file', fichier);
formData.append('upload_preset', UPLOAD_PRESET);
formData.append('folder', 'objets-perdus');
```
`FormData` = un **colis**, comme un formulaire HTML avec un champ fichier. Les noms `file`, `upload_preset`, `folder` sont imposés par Cloudinary. `folder` range les images dans un dossier `objets-perdus` sur Cloudinary.

```ts
const reponse = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, { method: 'POST', body: formData });
const donnees = await reponse.json();
if (!reponse.ok) throw new Error(donnees?.error?.message ?? ...);
return donnees.secure_url;
```
| Code | Rôle |
|---|---|
| `method: 'POST'` | On **envoie** quelque chose |
| `donnees.secure_url` | Cloudinary répond avec plusieurs infos ; on garde l'**URL https** de l'image |

---

## 3. Étape de la personne A : brancher la photo dans le formulaire

### `types/item.ts`
```ts
export interface ItemInput {
  ...
  imageUrl?: string;   // URL Cloudinary (B7), optionnelle
}
```
Le `?` : une annonce **sans photo** reste possible.

### `services/item.ts` (`addItem`)
```ts
imageUrl: input.imageUrl ?? '',
```
`??` : si `imageUrl` n'est pas fourni, on enregistre `''` (comme avant). La carte affichera alors « Pas de photo ».

### `views/ItemFormPage.vue`
**Le script :**
```ts
const { photo, erreur: erreurCamera, prendrePhoto, choisirPhoto, effacer } = useCamera();
```
- La photo est **partagée** (voir B6) : si elle a été prise via le bouton + de la liste, elle est **déjà là**.
- `erreur: erreurCamera` : on **renomme** `erreur` pour ne pas la confondre avec d'autres variables.

**Dans `ajouterObjet()`, avant `addItem()` :**
```ts
let imageUrl = '';
if (photo.value) {
  imageUrl = await uploadImage(photo.value);
}
await addItem({ ..., imageUrl });
```
| Étape | Rôle |
|---|---|
| `let imageUrl = ''` | Par défaut : pas de photo |
| `if (photo.value)` | Seulement s'il y a une photo |
| `await uploadImage(...)` | Envoi à Cloudinary → récupère l'URL |
| `addItem({ ..., imageUrl })` | Raccourci pour `imageUrl: imageUrl` |

Si l'envoi échoue, l'erreur part dans le `catch` déjà écrit par A → « Erreur lors de l'ajout de l'objet ». L'annonce n'est **pas** créée sans sa photo.

**Après le succès :**
```ts
effacer();   // vider la photo partagée pour la prochaine déclaration
```

**Le template :** un aperçu `<img v-if="photo">` + les boutons *Prendre une photo*, *Galerie*, *Retirer*, et le bouton d'envoi qui affiche « Envoi en cours… » pendant `loading`.

**Rien d'autre n'a été modifié** dans le formulaire (validation, notification, déconnexion : inchangés).

---

## Vérification
- `npx vue-tsc --noEmit` : ✅
- `vite build` : ✅
- **À tester après avoir rempli le `.env` et relancé `ionic serve`** :
  - [ ] Liste → **+** → 📷 → choisir une image → le formulaire affiche l'aperçu
  - [ ] Remplir et envoyer → « Envoi en cours… » puis notification
  - [ ] La nouvelle carte de la liste affiche **la photo**
  - [ ] La fiche affiche la photo en grand
  - [ ] Sur cloudinary.com → *Media Library* → dossier `objets-perdus` : l'image est là
  - [ ] Déclarer sans photo → la carte affiche « Pas de photo »
