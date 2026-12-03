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