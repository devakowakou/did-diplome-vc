# 📘 Bonnes pratiques – Backend DID (did:web) & Verifiable Credentials

---

# 🧭 1. Objectif

Garantir :

* conformité aux standards W3C
* sécurité des identités
* code maintenable et scalable
* interopérabilité des credentials

---

# 🌐 2. Standards à respecter

## 🔗 DID Method

* did:web uniquement
* format strict :

```
did:web:domain.com
```

---

## 📄 Résolution DID

Toujours résoudre via HTTPS :

```
https://domain.com/.well-known/did.json
```

---

## ⚠️ Règles critiques

* HTTPS obligatoire
* domaine valide et contrôlé
* correspondance exacte DID ↔ domain

---

# 🎓 3. Verifiable Credentials (W3C)

## 📌 Structure obligatoire

```json
{
  "@context": ["https://www.w3.org/2018/credentials/v1"],
  "type": ["VerifiableCredential"],
  "issuer": "did:web:domain.com",
  "issuanceDate": "ISO_DATE",
  "credentialSubject": {},
  "proof": {}
}
```

---

## ✔ Bonnes pratiques VC

* ne jamais modifier après signature
* inclure uniquement les données nécessaires
* utiliser des types explicites
* versionner les schémas

---

## ❌ À éviter

* ajouter des champs non standard inutiles
* stocker des données sensibles non nécessaires

---

# 🔐 4. Gestion des clés (CRITIQUE)

## 🔑 Clé privée

* stockée chiffrée (AES-256)
* jamais exposée
* accès via service sécurisé uniquement

---

## 🌍 Clé publique

* exposée dans did.json
* jamais modifiée sans rotation

---

## 🔄 Rotation des clés

* prévoir un système de rotation
* garder les anciennes clés pour vérification

---

# 🏗️ 5. Architecture (Clean Architecture)

## 📂 Structure

```
src/
 ├── modules/
 │    ├── auth/
 │    ├── issuer/
 │    ├── credential/
 │    ├── verification/
 │
 ├── controllers/
 ├── services/
 ├── repositories/
 ├── middlewares/
 ├── utils/
```

---

# 🧩 6. Séparation des responsabilités

## 🎮 Controller

* gère HTTP uniquement
* validation input
* appelle service

---

## 🧠 Service

* logique métier
* orchestration Veramo
* indépendant du HTTP

---

## 🗄️ Repository

* accès base de données
* aucune logique métier

---

## 🔐 Middleware

* auth JWT
* validation
* logging

---

# ⚙️ 7. Bonnes pratiques de code

## 📛 Naming

✔

```ts
issuerDomain
credentialId
verifyCredentialSignature
```

❌

```ts
data
x
tmp
```

---

## ✂️ Fonctions

* max 30 lignes
* une responsabilité

---

## 📦 Fichiers

* max 300 lignes
* modularisation obligatoire

---

## 🔁 DRY

* factoriser validation, erreurs, utils

---

# 🔐 8. Sécurité

## 🔒 API

* validation stricte (Zod/Joi)
* rate limiting
* protection injection SQL

---

## 🔑 JWT

* expiration obligatoire
* payload minimal
* secret sécurisé

---

## 🌐 did:web sécurité

* vérifier HTTPS
* vérifier intégrité du did.json
* timeout sur fetch externe

---

# 🔍 9. Vérification des credentials

Toujours :

1. extraire DID
2. résoudre DID via HTTPS
3. récupérer clé publique
4. vérifier signature
5. vérifier intégrité

---

# ⚠️ 10. Gestion des erreurs

## Format standard

```json
{
  "error": "Invalid credential",
  "code": 400
}
```

---

## Bonnes pratiques

* erreurs métier claires
* pas de stack trace exposée
* logs côté serveur

---

# 🚀 11. Performance

* index DB sur credential_id
* cache DID Document (Redis possible)
* timeout sur appels externes

---

# 🧪 12. Tests

* tests unitaires services
* tests intégration API
* mock résolution DID

---

# 🔄 13. Versioning API

```
/api/v1/
```

---

# ✅ 14. Résumé

✔ Respect strict du standard did:web
✔ Architecture propre et modulaire
✔ Sécurité forte (clés + JWT)
✔ Code maintenable et évolutif

---
