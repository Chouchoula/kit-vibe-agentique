# Payment notifications (webhooks): verify before delivering

## Universal rule (valid for every aggregator)
1. Read the request's **raw body** (before any JSON parser) if the signature covers the body.
2. Verify the signature with the documented method, in **constant time** (`crypto.timingSafeEqual`, `hmac.compare_digest`, `hash_equals`).
3. **Re-read the transaction's status** through the aggregator's API, with the secret key, from the id received. It is the only source of truth: some aggregators send only an id, others an unsigned notification.
4. Compare **amount, currency, order reference** with the order in the database.
5. Store the event id (unique constraint); if already processed, answer 200 without doing anything again.
6. Answer fast (200) then process in a job queue; the aggregator resends the notification on failure.
7. Never deliver on the sole basis of the app's return or the redirect URL.

## Documented methods (to confirm in each aggregator's up-to-date documentation)
| Aggregator | Documented verification |
|---|---|
| Stripe | `Stripe-Signature` header, `stripe.webhooks.constructEvent(rawBody, signature, webhookSecret)` |
| Paystack | `x-paystack-signature` header = HMAC-SHA512 of the body with the secret key; then `GET /transaction/verify/:reference` |
| Flutterwave | secret hash header set in the dashboard (`verif-hash` in v3), then verify the transaction through the API |
| Razorpay | `X-Razorpay-Signature` header = HMAC-SHA256 of the body with the webhook secret |
| Adyen | HMAC signature included in each notification item (`hmacSignature`), verified with the HMAC key |
| PayPal | webhook signature verification API (`verify-webhook-signature`) |
| Mollie | the notification contains only the id: re-read the payment through the API |
| Mercado Pago | `x-signature` header (HMAC) |
| pawaPay | re-read the deposit's status through the API; notification signing available depending on configuration |
| CinetPay | re-read the status through the transaction check API before delivering |

## Example (Node.js, Express, Stripe)
```js
app.post('/webhooks/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET);
  } catch { return res.sendStatus(400); }
  const first = await db.paymentEvents.insertIfAbsent({ id: event.id }); // unique constraint
  if (!first) return res.sendStatus(200);
  await queue.add('payment-event', { id: event.id });                  // asynchronous processing
  res.sendStatus(200);
});
// In the job: re-read the payment from Stripe, compare amount/currency/order, then mark it paid.
```

## Example (Python, Paystack)
```python
sig = hmac.new(os.environ["PAYSTACK_SECRET_KEY"].encode(), request.body, hashlib.sha512).hexdigest()
if not hmac.compare_digest(sig, request.headers.get("x-paystack-signature", "")):
    return HttpResponse(status=401)
# then: GET https://api.paystack.co/transaction/verify/<reference> and compare with the order
```

## Tests to write
- Missing or wrong signature → 400/401, no write.
- The same event twice → a single state change.
- Re-read status "failed" while the notification says "succeeded" → not delivered.
- Amount or currency different from the order → not delivered, alert.
