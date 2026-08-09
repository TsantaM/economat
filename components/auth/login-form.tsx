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
          Connectez-vous pour accéder à votre espace.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <Separator />
        <GoogleSignInButton callbackURL="/" />
      </CardContent>

      <CardFooter className="justify-center">
        <p className="text-center text-xs text-muted-foreground">
          En continuant, vous acceptez les conditions d&apos;utilisation.
        </p>
      </CardFooter>
    </Card>
  );
}
