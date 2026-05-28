# Labyrinthe Electron - Application Desktop

Florent Folliard - Oscar Vivien

>Une application de bureau complète développée avec Electron.js permettant de générer, jouer, sauvegarder et résoudre automatiquement des labyrinthes.

### Fonctionnalités principales

- Système de comptes : Inscription et connexion sécurisées (Bcrypt + JWT).

- Génération procédurale : Création de labyrinthes aléatoires (tailles et difficultés variables) avec l'algorithme DFS.

- Jouable au clavier : Déplacez-vous dans le labyrinthe avec les flèches directionnelles, avec une traînée de votre parcours.

- Résolution algorithmique : Bouton de résolution automatique trouvant le chemin le plus court via l'algorithme BFS.

- Tableau de bord : Historique complet des labyrinthes générés et sauvegardés par l'utilisateur.

- Panneau d'administration : Gestion des utilisateurs, des labyrinthes globaux et visualisation des statistiques.
 
### Installation et Lancement (Mode Développement)

__Prérequis :__

Node.js (Version LTS recommandée, ex: v22.x)
Git

__Instructions :__

Cloner ou télécharger le dépôt.

Ouvrir un terminal à la racine du projet.

Installer les dépendances (cela compilera SQLite3 pour votre système) avec la commande :
```npm install```

Lancer l'application avec la commande :
```npm start```

>Note : Le compte administrateur par défaut est généré automatiquement au premier lancement (Identifiant : admin / Mot de passe : admin123).

Créer l'exécutable (Build)
Pour générer l'application finale compilée (fichier .exe sous Windows), tapez la commande :
npm run build

L'exécutable se trouvera ensuite dans le dossier /dist généré à la racine.

### Architecture Technique

Cette application respecte l'architecture de sécurité stricte d'Electron en isolant les processus :

1. Main Process (Back-end)
S'exécute dans un environnement Node.js complet. Il gère :

Le cycle de vie de la fenêtre de l'application (fichier main.js).

La persistance des données via SQLite3 (dossier src/database/).

La sécurité, le hachage des mots de passe et la gestion des tokens JWT (dossier src/auth/).

Les algorithmes complexes (dossier src/maze/).

2. Renderer Process (Front-end)
S'exécute dans une instance Chromium (le navigateur web). Il gère :

L'interface utilisateur (HTML / CSS / JavaScript vanille).

Le rendu graphique du labyrinthe avec l'API HTML5 Canvas.

Il n'a aucun accès direct au système de fichiers ni à Node.js.

3. Preload Script (Le Pont de sécurité)
Le fichier preload.js utilise le contextBridge pour exposer uniquement des fonctions spécifiques à l'interface. La communication se fait exclusivement par IPC (Inter-Process Communication), garantissant que le Renderer ne puisse pas exécuter de code arbitraire sur la machine de l'utilisateur.

Algorithmes utilisés
Génération : Depth-First Search (DFS) itératif
Le fichier generator.js utilise un algorithme de recherche en profondeur (DFS) basé sur une pile (stack) pour creuser des chemins uniques. Une variante a été ajoutée pour détruire aléatoirement des murs supplémentaires selon le paramètre de difficulté, afin de créer des boucles et rendre le labyrinthe imparfait (multiples chemins possibles).

Résolution : Breadth-First Search (BFS)
Le fichier solver.js utilise un algorithme de recherche en largeur (BFS) basé sur une file (queue). Contrairement au DFS, le BFS se propage en ondes concentriques, ce qui garantit mathématiquement de trouver le chemin le plus court entre le point de départ et le point d'arrivée