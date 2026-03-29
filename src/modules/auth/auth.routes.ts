import { Router } from 'express'
import * as authController from './auth.controller.js'

const router = Router()

router.get('/health', authController.moduleHealth)

export default router
