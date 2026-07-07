# Mot de Passe Party 🔑

Prototype jouable inspiré du jeu TV "Mot de passe" — jeu de groupe multijoueur en temps réel.

## Stack
- **Backend** : Node.js + Express + Socket.io (WebSocket temps réel)
- **Frontend** : HTML/JS vanilla, aucun build nécessaire

## Comment jouer

1. **Lancer le serveur** :
   ```bash
   npm install
   node server.js
   ```
   Le serveur tourne sur `http://localhost:3000`

2. **Écran principal** (TV, projecteur, ou laptop face au groupe) :
   ouvrir `http://localhost:3000/host.html` → affiche un code à 4 chiffres

3. **Chaque joueur** ouvre sur son téléphone :
   `http://<IP-de-ton-ordi>:3000/player.html`
   (pour jouer sur le même réseau WiFi — trouve ton IP locale avec `ipconfig` / `ifconfig`)

4. Une fois tout le monde connecté → clique "Former les équipes" puis "Démarrer la partie"

## Règles du prototype
- Équipes de 2 joueurs, formées aléatoirement
- À chaque tour (30s) : un joueur voit le mot secret sur son téléphone et donne
  **un seul mot indice à voix haute** (IRL), son partenaire tape sa réponse
- 1 point par mot deviné, mots illimités tant que le temps n'est pas écoulé
- Les rôles (indice/deviner) s'alternent à chaque tour dans l'équipe
- 3 manches par équipe, puis classement final

## Jouer à distance (pas juste en LAN)
Pour que des amis jouent depuis chez eux, il faut héberger le serveur en ligne :
- **Render.com** ou **Railway.app** : déploiement gratuit d'une app Node.js en quelques clics
  (connecte ton repo GitHub, ils détectent `server.js` automatiquement)
- Une fois déployé, remplace `localhost:3000` par ton URL publique dans les liens partagés

### Déploiement gratuit recommandé
Le plus simple est **Render** :
1. Push le projet sur GitHub.
2. Crée un **Web Service** gratuit sur Render.
3. Renseigne la commande de démarrage : `npm start`.
4. Laisse le port côté serveur sur `process.env.PORT`.
5. Ouvre `/host.html` pour l'hôte et `/player.html` pour les joueurs.

Important : ce projet garde les salles en mémoire. Pour un usage gratuit, reste sur **une seule instance** du serveur, sinon les joueurs peuvent être répartis sur des instances différentes.

## Pistes d'évolution
- [ ] Choix manuel des équipes (drag & drop) plutôt qu'aléatoire
- [ ] Thèmes de mots sélectionnables (ciné, sport, tech...)
- [ ] Mode "buzzer" façon quiz pour toute la salle
- [ ] Persistance des scores/historique (base de données)
- [ ] Passage à React + TypeScript pour un frontend plus robuste (bon point CV)
- [ ] Authentification légère + salons privés persistants
- [ ] Version mobile native (Flutter, vu que tu maîtrises déjà)
