import { ref } from 'vue';
import { Camera, MediaTypeSelection } from '@capacitor/camera';

/*
 * Caméra et galerie (personne B, tâche B6).
 *
 * Utilisation (dans le formulaire de la personne A) :
 *   const { photo, prendrePhoto, choisirPhoto, effacer } = useCamera();
 *   <img v-if="photo" :src="photo" />
 *   <ion-button @click="prendrePhoto">Prendre une photo</ion-button>
 *   <ion-button @click="choisirPhoto">Choisir dans la galerie</ion-button>
 *
 * `photo` contient une adresse locale (webPath) de l'image : on peut l'afficher
 * directement dans un <img>, puis l'envoyer à uploadImage() (tâche B7).
 *
 * La photo est partagée : si elle a été prise depuis la liste (bouton +),
 * le formulaire la retrouve dans `photo`. Appeler effacer() après l'envoi.
 */

// Réglages communs : image réduite pour un envoi rapide
const OPTIONS = {
  quality: 70,           // compression JPEG (0 à 100)
  targetWidth: 1280,     // largeur maximale en pixels
  targetHeight: 1280,    // hauteur maximale en pixels
  correctOrientation: true,
};

/** L'utilisateur a-t-il simplement fermé la caméra ou la galerie ? */
function estAnnulation(e: unknown): boolean {
  const message = e instanceof Error ? e.message : String(e);
  return message.toLowerCase().includes('cancel');
}

// ⚠️ En dehors de la fonction : la photo est PARTAGÉE entre toutes les pages
// (même principe que `lignes` dans usePanier.ts de la gargote).
// La liste prend la photo, le formulaire la retrouve.
const photo = ref<string | null>(null);
const erreur = ref<string | null>(null);

export function useCamera() {

  async function prendrePhoto(): Promise<void> {
    erreur.value = null;
    try {
      const resultat = await Camera.takePhoto({ ...OPTIONS, webUseInput: true });
      photo.value = resultat.webPath ?? null;
    } catch (e) {
      if (!estAnnulation(e)) {
        erreur.value = "Impossible d'ouvrir la caméra.";
        console.error(e);
      }
    }
  }

  async function choisirPhoto(): Promise<void> {
    erreur.value = null;
    try {
      const resultat = await Camera.chooseFromGallery({
        ...OPTIONS,
        mediaType: MediaTypeSelection.Photo,
        allowMultipleSelection: false,
      });
      photo.value = resultat.results[0]?.webPath ?? null;
    } catch (e) {
      if (!estAnnulation(e)) {
        erreur.value = "Impossible d'ouvrir la galerie.";
        console.error(e);
      }
    }
  }

  function effacer(): void {
    photo.value = null;
    erreur.value = null;
  }

  return { photo, erreur, prendrePhoto, choisirPhoto, effacer };
}
