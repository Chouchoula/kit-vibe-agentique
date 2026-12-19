# Achats dans les applications mobiles (App Store, Google Play)

Règles qui évoluent vite et diffèrent selon le pays : vérifié le 19 décembre 2026, **à reconfirmer** dans les règles officielles d'Apple (App Review Guidelines, pages « payment options ») et de Google Play (Payments policy) avant toute décision.

## Ce qui passe par un agrégateur, ce qui passe par le store
| Ce que l'application vend | Moyen habituel |
|---|---|
| Biens physiques, services dans le monde réel (livraison, transport, réservation, billetterie, dons à une association enregistrée…) | agrégateur (Stripe, Flutterwave, pawaPay…) |
| Contenu ou fonctionnalité numérique utilisé dans l'application (abonnement, crédits, niveau de jeu, cours en ligne…) | achat intégré du store, sauf exception ci-dessous |
| Paiement entre personnes, cotisations, transferts | agrégateur, avec les autorisations réglementaires nécessaires (souvent portées par l'agrégateur) |

## Exceptions connues (à vérifier)
- **États-Unis** : depuis la décision de justice de 2025 (affaire Epic contre Apple), les applications de l'App Store américain peuvent proposer un lien vers un paiement sur le web, avec un texte qui informe l'utilisateur.
- **Union européenne** : Apple propose des conditions propres à l'UE (paiement alternatif dans l'application, liens vers des offres extérieures), avec de nouvelles conditions unifiées en vigueur depuis le 1er octobre 2026 et des commissions spécifiques.
- **Google Play** : programmes de facturation alternative et de liens externes selon les pays ; Google a annoncé en mars 2026 un programme mondial permettant d'utiliser sa propre facturation, avec des frais de service.
- Autres pays (Corée du Sud, Japon, Brésil…) : règles locales particulières.

## Recommandations
- Faire valider le modèle (biens physiques ou numériques) avant de coder.
- Pour les abonnements numériques multiplateformes, un outil comme RevenueCat unifie Apple, Google et le web.
- Côté serveur, valider chaque achat intégré auprès d'Apple ou de Google (notifications serveur et API de vérification) : un reçu envoyé par l'application ne suffit pas, comme pour les webhooks.
- Ne jamais contourner les règles du store : risque de retrait de l'application.
