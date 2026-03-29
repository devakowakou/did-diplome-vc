import { Router } from 'express'
import * as credentialController from './credential.controller.js'

const router = Router()

router.get('/health', credentialController.moduleHealth)

export default router
