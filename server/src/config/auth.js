import {PrismaAdapter} from "@auth/prisma-adapter";
import {prisma} from "../lib/prisma.js";
import Google from "@auth/express/providers/google";
export const authConfig = {
    adapter: PrismaAdapter(prisma),
    providers: [Google],
    trustHost: true,
    callbacks: {
        session({session, user}){
            if (session.user){
                user.id = session.user.id;  
            }
            return session;
        }
    }
}
