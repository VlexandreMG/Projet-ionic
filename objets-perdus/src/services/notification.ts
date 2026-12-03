import { toastController } from '@ionic/vue';
import { collection, onSnapshot, orderBy, query, type Unsubscribe } from 'firebase/firestore';
import { db } from '@/firebase/config';
import type { Item } from '@/types/item';

export async function showNotification(message: string): Promise<void> {
  const toast = await toastController.create({
    message,
    duration: 3000,
    position: 'top',
    color: 'primary'
  });
  await toast.present();
}

export function listenNewItems(
  currentUserId: string,
  callback: (item: Item) => void,
  onError: (error: Error) => void
): Unsubscribe {
  const itemsQuery = query(collection(db, 'items'), orderBy('createdAt', 'desc'));
  let firstLoad = true;

  return onSnapshot(
    itemsQuery,
    (snapshot) => {
      if (firstLoad) {
        firstLoad = false;
        return;
      }

      snapshot.docChanges().forEach((change) => {
        if (change.type !== 'added') return;

        const item = { ...change.doc.data(), id: change.doc.id } as Item;
        if (item.ownerId !== currentUserId) {
          callback(item);
        }
      });
    },
    onError
  );
}