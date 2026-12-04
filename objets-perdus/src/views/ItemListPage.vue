<script setup lang="ts">
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton,
  IonSpinner, IonText, IonFab, IonFabButton, IonIcon,
} from '@ionic/vue';
import { add } from 'ionicons/icons';
import { ref, onMounted, onUnmounted } from 'vue';
import type { Unsubscribe } from 'firebase/firestore';
import type { Item } from '@/types/item';
import { listenItems } from '@/services/item.service';
import { logout } from '@/services/auth';
import ItemCard from '@/components/ItemCard.vue';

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

      <!-- Bouton + flottant : ouvre le formulaire (personne A) -->
      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button router-link="/items/new">
          <ion-icon :icon="add" />
        </ion-fab-button>
      </ion-fab>
    </ion-content>
  </ion-page>
</template>
