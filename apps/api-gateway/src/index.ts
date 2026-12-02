import {config} from 'dotenv'
import {resolve} from 'node:path'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { AppError, errorHandler, httpLogger, logger, successResponse } from 'shared'
import { createProxyMiddleware } from 'http-proxy-middleware'
import { gatewayAuth } from './middleware/gatewayAuth'


config({path: resolve(process.cwd(), '.env')})
config({path: resolve(process.cwd(), '../../.env')})

const PORT = process.env.API_GATEWAY_PORT || process.env.PORT || 3002
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:3001'


const app = express()



app.use(helmet()) //secures default https errors
app.use(cors())
app.use(rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
	limit: 100, 
	standardHeaders: 'draft-8', 
	legacyHeaders: false,
}))
app.use(httpLogger)

app.get('/health', (req,res)=>{
    successResponse(res, {service: 'api-gateway'})
})

//proxy

app.use('/auth',
    gatewayAuth,
    createProxyMiddleware({
        target: AUTH_SERVICE_URL,
        changeOrigin: true,
        pathRewrite: {'^/': '/auth/'},
    })
)

app.use((req, res, next)=>{
    next(new AppError(404, "Route not found"))
})

app.use(errorHandler)

app.listen(PORT, () => {
    logger.info(`API gateway is running on port ${PORT}`)
})