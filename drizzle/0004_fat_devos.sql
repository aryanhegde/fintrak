CREATE TABLE "bill_schedule_occurrences" (
	"id" text PRIMARY KEY NOT NULL,
	"schedule_id" text NOT NULL,
	"occurrence_date" timestamp NOT NULL,
	"payee" text NOT NULL,
	"amount" integer NOT NULL,
	"account_id" text NOT NULL,
	"category_id" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"transaction_id" text,
	CONSTRAINT "bill_schedule_occurrences_amount_positive" CHECK ("bill_schedule_occurrences"."amount" > 0),
	CONSTRAINT "bill_schedule_occurrences_status_valid" CHECK ("bill_schedule_occurrences"."status" IN ('pending', 'saved', 'skipped'))
);
--> statement-breakpoint
CREATE TABLE "bill_schedules" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"payee" text NOT NULL,
	"amount" integer NOT NULL,
	"account_id" text NOT NULL,
	"category_id" text,
	"cadence" text NOT NULL,
	"next_due_date" timestamp NOT NULL,
	"anchor_month" integer NOT NULL,
	"anchor_day" integer NOT NULL,
	"paused_at" timestamp,
	"deleted_at" timestamp,
	CONSTRAINT "bill_schedules_amount_positive" CHECK ("bill_schedules"."amount" > 0),
	CONSTRAINT "bill_schedules_anchor_month_valid" CHECK ("bill_schedules"."anchor_month" BETWEEN 1 AND 12),
	CONSTRAINT "bill_schedules_anchor_day_valid" CHECK ("bill_schedules"."anchor_day" BETWEEN 1 AND 31),
	CONSTRAINT "bill_schedules_cadence_valid" CHECK ("bill_schedules"."cadence" IN ('weekly', 'biweekly', 'monthly', 'yearly'))
);
--> statement-breakpoint
ALTER TABLE "bill_schedule_occurrences" ADD CONSTRAINT "bill_schedule_occurrences_schedule_id_bill_schedules_id_fk" FOREIGN KEY ("schedule_id") REFERENCES "public"."bill_schedules"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bill_schedule_occurrences" ADD CONSTRAINT "bill_schedule_occurrences_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bill_schedule_occurrences" ADD CONSTRAINT "bill_schedule_occurrences_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bill_schedule_occurrences" ADD CONSTRAINT "bill_schedule_occurrences_transaction_id_transactions_id_fk" FOREIGN KEY ("transaction_id") REFERENCES "public"."transactions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bill_schedules" ADD CONSTRAINT "bill_schedules_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bill_schedules" ADD CONSTRAINT "bill_schedules_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "bill_schedule_occurrences_unique_schedule_date" ON "bill_schedule_occurrences" USING btree ("schedule_id","occurrence_date");--> statement-breakpoint
CREATE INDEX "bill_schedule_occurrences_status_idx" ON "bill_schedule_occurrences" USING btree ("status","occurrence_date");--> statement-breakpoint
CREATE INDEX "bill_schedules_user_active_idx" ON "bill_schedules" USING btree ("user_id","deleted_at","paused_at","next_due_date");