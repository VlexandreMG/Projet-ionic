# UID de l'user de test 
Uqgq8TolkHcM5k5tHzuSQ88J3k62

# Configuration de Firebase (console)

Projet Firebase : **`objet-perdus`**, sur le **forfait Spark** (gratuit).

⚠️ Il n'y a **qu'un seul projet Firebase pour tout le binôme**. Celui qui l'a créé ajoute l'autre comme membre.

---

## Le concept

Le **projet Firebase** est un bâtiment qui regroupe tous les services de l'application. Il ne stocke rien lui-même.

```
🏢 Projet Firebase « objet-perdus »
├── 📦 Firestore         ← l'entrepôt : stocke les données (annonces, utilisateurs)
├── 🔑 Authentication    ← l'accueil : vérifie qui entre (comptes, mots de passe)
├── 🔔 Cloud Messaging   ← le service courrier : envoie les notifications
└── ⚙️ Paramètres        ← l'adresse du bâtiment (firebaseConfig), les membres de l'équipe
```

---

## 3a. Créer le projet ✅ (fait)

1. Ouvrir https://console.firebase.google.com et se connecter avec un compte Google.
2. **« Créer un projet »**, nom : `objet-perdus`.
3. Assistance IA (Gemini) : facultative, on peut la désactiver.
4. **Google Analytics : désactivé** (inutile pour le TP).
5. **« Créer le projet »**, puis **Continuer**.

**Résultat :** la page d'accueil du projet, avec le badge « Forfait Spark ».

---

## 3b. Créer la base Firestore ✅ (fait, emplacement `europe-west1`)

À l'étape « Sauvegardes planifiées (facultatif) », ne rien cocher : c'est une option payante (Blaze). Cliquer directement sur **Créer**.

1. Menu de gauche : **« Bases de données et stockage »**, puis **« Firestore »**.
2. **« Créer une base de données »**.
3. Édition : **Standard**.
4. ID de la base : laisser **`(default)`**.
5. **Emplacement : `europe-west1`** (ou une autre région européenne). ⚠️ Ce choix est **définitif**.
6. **« Démarrer en mode production »** : personne ne peut lire ni écrire tant qu'on n'a pas écrit de règles.
7. **« Créer »**.

**Résultat :** une page Firestore avec les onglets **Données** (vide) et **Règles**.

La collection `items` n'a pas besoin d'être créée à la main : elle apparaît toute seule quand on ajoute la première annonce.

---

## 3c. Écrire les règles de sécurité ✅ (fait)

Dans Firestore, ouvrir l'onglet **Règles**, remplacer **tout** le contenu par ce qui suit, puis cliquer sur **Publier** :

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /items/{id} {
      allow read: if request.auth != null;
      allow create: if request.auth != null
                    && request.resource.data.ownerId == request.auth.uid;
    }
    match /users/{uid} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

**Ce qu'elles veulent dire :**
- Il faut **être connecté** pour lire les annonces.
- On ne peut publier une annonce **qu'à son propre nom** (`ownerId` doit être son propre `uid`).
- On ne peut modifier **que son propre profil** dans `users`.

Les règles **remplacent l'API** qu'on écrirait avec MySQL : ce sont elles qui décident qui a le droit de lire ou d'écrire.

---

## 3d. Activer l'authentification ✅ (fait)

**Le concept :** les règles disent « il faut être **connecté** pour lire les annonces ». Il faut donc activer le service qui gère les comptes, l'**accueil du bâtiment**. Le code du login est la partie de la personne A : ici, on l'active seulement.

**À faire :**
- [ ] Menu de gauche : **« Sécurité »** (flèche `>`), puis **« Authentication »**.
- [ ] Cliquer sur **« Commencer »**.
- [ ] Ouvrir l'onglet **« Mode de connexion »** (*Sign-in method*).
- [ ] Cliquer sur **« Adresse e-mail/Mot de passe »**.
- [ ] Activer **le premier interrupteur** (« Adresse e-mail/Mot de passe »). Laisser **désactivé** le second, « Lien envoyé par e-mail ».
- [ ] Cliquer sur **« Enregistrer »**.

**Résultat attendu :** dans la liste des fournisseurs, « Adresse e-mail/Mot de passe » a le statut **« Activé »**.

### Bonus : créer un utilisateur de test

Le login de la personne A n'existe pas encore. On crée donc un compte à la main pour les tests de la personne B :

- [ ] Ouvrir l'onglet **« Utilisateurs »**, puis **« Ajouter un utilisateur »**.
- [ ] Email : `test@test.com`. Mot de passe : au moins 6 caractères (par exemple `test1234`).
- [ ] Cliquer sur **« Ajouter un utilisateur »**.
- [ ] **Noter l'UID** affiché dans la colonne « UID de l'utilisateur » : UID de test = `____________________`

Cet `uid` servira de `ownerId` dans les annonces de test ajoutées à la main dans Firestore.

---

## 3e. Récupérer la configuration de l'application Web ✅ (fait, application `objets-perdus-web`)

1. Roue ⚙️ **Paramètres**, puis **Paramètres du projet**.
2. Section **« Vos applications »** : cliquer sur l'icône **`</>`** (Web).
3. Surnom : `objets-perdus-web`. **Ne pas** cocher *Firebase Hosting*. Cliquer sur **Enregistrer**.
4. Firebase affiche le bloc `const firebaseConfig = { apiKey: ..., authDomain: ..., projectId: ..., ... }`.

Ce bloc est **« l'adresse » de la base** : on va le copier dans le fichier `.env` du projet, et `src/firebase/config.ts` le lira.

---

## 3f. Ajouter le binôme comme membre

1. Roue ⚙️, puis **Utilisateurs et autorisations**.
2. **Ajouter un membre** : son adresse Gmail, avec le rôle **Éditeur** (ou Propriétaire).

---

## Connexion dans le code ✅ (fait)

- [x] `.env` ajouté à `.gitignore` **avant** de créer le fichier
- [x] Fichier `.env` créé à la racine de `objets-perdus/`
- [x] `src/firebase/config.ts` créé (exporte `app`, `auth` et `db`)
- [x] Connexion testée : authentification ✅, lecture Firestore ✅

**Piège rencontré :** des virgules copiées depuis le bloc JavaScript à la fin des lignes du `.env` provoquaient l'erreur `auth/api-key-not-valid`. Un `.env` n'est pas du JavaScript : **pas de virgule, pas de guillemets, pas de `;`**. Après chaque modification du `.env`, il faut relancer `ionic serve`.

**Pour le binôme :** `.env` ne passe pas par Git. Il faut l'envoyer **en privé**.
