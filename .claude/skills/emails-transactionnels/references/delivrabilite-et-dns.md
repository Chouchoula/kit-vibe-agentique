# Délivrabilité et DNS

Vérifié le 19 décembre 2026 dans les guides d'expéditeur de Google et l'annonce de Microsoft. Les fournisseurs d'envoi donnent les valeurs exactes à publier : copier les leurs, pas les exemples ci-dessous.

## Les trois enregistrements
| Mécanisme | Ce qu'il prouve | Exemple d'enregistrement |
|---|---|---|
| SPF | Quels serveurs peuvent envoyer pour le domaine | `notifications.exemple.com TXT "v=spf1 include:<domaine du fournisseur> ~all"` |
| DKIM | Le message est signé par le domaine et n'a pas été modifié | `<sélecteur>._domainkey.notifications.exemple.com CNAME <valeur du fournisseur>` |
| DMARC | Que faire des messages qui échouent, et où envoyer les rapports | `_dmarc.exemple.com TXT "v=DMARC1; p=none; rua=mailto:dmarc@exemple.com"` |

**Alignement** : le domaine visible dans `From:` doit correspondre au domaine validé par SPF (enveloppe) ou par DKIM (`d=`). Avec un fournisseur, configurer un « domaine d'envoi personnalisé » pour que la signature DKIM et le domaine de retour soient les vôtres.

## Faire monter DMARC
1. `p=none` avec rapports (`rua`) : observer pendant 2 à 4 semaines quels services envoient en votre nom.
2. Corriger les envois non alignés (outil de facturation, CRM, formulaire du site…).
3. `p=quarantine`, puis `p=reject` quand tout est aligné. Un domaine en `p=reject` est beaucoup plus difficile à usurper (hameçonnage en votre nom).

## Exigences des grandes messageries
| Messagerie | Tous les expéditeurs | À partir de 5 000 messages par jour |
|---|---|---|
| Gmail (comptes personnels) | SPF ou DKIM, TLS, DNS direct et inverse valides, faible taux de spam | SPF + DKIM + DMARC (`p=none` minimum) aligné ; désabonnement en un clic pour les messages commerciaux ; taux de spam sous 0,3 % (viser moins de 0,1 %) |
| Outlook.com, Hotmail, Live | Recommandés | SPF + DKIM + DMARC (`p=none` minimum, aligné) depuis le 5 mai 2025 ; non conformes d'abord en indésirables, puis rejet possible (erreur `550 5.7.15`) |
| Yahoo, AOL | Recommandés | Exigences proches de celles de Gmail depuis 2024 |

## Réputation
- Commencer doucement sur un nouveau domaine ou une nouvelle IP (montée en charge progressive) ; le transactionnel, très attendu, aide à construire la réputation.
- Ne jamais écrire aux adresses en rebond définitif ; supprimer celles qui se plaignent.
- Valider le format de l'adresse à l'inscription et confirmer l'adresse par un e-mail de vérification.
- Suivre Google Postmaster Tools (taux de spam, authentification, conformité) et les rapports DMARC.

## Diagnostiquer un e-mail en spam
1. Ouvrir l'original reçu et lire `Authentication-Results` : `spf=pass`, `dkim=pass`, `dmarc=pass` ?
2. Le domaine `From:` est-il aligné ?
3. Le contenu ressemble-t-il à une publicité (images seules, majuscules, raccourcisseurs, liens vers d'autres domaines) ?
4. Le même domaine envoie-t-il aussi du marketing avec beaucoup de plaintes ?
5. Codes de refus temporaires de Gmail `4.7.x` : la cause est indiquée dans le message (SPF, DKIM, DMARC manquant…).
