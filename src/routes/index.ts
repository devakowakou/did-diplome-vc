import { Router } from 'express'
import authRoutes from '../modules/auth/auth.routes.js'
import issuerRoutes from '../modules/issuer/issuer.routes.js'
import credentialRoutes from '../modules/credential/credential.routes.js'
import verificationRoutes from '../modules/verification/verification.routes.js'

const router = Router()

router.use('/auth', authRoutes)
router.use('/issuers', issuerRoutes)
router.use('/credentials', credentialRoutes)
router.use('/verify', verificationRoutes)

export default router
