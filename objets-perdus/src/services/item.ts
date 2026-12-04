import { collection, addDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import type { ItemInput } from '@/types/item';

export async function addItem(input: ItemInput): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Utilisateur non connecté');

  const docRef = await addDoc(collection(db, 'items'), {
    title: input.title,
    description: input.description,
    category: input.category,
    location: input.location,
    date: Timestamp.fromDate(new Date(input.date)),
    imageUrl: input.imageUrl ?? '',
    ownerId: user.uid,
    ownerName: user.displayName ?? '',
    ownerContact: user.email ?? '',
    createdAt: serverTimestamp()
  });

  return docRef.id;
}