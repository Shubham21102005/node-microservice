//role based access control

import { UserRole } from "shared"

export type RbacRule = {
    method: string
    path: string
    role: UserRole[]
}

export const publicRoutes = [
    {
        method: 'POST', path: '/auth/login'
    },{
        method: 'POST', path: '/auth/register'
    }

] as const 


const rbacRules : RbacRule[] = [
    {
        method: 'GET', path: '/auth/me', role: ['USER', 'ADMIN']
    }
]

function matchPath(pattern : string , actual: string ): boolean {

    if(pattern === actual ) {
        return true
    }

    const patternParts = pattern.split('/')
    const actualParts = actual.split('/')

    if(patternParts.length !== actualParts.length){
        return false
    }

    return patternParts.every(
        (part,index)=>  part.startsWith(":") || part === actualParts[index]
    )

}


export function isPublicRoute(method: string, path: string): boolean{
    return publicRoutes.some(
        (route)=> route.method === method && matchPath(route.path, path)
    )
}

export function getAllowedRoles(
    method: string,
    path: string,
): UserRole[] | null {
    const rule = rbacRules.find(
        (currentItem)=> currentItem.method === method &&
        matchPath(currentItem.path , path)
    )
    return rule?.role ?? null
}