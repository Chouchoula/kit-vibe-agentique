# Notifications de paiement (webhooks) : vérifier avant de livrer

## Règle universelle (valable pour tout agrégateur)
1. Lire le **corps brut** de la requête (avant tout analyseur JSON) si la signature porte sur le corps.
2. Vérifier la signature avec la méthode documentée, en **temps constant** (`crypto.timingSafeEqual`, `hmac.compare_digest`, `hash_equals`).
3. **Relire le statut** de la transaction par l'API de l'agrégateur, avec la clé secrète, à partir de l'identifiant reçu. C'est la seule source de vérité : certains agrégateurs n'envoient qu'un identifiant, d'autres une notification non signée.
4. Comparer **montant, devise, référence de commande** avec la commande en base.
5. Enregistrer l'identifiant d'événement (contrainte unique) ; si déjà traité, répondre 200 sans rien refaire.
6. Répondre vite (200) puis traiter dans une file de tâches ; l'agrégateur renvoie la notification en cas d'échec.
7. Ne jamais livrer sur la seule foi du retour de l'application ou de l'URL de redirection.

## Méthodes documentées (à confirmer dans la documentation à jour de chaque agrégateur)
| Agrégateur | Vérification documentée |
|---|---|
| Stripe | en-tête `Stripe-Signature`, fonction `stripe.webhooks.constructEvent(corpsBrut, signature, secretWebhook)` |
| Paystack | en-tête `x-paystack-signature` = HMAC-SHA512 du corps avec la clé secrète ; puis `GET /transaction/verify/:reference` |
| Flutterwave | en-tête de hachage secret défini dans le tableau de bord (`verif-hash` en v3), puis vérification de la transaction par l'API |
| Razorpay | en-tête `X-Razorpay-Signature` = HMAC-SHA256 du corps avec le secret du webhook |
| Adyen | signature HMAC incluse dans chaque élément de notification (`hmacSignature`), vérifiée avec la clé HMAC |
| PayPal | API de vérification de signature de webhook (`verify-webhook-signature`) |
| Mollie | la notification ne contient que l'identifiant : relire le paiement par l'API |
| Mercado Pago | en-tête `x-signature` (HMAC) |
| pawaPay | relire le statut du dépôt par l'API ; signature des notifications disponible selon la configuration |
| CinetPay | relire le statut par l'API de vérification de transaction avant de livrer |

## Exemple (Node.js, Express, Stripe)
```js
app.post('/webhooks/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET);
  } catch { return res.sendStatus(400); }
  const first = await db.paymentEvents.insertIfAbsent({ id: event.id }); // contrainte unique
  if (!first) return res.sendStatus(200);
  await queue.add('payment-event', { id: event.id });                  // traitement asynchrone
  res.sendStatus(200);
});
// Dans la tâche : relire le paiement chez Stripe, comparer montant/devise/commande, puis marquer payé.
```

## Exemple (Python, Paystack)
```python
sig = hmac.new(os.environ["PAYSTACK_SECRET_KEY"].encode(), request.body, hashlib.sha512).hexdigest()
if not hmac.compare_digest(sig, request.headers.get("x-paystack-signature", "")):
    return HttpResponse(status=401)
# puis : GET https://api.paystack.co/transaction/verify/<reference> et comparaison avec la commande
```

## Tests à écrire
- Signature absente ou fausse → 400/401, aucune écriture.
- Même événement deux fois → un seul changement d'état.
- Statut relu « échoué » alors que la notification dit « réussi » → non livré.
- Montant ou devise différents de la commande → non livré, alerte.
