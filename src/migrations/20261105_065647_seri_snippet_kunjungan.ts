import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_series_icon" AS ENUM('folder', 'code', 'cpu', 'globe', 'cloud', 'server', 'database', 'terminal', 'layers', 'wrench', 'book', 'shield', 'smartphone');
  CREATE TYPE "public"."enum_snippets_language" AS ENUM('bash', 'ts', 'tsx', 'js', 'python', 'go', 'rust', 'php', 'java', 'sql', 'json', 'yaml', 'dockerfile', 'html', 'css', 'diff', 'text');
  CREATE TYPE "public"."enum_site_settings_popular_mode" AS ENUM('otomatis', 'manual');
  CREATE TABLE "series" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar,
  	"description" varchar,
  	"icon" "enum_series_icon" DEFAULT 'book',
  	"order" numeric DEFAULT 10,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "snippets" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"language" "enum_snippets_language" DEFAULT 'bash',
  	"code" varchar NOT NULL,
  	"note" varchar,
  	"article_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "article_views" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"article_id" integer,
  	"day" varchar NOT NULL,
  	"views" numeric DEFAULT 0 NOT NULL
  );
  
  ALTER TABLE "articles" ADD COLUMN "series_id" integer;
  ALTER TABLE "articles" ADD COLUMN "series_order" numeric;
  ALTER TABLE "_articles_v" ADD COLUMN "version_series_id" integer;
  ALTER TABLE "_articles_v" ADD COLUMN "version_series_order" numeric;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "series_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "snippets_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "article_views_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "popular_mode" "enum_site_settings_popular_mode" DEFAULT 'otomatis';
  ALTER TABLE "site_settings" ADD COLUMN "giscus_repo" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "giscus_repo_id" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "giscus_category" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "giscus_category_id" varchar;
  ALTER TABLE "snippets" ADD CONSTRAINT "snippets_article_id_articles_id_fk" FOREIGN KEY ("article_id") REFERENCES "public"."articles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "article_views" ADD CONSTRAINT "article_views_article_id_articles_id_fk" FOREIGN KEY ("article_id") REFERENCES "public"."articles"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "series_slug_idx" ON "series" USING btree ("slug");
  CREATE INDEX "series_updated_at_idx" ON "series" USING btree ("updated_at");
  CREATE INDEX "series_created_at_idx" ON "series" USING btree ("created_at");
  CREATE INDEX "snippets_article_idx" ON "snippets" USING btree ("article_id");
  CREATE INDEX "snippets_updated_at_idx" ON "snippets" USING btree ("updated_at");
  CREATE INDEX "snippets_created_at_idx" ON "snippets" USING btree ("created_at");
  CREATE INDEX "article_views_article_idx" ON "article_views" USING btree ("article_id");
  CREATE INDEX "article_views_day_idx" ON "article_views" USING btree ("day");
  CREATE UNIQUE INDEX "article_day_idx" ON "article_views" USING btree ("article_id","day");
  ALTER TABLE "articles" ADD CONSTRAINT "articles_series_id_series_id_fk" FOREIGN KEY ("series_id") REFERENCES "public"."series"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v" ADD CONSTRAINT "_articles_v_version_series_id_series_id_fk" FOREIGN KEY ("version_series_id") REFERENCES "public"."series"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_series_fk" FOREIGN KEY ("series_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_snippets_fk" FOREIGN KEY ("snippets_id") REFERENCES "public"."snippets"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_article_views_fk" FOREIGN KEY ("article_views_id") REFERENCES "public"."article_views"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "articles_series_idx" ON "articles" USING btree ("series_id");
  CREATE INDEX "_articles_v_version_version_series_idx" ON "_articles_v" USING btree ("version_series_id");
  CREATE INDEX "payload_locked_documents_rels_series_id_idx" ON "payload_locked_documents_rels" USING btree ("series_id");
  CREATE INDEX "payload_locked_documents_rels_snippets_id_idx" ON "payload_locked_documents_rels" USING btree ("snippets_id");
  CREATE INDEX "payload_locked_documents_rels_article_views_id_idx" ON "payload_locked_documents_rels" USING btree ("article_views_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "series" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "snippets" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "article_views" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "series" CASCADE;
  DROP TABLE "snippets" CASCADE;
  DROP TABLE "article_views" CASCADE;
  ALTER TABLE "articles" DROP CONSTRAINT "articles_series_id_series_id_fk";
  
  ALTER TABLE "_articles_v" DROP CONSTRAINT "_articles_v_version_series_id_series_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_series_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_snippets_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_article_views_fk";
  
  DROP INDEX "articles_series_idx";
  DROP INDEX "_articles_v_version_version_series_idx";
  DROP INDEX "payload_locked_documents_rels_series_id_idx";
  DROP INDEX "payload_locked_documents_rels_snippets_id_idx";
  DROP INDEX "payload_locked_documents_rels_article_views_id_idx";
  ALTER TABLE "articles" DROP COLUMN "series_id";
  ALTER TABLE "articles" DROP COLUMN "series_order";
  ALTER TABLE "_articles_v" DROP COLUMN "version_series_id";
  ALTER TABLE "_articles_v" DROP COLUMN "version_series_order";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "series_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "snippets_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "article_views_id";
  ALTER TABLE "site_settings" DROP COLUMN "popular_mode";
  ALTER TABLE "site_settings" DROP COLUMN "giscus_repo";
  ALTER TABLE "site_settings" DROP COLUMN "giscus_repo_id";
  ALTER TABLE "site_settings" DROP COLUMN "giscus_category";
  ALTER TABLE "site_settings" DROP COLUMN "giscus_category_id";
  DROP TYPE "public"."enum_series_icon";
  DROP TYPE "public"."enum_snippets_language";
  DROP TYPE "public"."enum_site_settings_popular_mode";`)
}
