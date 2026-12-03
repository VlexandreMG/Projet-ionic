<template>
  <ion-app>
    <ion-router-outlet />
  </ion-app>
</template>

<script setup lang="ts">
import { IonApp, IonRouterOutlet } from '@ionic/vue';
import { onAuthStateChanged } from 'firebase/auth';
import { onMounted, onUnmounted } from 'vue';
import { auth } from '@/firebase/config';
import { listenNewItems, showNotification } from '@/services/notification';

let unsubscribeItems: (() => void) | null = null;
let unsubscribeAuth: (() => void) | null = null;

onMounted(() => {
  unsubscribeAuth = onAuthStateChanged(auth, (user) => {
    unsubscribeItems?.();
    unsubscribeItems = null;

    if (user) {
      unsubscribeItems = listenNewItems(
        user.uid,
        (item) => {
          void showNotification(`Nouvel objet perdu : ${item.title}`).catch((error: unknown) => {
            console.error('Erreur lors de l’affichage de la notification :', error);
          });
        },
        (error) => {
          console.error('Erreur lors de l’écoute des nouveaux objets :', error);
        }
      );
    }
  }, (error) => {
    console.error('Erreur lors de la vérification de la session Firebase :', error);
  });
});

onUnmounted(() => {
  unsubscribeItems?.();
  unsubscribeAuth?.();
});
</script>