import type { Timestamp } from 'firebase/firestore';
import type { ItemCategory } from '@/types/item';

/** Timestamp Firestore  ->  "25/11/2026" */
export function formatDate(date?: Timestamp | null): string {
  if (!date) return '';
  return date.toDate().toLocaleDateString('fr-FR');
}

/** 'electronique'  ->  'Électronique' */
const LIBELLES_CATEGORIE: Record<ItemCategory, string> = {
  electronique: 'Électronique',
  papiers: 'Papiers',
  vetements: 'Vêtements',
  cles: 'Clés',
  autre: 'Autre',
};

export function formatCategory(category: ItemCategory): string {
  return LIBELLES_CATEGORIE[category] ?? category;
}
