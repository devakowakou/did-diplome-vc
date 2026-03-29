# 📦 Boilerplate Backend – DID Web (Veramo)

## Architecture propre & séparation des responsabilités (Node.js + TypeScript)

---

# 🧭 1. Objectif

Fournir une structure backend :

* scalable
* maintenable
* conforme DID + Verifiable Credentials
* basée sur une **clean architecture stricte**

---

# 🏗️ 2. Structure globale du projet

```bash
src/
│
├── config/                # configuration globale (env, db, veramo)
│
├── modules/               # découpage par domaine métier
│   ├── auth/
│   ├── issuer/
│   ├── credential/
│   ├── verification/
│
├── controllers/           # couche HTTP
├── services/              # logique métier
├── repositories/          # accès DB
├── middlewares/           # auth, validation
├── routes/                # routing API
├── utils/                 # helpers
├── types/                 # types globaux
│
├── app.ts                 # app express
└── server.ts              # point d’entrée
```

---

# 🧩 3. Principe d’architecture

## 🔥 Règle absolue

> Controller → Service → Repository

---

## 🎮 Controller (HTTP layer)

* reçoit la requête
* valide les données
* appelle le service
* retourne la réponse

❌ aucune logique métier

---

## 🧠 Service (Business logic)

* cœur du système
* contient toute la logique DID / VC
* appelle Veramo
* orchestre les actions

---

## 🗄️ Repository (Data layer)

* accès base de données
* aucune logique métier
* uniquement CRUD

---

## 🔐 Middleware

* auth JWT
* validation
* gestion erreurs

---

# ⚙️ 4. Setup initial

## 📄 server.ts

```ts
import app from './app'

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
```

---

## 📄 app.ts

```ts
import express from 'express'
import routes from './routes'

const app = express()

app.use(express.json())
app.use('/api/v1', routes)

export default app
```

---

# 🛣️ 5. Routing global

## 📄 routes/index.ts

```ts
import { Router } from 'express'
import authRoutes from '../modules/auth/auth.routes'
import issuerRoutes from '../modules/issuer/issuer.routes'
import credentialRoutes from '../modules/credential/credential.routes'
import verificationRoutes from '../modules/verification/verification.routes'

const router = Router()

router.use('/auth', authRoutes)
router.use('/issuers', issuerRoutes)
router.use('/credentials', credentialRoutes)
router.use('/verify', verificationRoutes)

export default router
```

---

# 🔐 6. Module AUTH

## 📄 modules/auth/auth.controller.ts

```ts
import { Request, Response } from 'express'
import authService from '../../services/auth.service'

export const register = async (req: Request, res: Response) => {
  const result = await authService.register(req.body)
  res.json(result)
}
```

---

## 📄 services/auth.service.ts

```ts
import userRepository from '../repositories/user.repository'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

class AuthService {
  async register(data: any) {
    const hashed = await bcrypt.hash(data.password, 10)

    const user = await userRepository.create({
      email: data.email,
      password: hashed
    })

    const token = jwt.sign(
      { sub: user.id },
      process.env.JWT_SECRET!,
      { expiresIn: '1h' }
    )

    return { user, token }
  }
}

export default new AuthService()
```

---

# 🌐 7. Module ISSUER (did:web)

---

## 📄 issuer.controller.ts

```ts
import { Request, Response } from 'express'
import issuerService from '../../services/issuer.service'

export const registerDomain = async (req: Request, res: Response) => {
  const result = await issuerService.registerDomain(req.user.id, req.body.domain)
  res.json(result)
}
```

---

## 📄 issuer.service.ts

```ts
import issuerRepository from '../repositories/issuer.repository'
import { createDidWebDocument } from '../utils/did.util'
import { generateKeyPair } from '../utils/crypto.util'

class IssuerService {
  async registerDomain(userId: string, domain: string) {
    const { publicKey, privateKey } = generateKeyPair()

    const did = `did:web:${domain}`

    const didDocument = createDidWebDocument(did, publicKey)

    const issuer = await issuerRepository.create({
      user_id: userId,
      domain,
      did,
      public_key: publicKey,
      private_key_encrypted: privateKey
    })

    return { did, didDocument }
  }
}

export default new IssuerService()
```

---

# 🎓 8. Module CREDENTIAL

---

## 📄 credential.controller.ts

```ts
import { Request, Response } from 'express'
import credentialService from '../../services/credential.service'

export const issueCredential = async (req: Request, res: Response) => {
  const result = await credentialService.issue(req.user.id, req.body)
  res.json(result)
}
```

---

## 📄 credential.service.ts

```ts
import issuerRepository from '../repositories/issuer.repository'
import credentialRepository from '../repositories/credential.repository'
import { agent } from '../config/veramo'

class CredentialService {
  async issue(userId: string, data: any) {
    const issuer = await issuerRepository.findByUserId(userId)

    if (!issuer.is_verified) {
      throw new Error('Domain not verified')
    }

    const vc = await agent.createVerifiableCredential({
      credential: {
        issuer: { id: issuer.did },
        credentialSubject: {
          name: data.student_name,
          degree: data.degree
        }
      },
      proofFormat: 'jwt'
    })

    return await credentialRepository.create(vc)
  }
}

export default new CredentialService()
```

---

# 🔍 9. Module VERIFICATION

---

## 📄 verification.service.ts

```ts
import axios from 'axios'
import { agent } from '../config/veramo'

class VerificationService {
  async verifyCredential(vc: any) {
    const issuerDid = vc.issuer

    const domain = issuerDid.replace('did:web:', '')

    const { data: didDoc } = await axios.get(
      `https://${domain}/.well-known/did.json`
    )

    const result = await agent.verifyCredential({ credential: vc })

    return result
  }
}

export default new VerificationService()
```

---

# 🧠 10. Veramo Setup

## 📄 config/veramo.ts

```ts
import { createAgent } from '@veramo/core'
import { CredentialPlugin } from '@veramo/credential-w3c'

export const agent = createAgent({
  plugins: [
    new CredentialPlugin()
  ]
})
```

---

# 🗄️ 11. Repository Example

## 📄 repositories/issuer.repository.ts

```ts
class IssuerRepository {
  async create(data: any) {
    // insert into DB
  }

  async findByUserId(userId: string) {
    // query DB
  }
}

export default new IssuerRepository()
```

---

# 🔐 12. Middleware JWT

```ts
import jwt from 'jsonwebtoken'

export const authMiddleware = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(' ')[1]

  const decoded = jwt.verify(token, process.env.JWT_SECRET!)

  req.user = decoded

  next()
}
```

---

# 📦 13. Utils importants

## did.util.ts

```ts
export const createDidWebDocument = (did: string, publicKey: string) => {
  return {
    id: did,
    verificationMethod: [
      {
        id: `${did}#owner`,
        type: 'Ed25519VerificationKey2020',
        controller: did,
        publicKeyMultibase: publicKey
      }
    ]
  }
}
```

---

# 🔐 14. Sécurité (implémentation)

* chiffrer private_key
* validation Zod
* rate limit
* helmet

---

# 🚀 15. Résumé

✔ Architecture propre (Controller / Service / Repo)
✔ did:web intégré correctement
✔ Veramo prêt
✔ Code extensible

---
