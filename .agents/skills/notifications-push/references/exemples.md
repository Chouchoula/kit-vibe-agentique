# Exemples — à adapter au projet

## Firebase Cloud Messaging, API HTTP v1 (Node, firebase-admin)
```js
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
// GOOGLE_APPLICATION_CREDENTIALS pointe vers le fichier du compte de service, hors du dépôt.
initializeApp({ credential: applicationDefault() });

export async function envoyerFcm(jeton, { titre, corps, lien, type, idEnvoi }) {
  try {
    await getMessaging().send({
      token: jeton,
      notification: { title: titre, body: corps },                 // pas de donnée sensible
      data: { lien, type, idEnvoi },                               // chaînes uniquement
      android: { priority: 'high', collapseKey: type, notification: { channelId: type } },
      apns: { headers: { 'apns-collapse-id': type } },
    });
    return 'envoye';
  } catch (e) {
    if (e.code === 'messaging/registration-token-not-registered' || e.code === 'messaging/invalid-registration-token') {
      await db.jetons.supprimer(jeton);                            // nettoyage
      return 'jeton_supprime';
    }
    throw e;                                                       // la file réessaiera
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
  // Plus tard : lire les reçus et supprimer les jetons en DeviceNotRegistered.
}
```

## Côté application Expo : demander en contexte
```js
import * as Notifications from 'expo-notifications';
async function activerAlertesLivraison() {               // appelé depuis un bouton, pas au lancement
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return afficherAideReglages();
  const { data: jeton } = await Notifications.getExpoPushTokenAsync({ projectId });
  await api.post('/api/appareils', { jeton, plateforme: Platform.OS });   // lié au compte côté serveur
}
```

## Web Push (bibliothèque web-push, clés VAPID)
```js
import webpush from 'web-push';
webpush.setVapidDetails('mailto:support@exemple.com', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
try {
  await webpush.sendNotification(abonnement, JSON.stringify({ titre, lien }), { TTL: 3600, urgency: 'normal', topic: type });
} catch (e) {
  if (e.statusCode === 404 || e.statusCode === 410) await db.abonnements.supprimer(abonnement.endpoint);
}
```
Service worker : afficher avec `self.registration.showNotification` dans l'événement `push`, ouvrir `lien` (même origine uniquement) dans `notificationclick`. La clé publique VAPID peut être côté client ; la clé privée jamais.
