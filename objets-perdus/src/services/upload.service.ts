/*
 * Envoi d'images vers Cloudinary (personne B, tâche B7).
 *
 * Utilisation :
 *   const url = await uploadImage(photo.value);   // photo vient de useCamera()
 *   // url = "https://res.cloudinary.com/..."  → à enregistrer dans imageUrl
 */

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

/**
 * Envoie une photo à Cloudinary et renvoie son URL publique.
 * @param webPath l'adresse locale de la photo (fournie par useCamera)
 */
export async function uploadImage(webPath: string): Promise<string> {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error('Cloudinary non configuré : vérifier VITE_CLOUDINARY_* dans .env');
  }

  // 1. Récupérer le fichier de la photo à partir de son adresse locale
  const fichier = await (await fetch(webPath)).blob();

  // 2. Préparer le « colis » à envoyer (comme un formulaire HTML)
  const formData = new FormData();
  formData.append('file', fichier);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', 'objets-perdus');

  // 3. Envoyer à Cloudinary
  const reponse = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: formData,
  });

  const donnees = await reponse.json();
  if (!reponse.ok) {
    throw new Error(donnees?.error?.message ?? `Erreur Cloudinary ${reponse.status}`);
  }

  // 4. L'adresse publique (https) de l'image
  return donnees.secure_url as string;
}
