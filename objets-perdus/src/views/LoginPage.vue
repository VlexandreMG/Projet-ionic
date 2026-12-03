<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Connexion</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <h2>Connexion</h2>
      <ion-input v-model="email" type="email" label="Email" placeholder="Entrez votre email" label-placement="floating"></ion-input>
      <ion-input v-model="password" type="password" label="Mot de passe" placeholder="Entrez votre mot de passe" label-placement="floating"></ion-input>
      <ion-text color="danger" v-if="error">{{ error }}</ion-text>
      <ion-button expand="block" :disabled="loading" @click="connect">Se connecter</ion-button>
      <ion-button expand="block" fill="clear" router-link="/register">Créer un compte</ion-button>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonInput , IonButton, toastController, IonText} from '@ionic/vue';
import { ref } from 'vue';
import {useRouter} from 'vue-router';
import {login} from '@/services/auth';
const router = useRouter();
const email = ref('');
const password = ref('');
const error = ref('');
const message = ref('');
const loading = ref(false);
async function connect(){
  error.value = '';
  loading.value = true;
  try{
    await login(email.value, password.value);
    alert('Connexion réussie');
    router.replace('/items/new');
  } catch (err) {
    error.value = 'Erreur de connexion';
    alert('Erreur de connexion');
  } finally {
    loading.value = false;
  }
}
</script>