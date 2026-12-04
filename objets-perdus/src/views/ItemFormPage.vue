<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Insertion des objets perdus</ion-title>
        <ion-button slot="end" fill="clear" @click="deconnexion">
          Déconnexion
        </ion-button>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <h2>Ajouter un objet perdu</h2>
      <ion-input v-model="title" type="text" label="Nom de l'objet" label-placement="floating" />
      <ion-textarea v-model="description" label="Description de l'objet" label-placement="floating" :rows="4" />

      <ion-select v-model="category" label="Catégorie de l'objet" label-placement="floating">
        <ion-select-option v-for="cat in categories" :key="cat" :value="cat">
          {{ cat }}
        </ion-select-option>
      </ion-select>

      <ion-input v-model="location" type="text" label="Lieu de perte" label-placement="floating" />
      <ion-input v-model="date" type="date" label="Date de perte" label-placement="stacked" />

      <!-- Photo de l'objet (B6 + B7) -->
      <div class="photo-bloc">
        <img v-if="photo" :src="photo" alt="Photo de l'objet" class="apercu" />
        <ion-button size="small" fill="outline" @click="prendrePhoto">Prendre une photo</ion-button>
        <ion-button size="small" fill="outline" @click="choisirPhoto">Galerie</ion-button>
        <ion-button v-if="photo" size="small" fill="clear" color="medium" @click="effacer">Retirer</ion-button>
        <ion-text v-if="erreurCamera" color="danger"><p>{{ erreurCamera }}</p></ion-text>
      </div>

      <ion-button expand="block" :disabled="loading" @click="ajouterObjet">
        {{ loading ? 'Envoi en cours…' : "Ajouter l'objet" }}
      </ion-button>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonInput, IonTextarea, IonButton, IonSelect, IonSelectOption, IonText
} from '@ionic/vue';
import { useRouter } from 'vue-router';
import { logout } from '@/services/auth';
import { addItem } from '@/services/item';
import { showNotification } from '@/services/notification';
import type { ItemCategory } from '@/types/item';
import { useCamera } from '@/composables/useCamera';       // B6
import { uploadImage } from '@/services/upload.service';  // B7
const router = useRouter();




const categories: ItemCategory[] = ['electronique', 'papiers', 'vetements', 'cles', 'autre'];

const title = ref('');
const description = ref('');
const category = ref<ItemCategory | null>(null);
const location = ref('');
const date = ref('');
const loading = ref(false);

// Photo partagée : elle peut déjà avoir été prise depuis le bouton + de la liste
const { photo, erreur: erreurCamera, prendrePhoto, choisirPhoto, effacer } = useCamera();

async function ajouterObjet() {
  if (!title.value || !description.value || !category.value || !location.value || !date.value) {
    alert('Veuillez remplir tous les champs');
    return;
  }

  loading.value = true;
  try {
    const savedTitle = title.value;

    // 1. S'il y a une photo, l'envoyer à Cloudinary pour obtenir son URL
    let imageUrl = '';
    if (photo.value) {
      imageUrl = await uploadImage(photo.value);
    }

    // 2. Enregistrer l'annonce dans Firestore, avec l'URL de la photo
    await addItem({
      title: title.value,
      description: description.value,
      category: category.value,
      location: location.value,
      date: date.value,
      imageUrl,
    });
    title.value = '';
    description.value = '';
    category.value = null;
    location.value = '';
    date.value = '';
    effacer();   // vider la photo partagée pour la prochaine déclaration
    void showNotification(`Objet ajouté : ${savedTitle}`).catch((error: unknown) => {
      console.error('Erreur lors de l’affichage de la notification :', error);
    });
  } catch (err) {
    console.error(err);
    alert("Erreur lors de l'ajout de l'objet");
  } finally {
    loading.value = false;
  }
}
async function deconnexion() {
  try {
    await logout();
    await router.replace('/');
  } catch (error) {
    console.error('Erreur lors de la déconnexion :', error);
    alert('Impossible de se déconnecter.');
  }
}
</script>

<style scoped>
.photo-bloc {
  margin: 16px 0;
}

.apercu {
  width: 100%;
  max-height: 250px;
  object-fit: cover;
  border-radius: 8px;
  margin-bottom: 8px;
}
</style>