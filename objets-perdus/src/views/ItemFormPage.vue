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

      <ion-button expand="block" :disabled="loading" @click="ajouterObjet">
        Ajouter l'objet
      </ion-button>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonInput, IonTextarea, IonButton, IonSelect, IonSelectOption
} from '@ionic/vue';
import { useRouter } from 'vue-router';
import { logout } from '@/services/auth';
import { addItem } from '@/services/item';
import { showNotification } from '@/services/notification';
import type { ItemCategory } from '@/types/item';
const router = useRouter();




const categories: ItemCategory[] = ['electronique', 'papiers', 'vetements', 'cles', 'autre'];

const title = ref('');
const description = ref('');
const category = ref<ItemCategory | null>(null);
const location = ref('');
const date = ref('');
const loading = ref(false);

async function ajouterObjet() {
  if (!title.value || !description.value || !category.value || !location.value || !date.value) {
    alert('Veuillez remplir tous les champs');
    return;
  }

  loading.value = true;
  try {
    const savedTitle = title.value;
    await addItem({
      title: title.value,
      description: description.value,
      category: category.value,
      location: location.value,
      date: date.value
    });
    title.value = '';
    description.value = '';
    category.value = null;
    location.value = '';
    date.value = '';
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