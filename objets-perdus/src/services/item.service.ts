
import { collection, query, orderBy, onSnapshot, type Unsubscribe } from 'firebase/firestore';
import { db } from '@/firebase/config';
import type { Item } from '@/types/item';


// --- LECTURE (personne B) ---

export function listenItems(
  callback: (items: Item[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
    const q = query( collection(db, 'items') , orderBy('createdAt', 'desc') );
    return onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Item);
        callback(items);
      },
      (error) => onError?.(error),
    );
}
