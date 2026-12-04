<script setup lang="ts">
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton,
  IonSpinner, IonText, IonFab, IonFabButton, IonFabList, IonIcon,
} from '@ionic/vue';
import { add, cameraOutline, imagesOutline, createOutline } from 'ionicons/icons';
import { useRouter } from 'vue-router';
import { ref, onMounted, onUnmounted } from 'vue';
import type { Unsubscribe } from 'firebase/firestore';
import type { Item } from '@/types/item';
import { listenItems } from '@/services/item.service';
import { logout } from '@/services/auth';
import ItemCard from '@/components/ItemCard.vue';
import { useCamera } from '@/composables/useCamera';

// --- État de la page (personne B) ---
const items = ref<Item[]>([]);
const chargement = ref(true);
const erreur = ref<string | null>(null);

// --- Vie de la page (personne B) ---
let stop: Unsubscribe | null = null;

onMounted(() => {
  stop = listenItems(
    (liste) => {
      items.value = liste;
      chargement.value = false;
    },
    (e) => {
      erreur.value = 'Impossible de charger les annonces.';
      chargement.value = false;
      console.error(e);
    },
  );
});

onUnmounted(() => {
  stop?.();
});

// --- Déclarer un objet : photo d'abord, puis le formulaire (B4 + B6) ---
const router = useRouter();
const { photo, erreur: erreurCamera, prendrePhoto, choisirPhoto, effacer } = useCamera();

async function declarerAvecPhoto() {
  await prendrePhoto();
  if (photo.value) router.push('/items/new');   // seulement si une photo a été prise
}

async function declarerAvecGalerie() {
  await choisirPhoto();
  if (photo.value) router.push('/items/new');
}

function declarerSansPhoto() {
  effacer();                                     // pas d'ancienne photo qui traîne
  router.push('/items/new');
}

// --- Déconnexion (personne A, tâche A6) ---
async function deconnexion() {
  await logout();
  alert('Déconnexion réussie');
}
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Objets perdus</ion-title>
        <!-- Bouton de déconnexion (personne A) -->
        <ion-buttons slot="end">
          <ion-button @click="deconnexion">Déconnexion</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <!-- Erreur de la caméra (B6) -->
      <ion-text v-if="erreurCamera" color="danger">
        <p>{{ erreurCamera }}</p>
      </ion-text>

      <!-- 1. Chargement en cours -->
      <div v-if="chargement" class="ion-text-center ion-padding">
        <ion-spinner />
      </div>

      <!-- 2. Erreur -->
      <ion-text v-else-if="erreur" color="danger">
        <p>{{ erreur }}</p>
      </ion-text>

      <!-- 3. Liste vide -->
      <p v-else-if="items.length === 0">Aucune annonce pour le moment.</p>

      <!-- 4. La liste : une carte par annonce, cliquable vers sa fiche -->
      <template v-else>
        <item-card
          v-for="item in items"
          :key="item.id"
          :item="item"
          button
          :router-link="`/items/${item.id}`"
        />
      </template>

      <!-- Bouton + flottant : ouvre un menu de 3 choix, puis le formulaire (personne A) -->
      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button>
          <ion-icon :icon="add" />
        </ion-fab-button>
        <ion-fab-list side="top">
          <ion-fab-button color="light" title="Prendre une photo" @click="declarerAvecPhoto">
            <ion-icon :icon="cameraOutline" />
          </ion-fab-button>
          <ion-fab-button color="light" title="Choisir dans la galerie" @click="declarerAvecGalerie">
            <ion-icon :icon="imagesOutline" />
          </ion-fab-button>
          <ion-fab-button color="light" title="Sans photo" @click="declarerSansPhoto">
            <ion-icon :icon="createOutline" />
          </ion-fab-button>
        </ion-fab-list>
      </ion-fab>
    </ion-content>
  </ion-page>
</template>
