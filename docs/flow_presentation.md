# 📘 Cahier de charge & Fiche technique – Backend MVP (Version did:web)

## Projet : Vérification de diplômes numériques (DID + Verifiable Credentials)

---

# 🧭 1. Objectif du projet

Mettre en place un backend permettant :

* l’émission de diplômes numériques sécurisés
* la vérification instantanée de leur authenticité
* l’utilisation des standards DID & Verifiable Credentials basés sur domaine (did:web)

---

# 🎯 2. Scope du MVP

## Acteurs

* **Issuer (École)** : émet les diplômes et possède un domaine
* **Holder (Étudiant)** : reçoit le diplôme
* **Verifier (Entreprise)** : vérifie le diplôme

---

# 🧱 3. Stack technique

## Backend

* Node.js (TypeScript)
* Express.js ou Fastify

## Identité

* Veramo (DID + VC)
* DID Method : did:web

## Base de données

* PostgreSQL

## Authentification

* JWT

## Autres

* QR Code generator
* HTTPS obligatoire
* DNS + hébergement fichier `.well-known/did.json`

---

# 🏗️ 4. Architecture globale

```
Client (Frontend)
        |
        v
API REST (Node.js + Veramo)
        |
        ├── Issuer Domain Module
        ├── Credential Module
        ├── Verification Module
        |
        v
PostgreSQL
```

---

# 🗃️ 5. Modélisation de la base de données

## Table: users

```
id (uuid)
email
password
role (issuer | admin)
created_at
```

---

## Table: issuers

```
id
user_id
domain
did (did:web:domain)
is_verified (boolean)
public_key
private_key_encrypted
created_at
```

---

## Table: credentials

```
id (uuid)
issuer_did
student_name
degree
school
issued_at
vc_json (jsonb)
qr_code_url
```

---

# 🔐 6. Authentification

## POST /auth/register

### Flow

1. Validation input
2. Hash password
3. Save user
4. Retourner JWT

---

## POST /auth/login

### Flow

1. Vérifier user
2. Comparer password
3. Générer JWT
4. Retourner token

---

# 🌐 7. Issuer Domain Module (remplace DID Module)

---

## POST /issuers/register-domain

### Description

Enregistrer un domaine école et générer son DID

### Input

```
domain = escae.bj
```

---

### Flow

1. Vérifier format domaine
2. Générer paire de clés (Ed25519)
3. Construire DID :

```
did:web:escae.bj
```

4. Générer DID Document
5. Sauvegarder en base
6. Retourner did.json

---

### Output

```
{
  "did": "did:web:escae.bj",
  "didDocument": {...},
  "nextStep": "Upload to https://escae.bj/.well-known/did.json"
}
```

---

## POST /issuers/verify-domain

### Description

Vérifier que le domaine est bien configuré

---

### Flow

1. Fetch :

```
https://domain/.well-known/did.json
```

2. Vérifier accessibilité HTTPS
3. Vérifier que le DID correspond
4. Vérifier la clé publique
5. Marquer issuer comme verified

---

## GET /issuers/me

### Description

Récupérer les infos issuer

---

### Flow

1. Auth JWT
2. Retourner domain + did + status

---

# 🎓 8. Credential Module

---

## POST /credentials/issue

### Description

Créer un diplôme numérique (VC)

### Input

```
student_name
degree
```

---

### Flow

1. Authentifier user
2. Vérifier issuer.is_verified = true ❗
3. Récupérer DID issuer
4. Construire VC (W3C compliant)
5. Signer avec clé privée
6. Sauvegarder VC
7. Générer QR code
8. Retourner credential

---

## Exemple VC généré

```
{
  "@context": ["https://www.w3.org/2018/credentials/v1"],
  "type": ["VerifiableCredential", "DegreeCredential"],
  "issuer": "did:web:escae.bj",
  "issuanceDate": "2026-01-01T00:00:00Z",
  "credentialSubject": {
    "name": "John Doe",
    "degree": "Licence Informatique"
  },
  "proof": {
    "type": "Ed25519Signature2020"
  }
}
```

---

## GET /credentials/:id

### Flow

1. Vérifier existence
2. Retourner VC

---

# 🔍 9. Verification Module

---

## GET /verify/:id

### Description

Vérification publique via QR code

---

### Flow complet (IMPORTANT)

1. Récupérer credential en DB
2. Extraire issuer DID :

```
did:web:escae.bj
```

3. Résoudre DID → fetch :

```
https://escae.bj/.well-known/did.json
```

4. Extraire clé publique
5. Vérifier signature VC
6. Vérifier intégrité
7. Retourner résultat

---

### Output

```
{
  "valid": true,
  "issuer": "escae.bj",
  "student": "John Doe",
  "degree": "Licence Informatique"
}
```

---

## POST /verify

### Description

Vérification via VC brut

---

### Flow

1. Extraire issuer DID
2. Résoudre DID via HTTPS
3. Vérifier signature
4. Retourner résultat

---

# 🔗 10. QR Code Flow

## Génération

```
https://api.app.com/verify/{credentialId}
```

---

## Utilisation

1. Scanner QR
2. Ouvre page publique
3. Backend appelle /verify/:id
4. Vérifie via did:web
5. Affiche résultat

---

# 🧩 11. Modules backend

## 📦 Issuer Service

* registerDomain()
* generateDidDocument()
* verifyDomain()

---

## 📦 Credential Service

* issueCredential()
* getCredential()
* generateQRCode()

---

## 📦 Verification Service

* resolveDidWeb()
* fetchDidDocument()
* verifyCredential()

---

# 🔐 12. Sécurité

* chiffrement des clés privées
* HTTPS obligatoire
* validation domaine stricte
* JWT sécurisé
* rate limiting

---

# ⚠️ 13. Règles critiques (did:web)

❗ Le domaine DOIT exposer :

```
https://domain/.well-known/did.json
```

❗ Le DID DOIT correspondre exactement au domaine

❗ Toute modification du did.json invalide les signatures

---

# 🚀 14. Roadmap technique

## Phase 1

* Auth
* Register domain
* Génération did.json

---

## Phase 2

* Vérification domaine
* Émission VC

---

## Phase 3

* QR Code
* Vérification publique

---

# ⚠️ 15. Limitations MVP

* dépendance au domaine
* configuration manuelle `.well-known`
* pas encore de wallet

---

# 🔮 16. Évolutions futures

* auto-hosted did.json
* multi-domain issuers
* wallet étudiant
* API entreprises
* intégration mobile

---

# ✅ 17. Résumé

✔ Identité basée sur domaine réel
✔ Vérification via HTTPS (standard did:web)
✔ Compatible W3C
✔ Adapté au contexte Bénin

---
