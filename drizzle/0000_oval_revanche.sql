CREATE TABLE "hackatime_connections" (
	"user_id" text PRIMARY KEY NOT NULL,
	"hackatime_user_id" text NOT NULL,
	"encrypted_token" text NOT NULL,
	"linked_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hour_snapshots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" integer NOT NULL,
	"kind" text NOT NULL,
	"hackatime_user_id" text NOT NULL,
	"cutoff_at" timestamp with time zone NOT NULL,
	"taken_at" timestamp with time zone DEFAULT now() NOT NULL,
	"total_seconds" integer NOT NULL,
	"breakdown" jsonb NOT NULL,
	CONSTRAINT "hour_snapshots_kind_check" CHECK ("hour_snapshots"."kind" in ('first','final'))
);
--> statement-breakpoint
CREATE TABLE "project_hackatime_projects" (
	"project_id" integer NOT NULL,
	"owner_id" text NOT NULL,
	"hackatime_project" text NOT NULL,
	CONSTRAINT "project_hackatime_projects_project_id_hackatime_project_pk" PRIMARY KEY("project_id","hackatime_project")
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "projects_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"owner_id" text NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"repo_url" text NOT NULL,
	"demo_url" text NOT NULL,
	"screenshot_url" text,
	"technical_features" text,
	"status" text DEFAULT 'building' NOT NULL,
	"review_stage" text,
	"review_reason" text,
	"is_duplicate_repo" boolean DEFAULT false NOT NULL,
	"duplicate_justification" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"submitted_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "projects_status_check" CHECK ("projects"."status" in ('building','first_review','needs_changes','hunting','upgrading','final_review','approved','rejected'))
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"first_name" text,
	"last_name" text,
	"email" text,
	"slack_id" text,
	"birthday" date,
	"address_line_1" text,
	"address_line_2" text,
	"city" text,
	"state" text,
	"country" text,
	"zip" text,
	"role" text DEFAULT 'user' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_login_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "hackatime_connections" ADD CONSTRAINT "hackatime_connections_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hour_snapshots" ADD CONSTRAINT "hour_snapshots_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_hackatime_projects" ADD CONSTRAINT "project_hackatime_projects_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_hackatime_projects" ADD CONSTRAINT "project_hackatime_projects_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "hackatime_user_unique" ON "hackatime_connections" USING btree ("hackatime_user_id");--> statement-breakpoint
CREATE INDEX "hour_snapshots_project_idx" ON "hour_snapshots" USING btree ("project_id");--> statement-breakpoint
CREATE UNIQUE INDEX "one_hackatime_project_per_owner" ON "project_hackatime_projects" USING btree ("owner_id","hackatime_project");--> statement-breakpoint
CREATE INDEX "projects_owner_idx" ON "projects" USING btree ("owner_id");--> statement-breakpoint
CREATE INDEX "projects_repo_url_idx" ON "projects" USING btree ("repo_url");