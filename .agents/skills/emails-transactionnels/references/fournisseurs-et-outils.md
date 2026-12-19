# Fournisseurs et outils

Liste de départ, vérifiée le 19 décembre 2026. Les offres et tarifs changent : comparer sur les sites officiels. Les tarifs ne sont volontairement pas indiqués.

## Fournisseurs d'envoi par API
| Fournisseur | Points forts | À vérifier |
|---|---|---|
| Postmark | Spécialiste du transactionnel, délivrabilité réputée, flux transactionnel et marketing séparés | Politique stricte sur le contenu marketing |
| Resend | API moderne, intégration React Email, prise en main rapide | Ancienneté, volumes élevés |
| Amazon SES | Coût très bas à grand volume, intégré à AWS | Tout le reste est à construire (journaux, rebonds, modèles), sortie du mode « sandbox » à demander |
| Mailgun | API et SMTP, réception d'e-mails, régions UE et US | Offre gratuite limitée |
| Brevo | Transactionnel, marketing et SMS dans un même outil, entreprise européenne | Séparer les domaines transactionnel et marketing |
| Twilio SendGrid | Grand volume, écosystème | Plus d'offre gratuite permanente |
| Mailjet | Européen, modèles visuels | — |

Critères de choix : région des données (RGPD), webhooks signés pour rebonds et plaintes, domaine d'envoi personnalisé (DKIM aligné), journaux, mode test, SDK pour votre langage, support.

## Outils
| Outil | Usage |
|---|---|
| Mailpit | Serveur SMTP local qui capture les e-mails et les affiche dans une interface web : tests sans rien envoyer |
| Nodemailer | Envoi SMTP depuis Node.js |
| React Email, MJML | Écrire des modèles HTML compatibles avec les messageries |
| Google Postmaster Tools | Taux de spam, authentification et conformité vers Gmail |
| Rapports DMARC (agrégateurs de rapports) | Voir qui envoie en votre nom |
