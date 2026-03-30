import React from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Chrome, Github, User } from "lucide-react";
import { signIn } from "@/auth";
import { demoLoginMessage, enabledAuthProviders } from "@/auth.config";

const providerIcons = {
  github: Github,
  google: Chrome,
  demo: User,
};

async function handleProviderSignIn(formData: FormData) {
  "use server";

  const providerId = formData.get("provider");

  if (typeof providerId !== "string") return;

  await signIn(providerId, { redirectTo: "/dashboard" });
}

const SignInFormClient = () => {
  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold text-center">
          Sign In
        </CardTitle>
        <CardDescription className="text-center">
          Choose your preferred sign-in method
        </CardDescription>
      </CardHeader>

      <CardContent className="grid gap-4">
        {enabledAuthProviders.length > 0 ? (
          enabledAuthProviders.map((provider) => {
            const Icon = providerIcons[provider.id];

            return (
              <form key={provider.id} action={handleProviderSignIn}>
                <input type="hidden" name="provider" value={provider.id} />
                <Button type="submit" variant={"outline"} className="w-full">
                  <Icon className="mr-2 h-4 w-4" />
                  <span>
                    {provider.kind === "demo"
                      ? `Continue as ${provider.label}`
                      : `Sign in with ${provider.label}`}
                  </span>
                </Button>
              </form>
            );
          })
        ) : (
          <div className="rounded-lg border border-dashed p-4 text-sm text-gray-500 dark:text-gray-400">
            <p>No sign-in methods are ready yet.</p>
            <p className="mt-2">
              Add GitHub or Google credentials in <code>.env.local</code>.
            </p>
            {demoLoginMessage ? <p className="mt-2">{demoLoginMessage}</p> : null}
          </div>
        )}
      </CardContent>

      <CardFooter>
        <p className="text-sm text-center text-gray-500 dark:text-gray-400 w-full">
          By signing in, you agree to our{" "}
          <a href="#" className="underline hover:text-primary">
            Terms of Service
          </a>{" "}
          and{" "}
          <a href="#" className="underline hover:text-primary">
            Privacy Policy
          </a>
          .
        </p>
      </CardFooter>
    </Card>
  );
};

export default SignInFormClient;
