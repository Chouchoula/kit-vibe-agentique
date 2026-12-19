# Agrégateurs par région

Liste de départ, vérifiée le 19 décembre 2026 à partir des sites et documentations des agrégateurs. Les pays, moyens de paiement et frais changent : **confirmer dans la documentation officielle et auprès de l'agrégateur** (la couverture ne garantit pas l'acceptation du compte marchand). Les frais ne sont volontairement pas indiqués.

## Mondial (cartes, Apple Pay, Google Pay, nombreux moyens locaux)
| Agrégateur | Points forts | À vérifier |
|---|---|---|
| Stripe | API et outils très complets ; cartes, portefeuilles, Alipay et WeChat Pay (clients de Chine continentale) pour les comptes ouverts dans certains pays d'Amérique du Nord, d'Europe et d'Asie-Pacifique ; Afrique via Paystack | pays où l'entreprise peut ouvrir un compte |
| Adyen | grands volumes, très nombreux moyens locaux, un seul contrat | seuils d'entrée |
| PayPal / Braintree | portefeuille PayPal reconnu mondialement, cartes | pays de réception des fonds |
| Checkout.com | entreprises internationales, Moyen-Orient | volume minimal |

## Afrique (mobile money, cartes)
| Agrégateur | Couverture annoncée | Remarque |
|---|---|---|
| Flutterwave | nombreux pays d'Afrique, cartes et mobile money | vérifier chaque moyen local par pays |
| Paystack (groupe Stripe) | Nigeria, Ghana, Kenya, Afrique du Sud, Côte d'Ivoire… | fort sur les cartes et l'anglophone |
| pawaPay | mobile money dans une vingtaine de pays d'Afrique subsaharienne (dont Congo-Brazzaville, RDC, Cameroun, Côte d'Ivoire, Sénégal, Kenya, Ghana, Nigeria…), encaissement, versements et remboursements | spécialiste du mobile money, pas des cartes |
| CinetPay | une dizaine de pays d'Afrique francophone (UEMOA, CEMAC, RDC, Guinée), mobile money et cartes | des incidents de fraude touchant des fonds marchands ont été rapportés par la presse en 2025 : vérifier les délais de reversement et prévoir une solution de repli |
| FedaPay, Kkiapay, PayDunya, Bizao, Hub2 | Afrique de l'Ouest francophone | couverture plus régionale |

## Asie
| Agrégateur | Couverture | Remarque |
|---|---|---|
| Antom (Ant International) / Alipay+ | Alipay+ regroupe une cinquantaine de portefeuilles d'Asie et d'ailleurs (Alipay, portefeuilles d'Asie du Sud-Est, de Corée…) derrière une seule intégration | Alipay ≠ Alipay+ : Alipay vise surtout les clients de Chine continentale |
| Stripe, Adyen | Alipay, WeChat Pay, UnionPay pour clients chinois | selon le pays du compte |
| Razorpay | Inde (UPI, cartes, portefeuilles) | |
| Xendit | Indonésie, Philippines, Asie du Sud-Est | |
| 2C2P, PayMongo | Asie du Sud-Est, Philippines | |

## Amérique latine
| Agrégateur | Couverture | Remarque |
|---|---|---|
| Mercado Pago | Brésil, Argentine, Mexique, etc. | portefeuille très utilisé |
| dLocal | une soixantaine de marchés émergents (Amérique latine, Afrique, Moyen-Orient, Asie), plus de 1 000 moyens de paiement, règlement en dollars possible | orienté entreprises |
| EBANX | Brésil et Amérique latine | |

## Europe
| Agrégateur | Points forts |
|---|---|
| Mollie | moyens européens (iDEAL, Bancontact, SEPA…), simple à intégrer |
| Stripe, Adyen | couverture européenne complète |

## Abonnements et applications mobiles
| Outil | Rôle |
|---|---|
| RevenueCat | gère les achats intégrés Apple et Google (et le web) derrière une seule API ; ce n'est pas un agrégateur de cartes |
| Paddle, Lemon Squeezy | « marchand officiel » pour logiciels et SaaS : ils gèrent aussi la TVA mondiale |

## Méthode de choix
1. Lister les pays des clients et la part de chacun.
2. Pour chaque pays, noter les 2 ou 3 moyens de paiement les plus utilisés.
3. Choisir l'agrégateur qui couvre le plus de ventes ; en ajouter un deuxième seulement si une région importante n'est pas couverte.
4. Vérifier : pays où **ton entreprise** peut ouvrir le compte, devises de règlement, délai de reversement, remboursements, versements (payouts), API de statut, notifications signées, mode test, historique de fiabilité.
