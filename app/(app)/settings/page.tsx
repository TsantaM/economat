import type { Metadata } from "next";

import { CurrencyPreferenceForm } from "@/components/settings/currency-preference-form";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireAppUser } from "@/lib/require-app-user";
import { getUserPreferredCurrency } from "@/lib/user-preferences";

export const metadata: Metadata = {
  title: "Account settings | Economat",
  description: "Manage your Economat account settings.",
};

function getInitials(name: string, email: string) {
  const source = name.trim() || email.trim();
  const parts = source.split(/\s+/).filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0]![0]}${parts[1]![0]}`.toUpperCase();
  }

  return source.slice(0, 2).toUpperCase() || "?";
}

export default async function SettingsPage() {
  const user = await requireAppUser();
  const preferredCurrency = await getUserPreferredCurrency(user.id);

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 p-4 sm:p-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Account settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your profile and account currency.
        </p>
      </div>

      <Card size="sm">
        <CardHeader className="flex-row items-center gap-4">
          <Avatar size="lg">
            {user.image ? (
              <AvatarImage src={user.image} alt={user.name || user.email} />
            ) : null}
            <AvatarFallback>
              {getInitials(user.name, user.email)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 space-y-0.5">
            <CardTitle className="truncate">
              {user.name || "Unnamed user"}
            </CardTitle>
            <CardDescription className="truncate">{user.email}</CardDescription>
          </div>
        </CardHeader>
      </Card>

      <CurrencyPreferenceForm initialCurrency={preferredCurrency} />
    </main>
  );
}
