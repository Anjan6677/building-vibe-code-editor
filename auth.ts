import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import Credentials from "next-auth/providers/credentials"

import authConfig, { isDemoLoginReady } from "./auth.config"
import { db } from "./lib/db";
import { getUserById } from "./modules/auth/actions";

const DEMO_USER_EMAIL = "demo@vibecode.local";
const DEMO_USER_NAME = "Demo User";
const DEMO_USER_IMAGE =
  "https://api.dicebear.com/9.x/shapes/svg?seed=VibeCode%20Demo";

const demoProvider = Credentials({
  id: "demo",
  name: "Demo Login",
  credentials: {},
  async authorize() {
    if (!isDemoLoginReady) {
      return null;
    }

    const demoUser = await db.user.upsert({
      where: { email: DEMO_USER_EMAIL },
      update: {
        name: DEMO_USER_NAME,
        image: DEMO_USER_IMAGE,
      },
      create: {
        email: DEMO_USER_EMAIL,
        name: DEMO_USER_NAME,
        image: DEMO_USER_IMAGE,
      },
    });

    return {
      id: demoUser.id,
      email: demoUser.email,
      name: demoUser.name,
      image: demoUser.image,
      role: demoUser.role,
    };
  },
});

export const { auth, handlers, signIn, signOut } = NextAuth({
  callbacks: {
    /**
     * Handle user creation and account linking after a successful sign-in
     */
    async signIn({ user, account }) {
      if (!user || !account) return false;

      // Check if the user already exists
      const existingUser = await db.user.findUnique({
        where: { email: user.email! },
      });

      // If user does not exist, create a new one
      if (!existingUser) {
        const newUser = await db.user.create({
          data: {
            email: user.email!,
            name: user.name,
            image: user.image,
           
            accounts: {
              // @ts-ignore
              create: {
                type: account.type,
                provider: account.provider,
                providerAccountId: account.providerAccountId,
                refreshToken: account.refresh_token,
                accessToken: account.access_token,
                expiresAt: account.expires_at,
                tokenType: account.token_type,
                scope: account.scope,
                idToken: account.id_token,
                sessionState: account.session_state,
              },
            },
          },
        });

        if (!newUser) return false; // Return false if user creation fails
      } else {
        // Link the account if user exists
        const existingAccount = await db.account.findUnique({
          where: {
            provider_providerAccountId: {
              provider: account.provider,
              providerAccountId: account.providerAccountId,
            },
          },
        });

        // If the account does not exist, create it
        if (!existingAccount) {
          await db.account.create({
            data: {
              userId: existingUser.id,
              type: account.type,
              provider: account.provider,
              providerAccountId: account.providerAccountId,
              refreshToken: account.refresh_token,
              accessToken: account.access_token,
              expiresAt: account.expires_at,
              tokenType: account.token_type,
              scope: account.scope,
              idToken: account.id_token,
              // @ts-ignore
              sessionState: account.session_state,
            },
          });
        }
      }

      return true;
    },

    async jwt({ token, user, account }) {
      if(!token.sub) return token;
      const existingUser = await getUserById(token.sub)

      if(!existingUser) return token;

      token.name = existingUser.name;
      token.email = existingUser.email;
      token.role = existingUser.role;

      return token;
    },

    async session({ session, token }) {
      // Attach the user ID from the token to the session
    if(token.sub  && session.user){
      session.user.id = token.sub
    } 

    if(token.sub && session.user){
      session.user.role = token.role
    }

    return session;
    },
  },
  adapter: PrismaAdapter(db),
  session: { strategy: "jwt" },
  ...authConfig,
  providers: [...(authConfig.providers ?? []), demoProvider],
})
