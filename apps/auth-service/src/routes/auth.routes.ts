import {Router} from 'express'
import { validateBody } from 'shared'
import { registerSchema } from '../schemas/auth.schema'
import * as authController from '../controllers/auth.controllers'

const router = Router()

router.post('/register' , validateBody(registerSchema), authController.register)