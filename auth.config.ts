import GitHub from "next-auth/providers/github"
import Google from "next-auth/providers/google"
import type { NextAuthConfig } from "next-auth"

const providers: NonNullable<NextAuthConfig["providers"]> = [];

export type EnabledAuthProvider = {
  id: "github" | "google" | "demo";
  kind: "oauth" | "demo";
  label: string;
};

export const enabledAuthProviders: EnabledAuthProvider[] = [];

export const isDemoLoginAllowed =
  process.env.NODE_ENV !== "production" ||
  process.env.AUTH_ENABLE_DEMO === "true";

export const isDemoLoginReady =
  isDemoLoginAllowed && Boolean(process.env.DATABASE_URL);

export const demoLoginMessage = !isDemoLoginAllowed
  ? "Demo login is disabled in this environment."
  : !process.env.DATABASE_URL
    ? "Demo login needs DATABASE_URL in .env.local because this app stores user projects in MongoDB."
    : null;

if (process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET) {
  providers.push(
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
    }),
  );

  enabledAuthProviders.push({
    id: "github",
    kind: "oauth",
    label: "GitHub",
  });
}

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  );

  enabledAuthProviders.push({
    id: "google",
    kind: "oauth",
    label: "Google",
  });
}

if (isDemoLoginReady) {
  enabledAuthProviders.push({
    id: "demo",
    kind: "demo",
    label: "Demo User",
  });
}

const authConfig = {
  // Keep local development running even before a real AUTH_SECRET is set.
  secret:
    process.env.AUTH_SECRET ??
    (process.env.NODE_ENV === "production"
      ? undefined
      : "vibecode-local-dev-secret"),
  providers,
} satisfies NextAuthConfig;

export default authConfig;
