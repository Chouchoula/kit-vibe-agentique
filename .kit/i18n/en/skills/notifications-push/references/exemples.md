# Examples — adapt to the project

## Firebase Cloud Messaging, API HTTP v1 (Node, firebase-admin)
```js
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
// GOOGLE_APPLICATION_CREDENTIALS points to the service account file, outside the repository.
initializeApp({ credential: applicationDefault() });

export async function envoyerFcm(jeton, { titre, corps, lien, type, idEnvoi }) {
  try {
    await getMessaging().send({
      token: jeton,
      notification: { title: titre, body: corps },                 // no sensitive data
      data: { lien, type, idEnvoi },                               // strings only
      android: { priority: 'high', collapseKey: type, notification: { channelId: type } },
      apns: { headers: { 'apns-collapse-id': type } },
    });
    return 'envoye';
  } catch (e) {
    if (e.code === 'messaging/registration-token-not-registered' || e.code === 'messaging/invalid-registration-token') {
      await db.jetons.supprimer(jeton);                            // cleanup
      return 'jeton_supprime';
    }
    throw e;                                                       // the queue will retry
  }
}
```

## Expo Push (expo-server-sdk)
```js
import { Expo } from 'expo-server-sdk';
const expo = new Expo({ accessToken: process.env.EXPO_ACCESS_TOKEN });
const messages = jetons.filter(Expo.isExpoPushToken).map((to) => ({ to, title, body, data: { lien }, channelId: type }));
for (const lot of expo.chunkPushNotifications(messages)) {
  const tickets = await expo.sendPushNotificationsAsync(lot);
  // Later: read receipts and delete DeviceNotRegistered tokens.
}
```

## Expo app side: ask in context
```js
import * as Notifications from 'expo-notifications';
async function activerAlertesLivraison() {               // called from a button, not at launch
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return afficherAideReglages();
  const { data: jeton } = await Notifications.getExpoPushTokenAsync({ projectId });
  await api.post('/api/appareils', { jeton, plateforme: Platform.OS });   // linked to the account server-side
}
```

## Web Push (web-push library, VAPID keys)
```js
import webpush from 'web-push';
webpush.setVapidDetails('mailto:support@exemple.com', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
try {
  await webpush.sendNotification(abonnement, JSON.stringify({ titre, lien }), { TTL: 3600, urgency: 'normal', topic: type });
} catch (e) {
  if (e.statusCode === 404 || e.statusCode === 410) await db.abonnements.supprimer(abonnement.endpoint);
}
```
Service worker: display with `self.registration.showNotification` in the `push` event, open `lien` (same origin only) in `notificationclick`. The VAPID public key may live in the client; the private key never.
