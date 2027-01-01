# Yams

Jeu de dés, seul, à deux ou à trois. Application web à installer sur l'écran d'accueil.

## Mise en ligne

1. Créer le dépôt `yams-duo` sur GitHub.
2. « Add file », « Upload files » : déposer tous les fichiers de l'archive à la racine, puis « Commit changes ».
3. « Settings », « Pages » : branche `main`, dossier `/ (root)`.
4. Adresse : https://simsim-1705.github.io/yams-duo/

## Règles

Trois lancers par tour au plus. À la fin de chaque tour, inscrire ou barrer une case. Une case à 0 est barrée et grisée.

| Case | Condition | Points |
|---|---|---|
| As à Six | dés du chiffre | leur total |
| Bonus | 63 ou plus sur As à Six | 35 |
| Brelan | 3 dés identiques | total des 5 dés |
| Carré | 4 dés identiques | total des 5 dés |
| Full | 3 identiques et 2 identiques | 25 |
| Petite suite | 4 dés qui se suivent | 30 |
| Grande suite | 5 dés qui se suivent | 40 |
| Yam's | 5 dés identiques | 50 |
| Chance | aucune | total des 5 dés |

**Prime** : si la case Yam's de la colonne est à 50, tout nouveau Yam's inscrit dans cette colonne rapporte 50 de plus, quelle que soit la case, suites comprises. Il compte alors comme un full (25). Un Yam's barré ne donne pas de prime. Sans prime, un Yam's ne compte pas comme full.

**Mode normal** : une colonne, case au choix. **Mode complet** (case à cocher avant de créer) : random, descendante (de l'As à la Chance) et montante (de la Chance à l'As). La case suivante des colonnes imposées est soulignée.

## Jouer

Solo, en ligne en différé (code, lien ou QR code, deux ou trois joueurs) ou en direct (deux joueurs). Toutes les parties en ligne sont listées à l'accueil. La partie solo ou en direct est unique et n'est pas écrasée par les parties en ligne.

Un toucher garde ou libère un dé. Les cases en pointillés montrent les points possibles : toucher une case, puis « Inscrire ».

Les dés sont tirés sur le téléphone de celui qui joue, au moment du lancer, et enregistrés aussitôt : recharger la page ne permet pas de relancer. Le jeu ne protège pas contre un joueur qui modifierait le code de sa page.

**Apparence** (Réglages) : Appli (thème auto, clair ou foncé), Carnet ou Tapis. Le choix est propre à chaque téléphone.

## Services

Même base Firebase et même serveur de notifications que les autres jeux. Il faut les règles de `firebase-rules.json` (identiques à celles du Skyjo à trois). Une notification ne part que si l'autre n'a pas la partie à l'écran.

## Tests

`node tests/engine.test.js` puis `node tests/e2e.test.js`.

## Couleurs
Réglages > Personnalisation : « Comme le menu » (au départ), « Par défaut » (l'aspect habituel) ou une des sept couleurs (rouge, orange, jaune, vert, bleu, violet, rose), avec une teinte claire et une teinte foncée selon le thème. Le choix reste sur ce téléphone.
La couleur change le fond et les dés. Avec les apparences Carnet et Tapis, seuls les dés changent.

## Invitations et notifications
On peut activer les notifications depuis le menu, et inviter un joueur déjà rencontré avec « Proposer une partie ». Après une mise à jour, déposer index.html, README.md et sw.js.

## Messages
Dans une partie en ligne avec code, le bouton bulle ouvre la conversation (300 caractères par message, 100 gardés). Elle est chiffrée comme les coups et disparaît avec la partie. Les deux joueurs doivent avoir la version à jour. La notification « X vous a écrit » demande les notifications activées et le script du serveur d'envoi à jour (fichier worker.js du dépôt orapa-push).

## Suivi des parties en ligne
- Une partie sans activité est gardée 30 jours, puis supprimée. Les deux joueurs doivent avoir la version à jour : une ancienne version supprime au bout de 7 jours.
- La notification dit qui a joué et à quel jeu, et la toucher ouvre la bonne partie. Elle demande le script du serveur d'envoi à jour (worker.js du dépôt orapa-push) et une partie ouverte une fois par chacun, notifications activées. Sinon elle reste générique.
- Après 12 h sans coup de l'autre, un bouton « Relancer » apparaît dans la partie, une fois par jour, si l'autre a activé ses notifications.
- Un bandeau « Nouvelle version disponible » propose de recharger quand le site a changé. Le numéro est dans la balise « build » de index.html, calculé par common/stamp.py.
- L'icône de l'application porte une pastille avec le nombre de parties à jouer, si le téléphone le permet.

## Sons, tutoriel, dernier coup
- Sons synthétisés sur place, à couper dans Réglages. Le mode silencieux de l'iPhone les coupe aussi.
- Tutoriel en six étapes, proposé à la première ouverture et rejouable depuis Réglages.
- Le dernier coup de l'autre joueur se rejoue une fois à l'ouverture, puis avec le bouton ↻.
- Les statistiques comptent les résultats par adversaire ; le menu en fait la somme dans « Bilan ».

## Défi du jour
Une grille en solo par jour. Le dé tiré à un tour, un lancer et une position donnés est le même pour tout le monde ; il dépend seulement de la date. Le résultat se copie pour Slack sans dévoiler les dés. Une partie solo ou en direct en cours est gardée à part.

## Trophées
Une partie des 28 trophées communs se gagne dans ce jeu ; la liste est dans le menu. Ils comptent à partir de la première ouverture de la version qui les apporte. Un bandeau les annonce. Dans une partie en ligne, l'autre joueur reçoit la liste de vos trophées visibles et le nombre de vos trophées cachés, jamais leur nom.
