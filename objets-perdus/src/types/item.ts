import type { Timestamp } from 'firebase/firestore';

export type ItemCategory = 'electronique' | 'papiers' | 'vetements' | 'cles' | 'autre';


export interface ItemInput {
  title: string;
  description: string;
  category: ItemCategory;
  location: string;
  date: string; 
  imageUrl?: string;   // URL Cloudinary (B7), optionnelle
}


export interface Item {
  id: string;
  title: string;
  description: string;
  category: ItemCategory;
  location: string;
  date: Timestamp;
  imageUrl: string;
  ownerId: string;
  ownerName: string;
  ownerContact: string;
  createdAt: Timestamp;
}