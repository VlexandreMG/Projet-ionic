import {
    getAuth, signInWithEmailAndPassword, 
    updateProfile, signOut, sendPasswordResetEmail,
    createUserWithEmailAndPassword 
} from "firebase/auth";
import {doc, setDoc, getFirestore, serverTimestamp}
from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import type {AppUser} from '../types/AppUser';

export async function login(email: string,
    password: string){
        const cred = await signInWithEmailAndPassword(auth, email, password);
        return cred.user;
}
export async function register(email:string, 
    password:string, displayName:string,phone?:string, createdAt?:Date ): Promise<AppUser> {
        const cred = await createUserWithEmailAndPassword(auth, email, password);   
        await updateProfile(cred.user, {displayName: displayName});
        const appUser: AppUser = {
            uid: cred.user.uid,
            displayName,
            email,
            phone,
            createdAt: serverTimestamp() as unknown as Date
        };
        await setDoc(doc(db, 'users',  cred.user.uid), appUser);
        return appUser;
    
}
export const logout = ()=>signOut(auth);
export const resetPassword = (email:string)=>sendPasswordResetEmail(auth, email);