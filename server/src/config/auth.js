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
        },
        redirect({url, baseUrl}) {
            const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
            if (url.startsWith(clientUrl)){
                return url;
            }
            if (url.startsWith('/')){
                return `${clientUrl}${url}`;
            }
            return clientUrl;
        }
    }
}
