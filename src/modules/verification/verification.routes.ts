import { Router } from 'express'
import * as verificationController from './verification.controller.js'

const router = Router()

router.get('/health', verificationController.moduleHealth)

export default router
