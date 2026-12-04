<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Inscription</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <h2>Inscription</h2>
      <ion-input v-model="displayName" type="text" label="Nom d'utilisateur" placeholder="Entrez votre nom d'utilisateur" label-placement="floating"></ion-input>
      <ion-input v-model="email" type="email" label="Email" placeholder="Entrez votre email" label-placement="floating"></ion-input>
      <ion-input v-model="phone" type="text" label="Numéro de téléphone" placeholder="Entrez votre numéro de téléphone" label-placement="floating"></ion-input>
      <ion-input v-model="password" type="password" label="Mot de passe" placeholder="Entrez votre mot de passe" label-placement="floating"></ion-input>
      <ion-text color="danger" v-if="error">{{ error }}</ion-text>
      <ion-button expand="block" :disabled="loading" @click="inscription">S'inscrire</ion-button>
      <ion-button expand="block" fill="clear" router-link="/">Déjà un compte ? Se connecter</ion-button>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonInput, IonButton, IonText ,toastController} from '@ionic/vue';
import {ref} from 'vue';
import {useRouter} from 'vue-router';
import {register} from '@/services/auth';
const router = useRouter();
const displayName = ref('');
const email = ref('');
const phone = ref('');
const password = ref('');
const error = ref('');
const loading = ref(false);
async function inscription(){
  error.value = '';
  loading.value = true;
  try{
    await register(email.value, password.value, displayName.value, phone.value);
    alert('Inscription réussie');
    router.replace('/');
  } catch (err) {
    if (err instanceof Error) {
      error.value = err.message;
      alert('Erreur lors de l\'inscription: ' + err.message);
    } else {
      error.value = 'Erreur lors de l\'inscription';
    }
    
  } finally {
    loading.value = false;
  }
}
</script>