import type {Request,Response, NextFunction} from 'express'
import { AppError } from '../errors/AppError'


export function requireGatewaySecret(
    req: Request,
    res: Response,
    next: NextFunction
){
    const expected = process.env.GATEWAY_SECRET
    if(!expected){
        return next(new AppError(500, 'Gateway secret not preseny'))

    }

    const incoming = req.header('x-gateway-secret')
    if(!incoming || incoming !== expected){
        return next(new AppError(403, "forbidden"))
    }
    next()
}