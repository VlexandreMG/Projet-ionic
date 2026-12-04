<script setup lang="ts">
import { IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent } from '@ionic/vue';
import type { Item } from '@/types/item';
import { formatDate, formatCategory } from '@/utils/format';

// La carte REÇOIT une annonce de la page qui l'utilise
defineProps<{ item: Item }>();
</script>

<template>
  <ion-card>
    <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.title" />
    <div v-else class="sans-photo"> Pas de photo</div>

    <ion-card-header>
      <ion-card-subtitle>{{ formatCategory(item.category) }}</ion-card-subtitle>
      <ion-card-title>{{ item.title }}</ion-card-title>
    </ion-card-header>

    <ion-card-content>
      <p> {{ item.location }}</p>
      <p> Perdu le {{ formatDate(item.date) }}</p>
    </ion-card-content>
  </ion-card>
</template>

<style scoped>
img,
.sans-photo {
  width: 100%;
  height: 180px;
  object-fit: cover;
}

.sans-photo {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--ion-color-light);
  color: var(--ion-color-medium);
}
</style>
