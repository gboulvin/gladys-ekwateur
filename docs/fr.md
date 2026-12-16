# ekWateur

Consommation et prix de votre fournisseur d'énergie ekWateur

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes.
2. Cherchez **ekWateur** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** et saisissez l'e-mail et le mot de passe de votre espace client ekWateur. L'adresse de l'API et l'intervalle de rafraîchissement (une heure minimum, six heures par défaut) n'ont rarement besoin d'être modifiés. **Tester la connexion** vérifie le compte : l'intégration ne fait que lire des données, et le mot de passe reste dans votre Gladys.

## Utilisation

Chaque contrat (électricité, gaz) devient un appareil avec trois valeurs : consommation (index en kWh), prix du kWh et abonnement mensuel. Cliquez sur **Ajouter** dans l'onglet de découverte, puis utilisez-les dans vos tableaux de bord et vos scènes. L'intégration ne fonctionne que pour les clients ekWateur en France.

## Scènes et tableaux de bord

- **Déclencheurs** : _Nouveau relevé_ (la consommation d'un contrat a changé) et _Prix modifié_ (variables : énergie, nouveau et ancien prix).
- **Action** : _Actualiser les données ekWateur_ lit le compte tout de suite et renvoie le nombre de contrats et le prix de l'électricité.
- **Widget** : _Synthèse énergie_ affiche la consommation et le prix de chaque contrat, avec un bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-ekwateur/issues).
