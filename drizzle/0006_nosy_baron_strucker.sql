CREATE TABLE "hunt_skips" (
	"user_id" text NOT NULL,
	"project_id" integer NOT NULL,
	CONSTRAINT "hunt_skips_user_id_project_id_pk" PRIMARY KEY("user_id","project_id")
);
--> statement-breakpoint
CREATE TABLE "suggestions" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "suggestions_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"hunter_id" text NOT NULL,
	"project_id" integer NOT NULL,
	"see_text" text NOT NULL,
	"fix_text" text NOT NULL,
	"helpful_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "hunt_credit" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "hunt_skips" ADD CONSTRAINT "hunt_skips_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hunt_skips" ADD CONSTRAINT "hunt_skips_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "suggestions" ADD CONSTRAINT "suggestions_hunter_id_users_id_fk" FOREIGN KEY ("hunter_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "suggestions" ADD CONSTRAINT "suggestions_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "one_hunt_per_pair" ON "suggestions" USING btree ("hunter_id","project_id");--> statement-breakpoint
CREATE INDEX "suggestions_project_idx" ON "suggestions" USING btree ("project_id");--> statement-breakpoint
CREATE INDEX "suggestions_hunter_idx" ON "suggestions" USING btree ("hunter_id","created_at");--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "hunt_credit_not_negative" CHECK ("users"."hunt_credit" >= 0);