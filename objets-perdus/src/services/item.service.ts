
import { collection, query, orderBy, onSnapshot, doc, getDoc, type Unsubscribe } from 'firebase/firestore';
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

/** Lit UNE annonce. Renvoie null si elle n'existe pas. */
export async function getItem(id: string): Promise<Item | null> {
    const snap = await getDoc(doc(db, 'items', id));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() } as Item;
}
