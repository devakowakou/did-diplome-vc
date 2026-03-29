import { Router } from 'express'
import * as issuerController from './issuer.controller.js'

const router = Router()

router.get('/health', issuerController.moduleHealth)

export default router
