/**
 * Helpers FCM côté navigateur.
 *
 * Usage typique (après authentification de l'utilisateur) :
 *
 *   import { ensureFcmToken } from "@/integrations/firebase/messaging";
 *   await ensureFcmToken(currentUser.uid);
 *
 * Pré-requis :
 *  - VITE_FIREBASE_VAPID_KEY défini dans `.env` (Console Firebase → Cloud Messaging → Web Push certificates)
 *  - Un service worker `public/firebase-messaging-sw.js` enregistré (voir docs Firebase)
 */

import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getMessaging, getToken, onMessage, isSupported, type Messaging } from "firebase/messaging";
import { doc, getFirestore, setDoc, arrayUnion, arrayRemove } from "firebase/firestore";

let messagingInstance: Messaging | null = null;

function getApp(): FirebaseApp {
  const apps = getApps();
  if (apps.length > 0) return apps[0];
  return initializeApp({
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  });
}

async function getMessagingSafe(): Promise<Messaging | null> {
  try {
    if (typeof window === "undefined") return null;
    if (!(await isSupported())) return null;
    if (!messagingInstance) messagingInstance = getMessaging(getApp());
    return messagingInstance;
  } catch (err) {
    console.warn("[FCM] Messaging non supporté:", err);
    return null;
  }
}

/**
 * Demande la permission notification et renvoie le statut.
 */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (typeof Notification === "undefined") return "denied";
  if (Notification.permission === "granted" || Notification.permission === "denied") {
    return Notification.permission;
  }
  return await Notification.requestPermission();
}

/**
 * Récupère un token FCM puis l'ajoute à `profiles/{userId}.fcmTokens` (multi-device).
 * Retourne le token, ou null si non disponible.
 */
export async function ensureFcmToken(userId: string): Promise<string | null> {
  if (!userId) return null;
  const messaging = await getMessagingSafe();
  if (!messaging) return null;

  const permission = await requestNotificationPermission();
  if (permission !== "granted") {
    console.info("[FCM] Permission non accordée:", permission);
    return null;
  }

  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY as string | undefined;
  if (!vapidKey) {
    console.warn("[FCM] VITE_FIREBASE_VAPID_KEY manquant — impossible d'obtenir un token Web Push.");
    return null;
  }

  try {
    // Le service worker doit être enregistré au préalable côté app
    // (ex: navigator.serviceWorker.register('/firebase-messaging-sw.js')).
    const swReg =
      "serviceWorker" in navigator
        ? await navigator.serviceWorker.getRegistration("/firebase-messaging-sw.js")
        : undefined;

    const token = await getToken(messaging, {
      vapidKey,
      serviceWorkerRegistration: swReg,
    });

    if (!token) {
      console.info("[FCM] Aucun token retourné par FCM.");
      return null;
    }

    const db = getFirestore(getApp());
    await setDoc(
      doc(db, "profiles", userId),
      { fcmTokens: arrayUnion(token) },
      { merge: true },
    );

    return token;
  } catch (err) {
    console.error("[FCM] Erreur récupération token:", err);
    return null;
  }
}

/**
 * Supprime un token (ex: logout).
 */
export async function removeFcmToken(userId: string, token: string): Promise<void> {
  if (!userId || !token) return;
  try {
    const db = getFirestore(getApp());
    await setDoc(
      doc(db, "profiles", userId),
      { fcmTokens: arrayRemove(token) },
      { merge: true },
    );
  } catch (err) {
    console.warn("[FCM] Erreur suppression token:", err);
  }
}

/**
 * Écoute les messages reçus alors que l'app est au premier plan.
 */
export async function onForegroundMessage(
  cb: (payload: { title?: string; body?: string; data?: Record<string, string> }) => void,
): Promise<() => void> {
  const messaging = await getMessagingSafe();
  if (!messaging) return () => undefined;
  const unsub = onMessage(messaging, (payload) => {
    cb({
      title: payload.notification?.title,
      body: payload.notification?.body,
      data: payload.data,
    });
  });
  return unsub;
}

/**
 * Indique (de façon synchrone) si FCM peut être tenté dans le navigateur courant.
 * Pour un check complet asynchrone, utilisez `isSupported` de firebase/messaging.
 */
export function isFcmAvailable(): boolean {
  if (typeof window === "undefined") return false;
  if (typeof Notification === "undefined") return false;
  if (!("serviceWorker" in navigator)) return false;
  return true;
}

/**
 * Alias rétro-compatible : enregistre (ou rafraîchit) le token FCM
 * pour un utilisateur donné. Cf. `ensureFcmToken`.
 */
export async function registerFcmTokenForUser(userId: string): Promise<string | null> {
  return ensureFcmToken(userId);
}