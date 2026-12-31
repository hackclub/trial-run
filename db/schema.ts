import { sql } from "drizzle-orm";
import {
    boolean,
    check,
    date,
    index,
    integer,
    jsonb,
    pgTable,
    primaryKey,
    text,
    timestamp,
    uniqueIndex,
    uuid,
} from "drizzle-orm/pg-core";

const utc = (name: string) => timestamp(name, { withTimezone: true });

export const projectStatuses = [
    "building",
    "first_review",
    "needs_changes",
    "hunting",
    "upgrading",
    "final_review",
    "approved",
    "rejected",
] as const;
export type ProjectStatus = (typeof projectStatuses)[number];

export const users = pgTable("users", {
    id: text("id").primaryKey(),
    firstName: text("first_name"),
    lastName: text("last_name"),
    email: text("email"),
    role: text("role").notNull().default("user"),
    slackId: text("slack_id"),
    verificationStatus: text("verification_status"),
    yswsEligible: boolean("ysws_eligible"),
    birthday: date("birthday"),
    addressLine1: text("address_line_1"),
    addressLine2: text("address_line_2"),
    city: text("city"),
    state: text("state"),
    country: text("country"),
    zip: text("zip"),
    phone: text("phone"),
    hasDashAccess: boolean("has_dash_access").notNull().default(false),
    personalLinkedAt: timestamp("personal_linked_at", { withTimezone: true }),
    huntCredit: integer("hunt_credit").notNull().default(0),
    createdAt: utc("created_at").notNull().defaultNow(),
    lastLoginAt: utc("last_login_at").notNull().defaultNow(),
},
    (t) => [
        check("hunt_credit_not_negative", sql`${t.huntCredit} >= 0`),
    ]
);

export const hackatimeConnections = pgTable("hackatime_connections", {
    userId: text("user_id")
        .primaryKey()
        .references(() => users.id, { onDelete: "cascade" }),
    hackatimeUserId: text("hackatime_user_id").notNull(),
    encryptedToken: text("encrypted_token").notNull(),
    linkedAt: utc("linked_at").notNull().defaultNow(),
},
    (t) => [uniqueIndex("hackatime_user_unique").on(t.hackatimeUserId)]
);

export const projects = pgTable(
    "projects",
    {
        id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
        ownerId: text("owner_id")
            .notNull()
            .references(() => users.id),
        name: text("name").notNull(),
        description: text("description").notNull(),
        repoUrl: text("repo_url").notNull(),
        demoUrl: text("demo_url").notNull(),
        screenshotUrl: text("screenshot_url"),
        screenshotCdnId: text("screenshot_cdn_id"),
        technicalFeatures: text("technical_features"),
        status: text("status").$type<ProjectStatus>().notNull().default("building"),
        reviewStage: text("review_stage").$type<"first_review" | "final_review">(),
        reviewReason: text("review_reason"),
        isDuplicateRepo: boolean("is_duplicate_repo").notNull().default(false),
        eligibilityConfirmedAt: timestamp("eligibility_confirmed_at", { withTimezone: true }),
        duplicateJustification: text("duplicate_justification"),
        createdAt: utc("created_at").notNull().defaultNow(),
        submittedAt: utc("submitted_at"),
        updatedAt: utc("updated_at")
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
    },
    (t) => [
        index("projects_owner_idx").on(t.ownerId),
        index("projects_repo_url_idx").on(t.repoUrl),
        check(
            "projects_status_check",
            sql`${t.status} in (${sql.raw(projectStatuses.map((s) => `'${s}'`).join(","))})`
        ),
        check(
            "stage_required_when_negative",
            sql`${t.status} NOT IN ('needs_changes', 'rejected') OR ${t.reviewStage} IS NOT NULL`
        ),
    ]
);

export const projectHackatimeProjects = pgTable(
    "project_hackatime_projects",
    {
        projectId: integer("project_id")
            .notNull()
            .references(() => projects.id, { onDelete: "cascade" }),
        ownerId: text("owner_id")
            .notNull()
            .references(() => users.id),
        hackatimeProject: text("hackatime_project").notNull(),
    },
    (t) => [
        primaryKey({ columns: [t.projectId, t.hackatimeProject] }),
        uniqueIndex("one_hackatime_project_per_owner").on(t.ownerId, t.hackatimeProject),
    ]
);

export const hourSnapshots = pgTable(
    "hour_snapshots",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        projectId: integer("project_id")
            .notNull()
            .references(() => projects.id, { onDelete: "cascade" }),
        kind: text("kind").$type<"first" | "final">().notNull(),
        hackatimeUserId: text("hackatime_user_id").notNull(),
        cutoffAt: utc("cutoff_at").notNull(),
        takenAt: utc("taken_at").notNull().defaultNow(),
        totalSeconds: integer("total_seconds").notNull(),
        breakdown: jsonb("breakdown").$type<{ project: string; seconds: number }[]>().notNull(),
    },
    (t) => [
        index("hour_snapshots_project_idx").on(t.projectId),
        check("hour_snapshots_kind_check", sql`${t.kind} in ('first','final')`),
    ]
);

export const suggestions = pgTable(
    "suggestions",
    {
        id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
        hunterId: text("hunter_id")
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        projectId: integer("project_id")
            .notNull()
            .references(() => projects.id, { onDelete: "cascade" }),
        seeText: text("see_text").notNull(),
        fixText: text("fix_text").notNull(),
        helpfulAt: timestamp("helpful_at", { withTimezone: true }),
        createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        uniqueIndex("one_hunt_per_pair").on(t.hunterId, t.projectId),
        index("suggestions_project_idx").on(t.projectId),
        index("suggestions_hunter_idx").on(t.hunterId, t.createdAt),
    ]
);

export const huntSkips = pgTable(
    "hunt_skips",
    {
        userId: text("user_id")
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        projectId: integer("project_id")
            .notNull()
            .references(() => projects.id, { onDelete: "cascade" }),
        skippedAt: timestamp("skipped_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [primaryKey({ columns: [t.userId, t.projectId] })]
)