CREATE TABLE "user_preferences" (
	"user_id" text PRIMARY KEY,
	"preferred_currency" text DEFAULT 'MGA' NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;