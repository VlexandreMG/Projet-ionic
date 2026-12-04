<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel } from '@ionic/vue';
import { ref, onMounted, onUnmounted  } from 'vue';
import type { Item } from '@/types/item';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/firebase/config';
import { listenItems } from '@/services/item.service';
import type { Unsubscribe } from 'firebase/firestore';

const items = ref<Item[]>([]);

// A supprimer rehefa eo ny login an'Christelle 
async function connexionTest() {
  await signInWithEmailAndPassword(
    auth,
    import.meta.env.VITE_TEST_EMAIL,
    import.meta.env.VITE_TEST_PASSWORD,
  );
}

// Vie de la page 
let stop: Unsubscribe | null = null;

onMounted(async () => {
  await connexionTest();
  stop = listenItems((liste) => {
    items.value = liste;
    console.log('Annonces reçues :', liste);
  });
});

onUnmounted(() => {
  stop?.();
});
</script>

<template>
  <ion-content>
  <ion-button @click="deconnexion">Déconnexion</ion-button>
</ion-content>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent , IonTabs, IonRouterOutlet, IonTabBar, IonTabButton,toastController} from '@ionic/vue';
import {logout} from '@/services/auth';
async function deconnexion(){
  await logout();
  alert('Déconnexion réussie');
}
</script>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Objets perdus</ion-title>
      </ion-toolbar>
    </ion-header>
        <ion-content class="ion-padding">
      <p v-if="items.length === 0">Aucune annonce pour le moment.</p>

      <ion-list>
        <ion-item v-for="item in items" :key="item.id">
          <ion-label>{{ item.title }}</ion-label>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>

