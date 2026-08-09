import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";

export function LoginForm() {
  return (
    <Card className="w-full max-w-sm shadow-sm">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-semibold tracking-tight">
          Economat
        </CardTitle>
        <CardDescription>
          Sign in to access your workspace.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <Separator />
        <GoogleSignInButton callbackURL="/dashboard" />
      </CardContent>

      <CardFooter className="justify-center">
        <p className="text-center text-xs text-muted-foreground">
          By continuing, you agree to the terms of use.
        </p>
      </CardFooter>
    </Card>
  );
}
