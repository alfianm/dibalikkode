import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_ads_article_middle_type" AS ENUM('kosong', 'adsense', 'sponsor');
  CREATE TYPE "public"."enum_ads_article_end_type" AS ENUM('kosong', 'adsense', 'sponsor');
  CREATE TYPE "public"."enum_ads_home_aside_type" AS ENUM('kosong', 'adsense', 'sponsor');
  CREATE TYPE "public"."enum_ads_list_feed_type" AS ENUM('kosong', 'adsense', 'sponsor');
  CREATE TABLE "ads" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT false,
  	"adsense_client" varchar,
  	"ads_txt" varchar,
  	"article_middle_type" "enum_ads_article_middle_type" DEFAULT 'kosong',
  	"article_middle_adsense_slot" varchar,
  	"article_middle_sponsor_name" varchar,
  	"article_middle_sponsor_url" varchar,
  	"article_middle_sponsor_image_id" integer,
  	"article_middle_sponsor_text" varchar,
  	"article_end_type" "enum_ads_article_end_type" DEFAULT 'kosong',
  	"article_end_adsense_slot" varchar,
  	"article_end_sponsor_name" varchar,
  	"article_end_sponsor_url" varchar,
  	"article_end_sponsor_image_id" integer,
  	"article_end_sponsor_text" varchar,
  	"home_aside_type" "enum_ads_home_aside_type" DEFAULT 'kosong',
  	"home_aside_adsense_slot" varchar,
  	"home_aside_sponsor_name" varchar,
  	"home_aside_sponsor_url" varchar,
  	"home_aside_sponsor_image_id" integer,
  	"home_aside_sponsor_text" varchar,
  	"list_feed_type" "enum_ads_list_feed_type" DEFAULT 'kosong',
  	"list_feed_adsense_slot" varchar,
  	"list_feed_sponsor_name" varchar,
  	"list_feed_sponsor_url" varchar,
  	"list_feed_sponsor_image_id" integer,
  	"list_feed_sponsor_text" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "ads" ADD CONSTRAINT "ads_article_middle_sponsor_image_id_media_id_fk" FOREIGN KEY ("article_middle_sponsor_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ads" ADD CONSTRAINT "ads_article_end_sponsor_image_id_media_id_fk" FOREIGN KEY ("article_end_sponsor_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ads" ADD CONSTRAINT "ads_home_aside_sponsor_image_id_media_id_fk" FOREIGN KEY ("home_aside_sponsor_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ads" ADD CONSTRAINT "ads_list_feed_sponsor_image_id_media_id_fk" FOREIGN KEY ("list_feed_sponsor_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "ads_article_middle_article_middle_sponsor_image_idx" ON "ads" USING btree ("article_middle_sponsor_image_id");
  CREATE INDEX "ads_article_end_article_end_sponsor_image_idx" ON "ads" USING btree ("article_end_sponsor_image_id");
  CREATE INDEX "ads_home_aside_home_aside_sponsor_image_idx" ON "ads" USING btree ("home_aside_sponsor_image_id");
  CREATE INDEX "ads_list_feed_list_feed_sponsor_image_idx" ON "ads" USING btree ("list_feed_sponsor_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "ads" CASCADE;
  DROP TYPE "public"."enum_ads_article_middle_type";
  DROP TYPE "public"."enum_ads_article_end_type";
  DROP TYPE "public"."enum_ads_home_aside_type";
  DROP TYPE "public"."enum_ads_list_feed_type";`)
}
