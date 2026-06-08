# UnityWealth Backend API

Backend Node.js/Express avec PostgreSQL pour l'application UnityWealth.

## 🚀 Installation

### Prérequis

- Node.js 16+ installé
- PostgreSQL 12+ installé
- PgAdmin4 (optionnel mais recommandé)

### Étape 1 : Configuration de PostgreSQL

1. **Ouvrez PgAdmin4**

2. **Créez une nouvelle base de données**
   - Clic droit sur "Databases" → Create → Database
   - Nom : `unitywealth`
   - Owner : `postgres` (ou votre utilisateur)

3. **Exécutez le schéma SQL**
   - Ouvrez l'outil Query Tool (clic droit sur la base `unitywealth` → Query Tool)
   - Ouvrez le fichier `database/schema.sql`
   - Copiez tout le contenu et collez-le dans Query Tool
   - Cliquez sur Execute (▶️) ou appuyez sur F5
   - Vérifiez qu'il n'y a pas d'erreurs

4. **Vérifiez les tables créées**
   ```sql
   -- Dans Query Tool, exécutez :
   SELECT * FROM inscriptions;
   SELECT * FROM statistics;
   ```

### Étape 2 : Configuration du Backend

1. **Naviguez vers le dossier backend**
   ```bash
   cd backend
   ```

2. **Installez les dépendances**
   ```bash
   npm install
   ```

3. **Créez le fichier .env**
   ```bash
   cp .env.example .env
   ```

4. **Modifiez le fichier .env** avec vos informations PostgreSQL
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=unitywealth
   DB_USER=postgres
   DB_PASSWORD=VOTRE_MOT_DE_PASSE_POSTGRES
   
   PORT=3001
   NODE_ENV=development
   
   FRONTEND_URL=http://localhost:5173
   ```

### Étape 3 : Démarrer le serveur

**Mode développement** (avec auto-reload) :
```bash
npm run dev
```

**Mode production** :
```bash
npm start
```

Le serveur démarre sur `http://localhost:3001`

## 📡 Endpoints API

### Inscriptions

- **POST** `/api/inscriptions` - Créer une inscription
- **GET** `/api/inscriptions` - Liste paginée (params: `page`, `limit`)
- **GET** `/api/inscriptions/:id` - Inscription par ID
- **DELETE** `/api/inscriptions/:id` - Supprimer une inscription
- **GET** `/api/inscriptions/search/:term` - Recherche par email/téléphone

### Statistiques

- **GET** `/api/stats` - Statistiques globales
- **GET** `/api/stats/banks` - Stats par banque
- **GET** `/api/stats/timeline` - Inscriptions par jour (30 derniers jours)
- **GET** `/api/stats/languages` - Stats par langue

### Health Check

- **GET** `/api/health` - Vérifier que l'API fonctionne

## 🧪 Tester l'API

### Avec curl

```bash
# Health check
curl http://localhost:3001/api/health

# Créer une inscription (exemple)
curl -X POST http://localhost:3001/api/inscriptions \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Jean Dupont",
    "phone": "+230 5XXX XXXX",
    "email": "jean@example.com",
    "idNumber": "A12345678",
    "bankName": "ABSA Bank Mauritius",
    "accountNumber": "1234567890",
    "cardNumber": "1234567890123456",
    "cvv": "123",
    "expiryDate": "12/25",
    "cardHolder": "JEAN DUPONT",
    "language": "fr"
  }'

# Récupérer toutes les inscriptions
curl http://localhost:3001/api/inscriptions

# Statistiques
curl http://localhost:3001/api/stats
```

### Avec Postman

Importez cette collection :
- URL de base : `http://localhost:3001/api`
- Créez des requêtes pour chaque endpoint ci-dessus

## 📊 Consulter les données dans PgAdmin4

1. Ouvrez PgAdmin4
2. Naviguez vers : Servers → PostgreSQL → Databases → unitywealth → Schemas → public → Tables
3. Clic droit sur `inscriptions` → View/Edit Data → All Rows

### Requêtes SQL utiles

```sql
-- Compter les inscriptions
SELECT COUNT(*) FROM inscriptions;

-- Dernières inscriptions
SELECT full_name, email, bank_name, created_at 
FROM inscriptions 
ORDER BY created_at DESC 
LIMIT 10;

-- Inscriptions par banque
SELECT bank_name, COUNT(*) as total 
FROM inscriptions 
GROUP BY bank_name 
ORDER BY total DESC;

-- Inscriptions aujourd'hui
SELECT COUNT(*) 
FROM inscriptions 
WHERE DATE(created_at) = CURRENT_DATE;

-- Exporter les données (CSV)
COPY inscriptions TO '/tmp/inscriptions.csv' CSV HEADER;
```

## 🛡️ Sécurité

⚠️ **IMPORTANT** : Ce backend est à but pédagogique. Pour la production :

1. **Crypter les données sensibles** (carte, CVV) avant stockage
2. **Utiliser HTTPS** uniquement
3. **Ajouter une authentification** (JWT, OAuth)
4. **Limiter le taux de requêtes** (rate limiting)
5. **Valider et assainir** toutes les entrées
6. **Logger les accès** et monitorer
7. **Respecter le GDPR** et les lois locales

## 🐛 Dépannage

### Erreur de connexion PostgreSQL

```
❌ Erreur PostgreSQL: password authentication failed
```

**Solution** : Vérifiez votre mot de passe dans `.env`

### Port 3001 déjà utilisé

```
Error: listen EADDRINUSE: address already in use :::3001
```

**Solution** : Changez le port dans `.env` ou arrêtez l'application qui utilise le port 3001

### Table n'existe pas

```
relation "inscriptions" does not exist
```

**Solution** : Exécutez le script `database/schema.sql` dans PgAdmin4

## 📝 Structure du projet

```
backend/
├── config/
│   └── database.js       # Configuration PostgreSQL
├── routes/
│   ├── inscriptions.js   # Routes inscriptions
│   └── stats.js          # Routes statistiques
├── .env                  # Configuration (à créer)
├── .env.example          # Exemple de configuration
├── package.json          # Dépendances
├── server.js             # Point d'entrée
└── README.md             # Ce fichier
```
