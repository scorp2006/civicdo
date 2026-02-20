import {
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './config';
import { ADMIN_EMAILS } from '../utils/constants';
import { User } from '../utils/types';

const googleProvider = new GoogleAuthProvider();

export async function signInWithGoogle(): Promise<void> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    // Check if user document exists
    const userDoc = await getDoc(doc(db, 'users', user.uid));

    if (!userDoc.exists()) {
      // Create new user document
      const isAdmin = ADMIN_EMAILS.includes(user.email || '');
      const newUser: Omit<User, 'joinedAt' | 'lastActiveAt'> & { joinedAt: any; lastActiveAt: any } = {
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || 'Anonymous',
        photoURL: user.photoURL || '',
        role: isAdmin ? 'admin' : 'citizen',
        xp: 0,
        level: 1,
        levelTitle: 'Newcomer',
        totalComplaints: 0,
        resolvedComplaints: 0,
        upvotesReceived: 0,
        joinedAt: serverTimestamp(),
        lastActiveAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'users', user.uid), newUser);
    }
  } catch (error) {
    console.error('Sign in error:', error);
    throw error;
  }
}

export async function signOut(): Promise<void> {
  try {
    await firebaseSignOut(auth);
  } catch (error) {
    console.error('Sign out error:', error);
    throw error;
  }
}

export function onAuthChange(callback: (user: FirebaseUser | null) => void) {
  return onAuthStateChanged(auth, callback);
}
