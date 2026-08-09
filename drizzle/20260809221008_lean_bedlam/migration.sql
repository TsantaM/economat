CREATE TABLE "transactions" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"type" text NOT NULL,
	"category" text NOT NULL,
	"label" text NOT NULL,
	"amount_minor" integer NOT NULL,
	"currency" text NOT NULL,
	"date" date NOT NULL,
	"note" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "transactions_userId_idx" ON "transactions" ("user_id");--> statement-breakpoint
CREATE INDEX "transactions_userId_date_idx" ON "transactions" ("user_id","date");--> statement-breakpoint
CREATE INDEX "transactions_userId_type_idx" ON "transactions" ("user_id","type");--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;