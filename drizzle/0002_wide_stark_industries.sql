ALTER TABLE "users" ADD COLUMN "verification_status" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "ysws_eligible" boolean;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "personal_linked_at" timestamp with time zone;