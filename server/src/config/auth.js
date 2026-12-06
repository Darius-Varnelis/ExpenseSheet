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
                session.user.id = user.id;  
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
    },
    events: {
        async signIn({user,profile}) {
            if (user?.id && profile?.picture  && profile.picture !== user.image){
                await prisma.user.update({where: {id: user.id},
                    data: {image: profile.picture}}
                )
            }
        }
    }
}
