// Loaded only when someone plays with a friend. The settings are public by design: the database rules decide who gets in.
import { initializeApp } from 'firebase/app';
import { browserLocalPersistence, connectAuthEmulator, indexedDBLocalPersistence, inMemoryPersistence, initializeAuth, signInAnonymously } from 'firebase/auth';
import { connectDatabaseEmulator, get, getDatabase, goOffline, goOnline, onDisconnect, onValue, ref, remove, serverTimestamp, set, update } from 'firebase/database';
/** The same database as Last Call Valley. Room names are 24 random letters, so the two games never meet. */
export const cfg = {
  apiKey: 'AIzaSyAz3eEIk6n0Kju_lMBJpWPuy0AhE8GsrJk',
  authDomain: 'drizzlekin-13d84.firebaseapp.com',
  databaseURL: 'https://drizzlekin-13d84-default-rtdb.firebaseio.com',
  projectId: 'drizzlekin-13d84',
  appId: '1:802762326713:web:cf8c67de5dd78378b55168',
};
export const fb = {
  initializeApp, signInAnonymously, connectAuthEmulator, connectDatabaseEmulator, get, getDatabase, goOffline, goOnline, onDisconnect, onValue, ref, remove, serverTimestamp, set, update,
  getAuth: (app: any) => initializeAuth(app, { persistence: (window as any).eleventhTest ? [inMemoryPersistence] : [indexedDBLocalPersistence, browserLocalPersistence] }),
};
