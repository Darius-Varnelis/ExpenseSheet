import {getSession} from "@auth/express"
import {authConfig} from "../config/auth.js"

export async function requireAuth(req,res,next){
    try{
        const session = await getSession(req, authConfig);
        if (!session?.user){
            return res.status(401).json({ 
                error: 'Unauthorized' })}
        req.user = session.user;
        next()
        
    }
    catch(error){
        next(error);
    }
}