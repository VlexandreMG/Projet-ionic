# B6 : Caméra et galerie (`useCamera`)

Branche : `feature/sprint-turfu`. Personne B.

## Objectif
Donner au formulaire de la personne A un moyen simple de **prendre une photo** ou d'**en choisir une dans la galerie**, puis de l'afficher avant l'envoi.

```
Formulaire (A) ──prendrePhoto() / choisirPhoto()──► useCamera (B) ──► photo (adresse de l'image)
                                                                         │
                                                         affichage <img> + uploadImage() (B7)
```

---

## Fichiers

| Fichier | Changement |
|---|---|
| `src/composables/useCamera.ts` | **Créé** : le composable caméra |
| `package.json`, `package-lock.json` | Ajout de `@capacitor/camera@8.2.7` |
| `android/…` (`capacitor.build.gradle`, `capacitor.settings.gradle`) | Modifiés automatiquement par `npx cap sync` pour déclarer le plugin |

---

## 🔗 Lien avec le TP Gargote (`tp-ionic-mrRojo`)

| Gargote | Objets perdus | Ce qui change |
|---|---|---|
| `composables/usePanier.ts` : une fonction `usePanier()` qui renvoie des `ref` et des fonctions | `composables/useCamera.ts` : même forme, `useCamera()` renvoie `photo`, `erreur` et des fonctions | — |
| `usePanier.ts` : `lignes` est déclaré **en dehors** de la fonction, donc **partagé** entre toutes les pages (le menu ajoute, le panier lit) | `useCamera.ts` : `photo` est aussi **en dehors** de la fonction | Même astuce : la **liste** prend la photo, le **formulaire** la retrouve |
| — | Appel au plugin natif `Camera` | **Nouveau** : la gargote n'utilisait aucune fonction du téléphone |

---

## Le concept : un plugin Capacitor
Le code Vue tourne dans une page web. Une page web ne peut pas ouvrir directement l'appareil photo d'Android. Le **plugin** `@capacitor/camera` sert de **pont** :

```
Code Vue ──Camera.takePhoto()──► Capacitor ──► appareil photo Android
                ▲                                       │
                └──────────── la photo prise ───────────┘
```

Dans le **navigateur** (`ionic serve`), le même code ouvre simplement le **sélecteur de fichiers** : on peut donc tester sans téléphone.

---

## Le code expliqué

### Les réglages communs
```ts
const OPTIONS = { quality: 70, targetWidth: 1280, targetHeight: 1280, correctOrientation: true };
```
| Réglage | Rôle |
|---|---|
| `quality: 70` | Compression JPEG : image plus légère, qualité suffisante |
| `targetWidth/Height: 1280` | L'image est réduite à 1280 px max : envoi vers Cloudinary plus rapide (utile avec une connexion limitée) |
| `correctOrientation` | Remet la photo à l'endroit si le téléphone était tourné |

### L'état (partagé)
```ts
// En dehors de la fonction useCamera()
const photo = ref<string | null>(null);
const erreur = ref<string | null>(null);

export function useCamera() { ... }
```
**Pourquoi en dehors ?** Une variable déclarée **dans** `useCamera()` est recréée à chaque appel : la liste et le formulaire auraient chacun **leur** photo. Déclarée **en dehors**, elle n'existe **qu'une fois** : tout le monde lit et écrit la même.

```
ItemListPage ──useCamera().prendrePhoto()──► photo = "blob:…"
                                                 │  (même variable)
ItemFormPage ──useCamera().photo ────────────────┘  → retrouve la photo
```
- `photo` : l'**adresse locale** de l'image (`webPath`). On peut la mettre directement dans `<img :src="photo">`.
- `erreur` : un message si la caméra ne s'ouvre pas.

### `prendrePhoto()`
```ts
const resultat = await Camera.takePhoto({ ...OPTIONS, webUseInput: true });
photo.value = resultat.webPath ?? null;
```
| Code | Rôle |
|---|---|
| `Camera.takePhoto(...)` | Ouvre l'appareil photo et **attend** que l'utilisateur prenne la photo |
| `...OPTIONS` | Recopie les réglages communs (l'opérateur `...` « étale » l'objet) |
| `webUseInput: true` | Dans le navigateur : ouvre le sélecteur de fichiers |
| `resultat.webPath` | L'adresse de la photo prise |

### `choisirPhoto()`
```ts
const resultat = await Camera.chooseFromGallery({ ...OPTIONS, mediaType: MediaTypeSelection.Photo, allowMultipleSelection: false });
photo.value = resultat.results[0]?.webPath ?? null;
```
- `mediaType: Photo` : seulement des images, pas de vidéos.
- La galerie renvoie une **liste** (`results`) : on prend la première (`[0]`).

### Si l'utilisateur annule
```ts
function estAnnulation(e) { return message.includes('cancel'); }
```
Quand on ferme la caméra sans prendre de photo, le plugin **lance une erreur** « User cancelled ». Ce n'est pas un vrai problème : on l'ignore, et on n'affiche un message que pour les vraies erreurs.

### `effacer()`
Remet `photo` à `null` (bouton « Retirer la photo » dans le formulaire).

---

## Permissions Android
Selon la documentation du plugin : **aucune permission à ajouter** dans `AndroidManifest.xml`, car on n'enregistre pas la photo dans la galerie (`saveToGallery` non utilisé). Android affiche lui-même la demande d'accès à la caméra au premier usage.

---

## 🤝 Pour la personne A : comment l'utiliser dans le formulaire
```vue
<script setup lang="ts">
import { useCamera } from '@/composables/useCamera';
const { photo, erreur, prendrePhoto, choisirPhoto, effacer } = useCamera();
</script>

<template>
  <img v-if="photo" :src="photo" style="width: 100%" />
  <ion-button @click="prendrePhoto">Prendre une photo</ion-button>
  <ion-button @click="choisirPhoto">Galerie</ion-button>
  <ion-button v-if="photo" fill="clear" @click="effacer">Retirer</ion-button>
  <ion-text v-if="erreur" color="danger">{{ erreur }}</ion-text>
</template>
```
**La photo peut déjà être là** en arrivant sur le formulaire : elle a été prise depuis le bouton + de la liste (voir la mise à jour de `B4-ItemListPage.md`). Les boutons du formulaire servent alors à la **changer**.

À l'envoi, `photo.value` sera passé à `uploadImage()` (B7) pour obtenir l'URL Cloudinary à enregistrer dans `imageUrl`.

⚠️ **Après l'envoi réussi, appeler `effacer()`** : sinon la photo partagée resterait pour la prochaine déclaration.

Ce branchement se fait **à deux** (règle d'échange n° 3 de `REPARTITION.md`).

---

## Vérification
- `npx vue-tsc --noEmit` : ✅
- `vite build` : ✅
- `npx cap sync android` : ✅ le plugin `@capacitor/camera@8.2.7` est détecté
- **À tester sur la liste** : bouton + → 📷 ou 🖼️ → choisir une image → on arrive sur `/items/new`. Annuler → on reste sur la liste.
- **La photo ne s'affiche pas encore dans le formulaire** : A doit ajouter `useCamera()` dans `ItemFormPage.vue` (code ci-dessus).
