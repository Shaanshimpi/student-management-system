import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_report_templates_templates_type" AS ENUM('attendance', 'finance', 'academic', 'placement');
  CREATE TABLE "report_templates_templates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"type" "enum_report_templates_templates_type" NOT NULL,
  	"layout" jsonb,
  	"default_filters" jsonb
  );
  
  CREATE TABLE "report_templates" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "report_templates_templates" ADD CONSTRAINT "report_templates_templates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."report_templates"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "report_templates_templates_order_idx" ON "report_templates_templates" USING btree ("_order");
  CREATE INDEX "report_templates_templates_parent_id_idx" ON "report_templates_templates" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "report_templates_templates" CASCADE;
  DROP TABLE "report_templates" CASCADE;
  DROP TYPE "public"."enum_report_templates_templates_type";`)
}
