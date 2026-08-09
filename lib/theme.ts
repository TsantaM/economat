export const THEME_COOKIE = "economat-theme";
export const THEME_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

export type Theme = "light" | "dark";

/**
 * Interprète la valeur du cookie de thème.
 * Toute valeur autre que `"dark"` est traitée comme light.
 */
export function parseTheme(value: string | undefined): Theme {
  return value === "dark" ? "dark" : "light";
}

/**
 * Construit la chaîne `Set-Cookie` pour persister le thème (1 an).
 */
export function themeCookieValue(theme: Theme): string {
  return `${THEME_COOKIE}=${theme}; path=/; max-age=${THEME_MAX_AGE}; SameSite=Lax`;
}
