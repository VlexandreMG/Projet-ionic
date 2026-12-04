<script setup lang="ts">
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
  IonSpinner, IonText, IonList, IonItem, IonLabel, IonButton,
} from '@ionic/vue';
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import type { Item } from '@/types/item';
import { getItem } from '@/services/item.service';
import { formatDate, formatCategory } from '@/utils/format';

// L'id vient de l'URL : /items/<id>
const route = useRoute();
const id = route.params.id as string;

const item = ref<Item | null>(null);
const chargement = ref(true);
const erreur = ref<string | null>(null);

async function charger() {
  chargement.value = true;
  erreur.value = null;
  try {
    item.value = await getItem(id);
    if (!item.value) {
      erreur.value = "Cette annonce n'existe pas.";
    }
  } catch (e) {
    erreur.value = "Impossible de charger l'annonce.";
    console.error(e);
  } finally {
    chargement.value = false;
  }
}

onMounted(charger);
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/items" text="Retour" />
        </ion-buttons>
        <ion-title>{{ item?.title ?? 'Annonce' }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <!-- 1. Chargement -->
      <div v-if="chargement" class="ion-text-center ion-padding">
        <ion-spinner />
      </div>

      <!-- 2. Erreur ou annonce introuvable -->
      <div v-else-if="erreur" class="ion-padding">
        <ion-text color="danger">
          <p>{{ erreur }}</p>
        </ion-text>
        <ion-button expand="block" fill="outline" router-link="/items">Retour à la liste</ion-button>
      </div>

      <!-- 3. La fiche -->
      <template v-else-if="item">
        <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.title" class="photo" />
        <div v-else class="photo sans-photo">Pas de photo</div>

        <div class="ion-padding">
          <ion-text color="medium">
            <p class="categorie">{{ formatCategory(item.category) }}</p>
          </ion-text>
          <h1>{{ item.title }}</h1>
          <p>{{ item.description }}</p>
        </div>

        <ion-list inset>
          <ion-item>
            <ion-label>
              <p>Lieu</p>
              <h2>{{ item.location }}</h2>
            </ion-label>
          </ion-item>
          <ion-item>
            <ion-label>
              <p>Perdu le</p>
              <h2>{{ formatDate(item.date) }}</h2>
            </ion-label>
          </ion-item>
          <ion-item>
            <ion-label>
              <p>Publié par</p>
              <h2>{{ item.ownerName || 'Anonyme' }}</h2>
            </ion-label>
          </ion-item>
        </ion-list>

        <div class="ion-padding">
          <ion-button v-if="item.ownerContact" expand="block" :href="`mailto:${item.ownerContact}`">
            Contacter ({{ item.ownerContact }})
          </ion-button>
        </div>
      </template>
    </ion-content>
  </ion-page>
</template>

<style scoped>
.photo {
  width: 100%;
  height: 250px;
  object-fit: cover;
}

.sans-photo {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--ion-color-light);
  color: var(--ion-color-medium);
}

.categorie {
  text-transform: uppercase;
  font-size: 0.8rem;
  margin: 0;
}
</style>
