import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1796311651704 implements MigrationInterface {
    name = 'Init1796311651704'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "profiles" ("id" SERIAL NOT NULL, "name" character varying(100) NOT NULL, "lastName" character varying(100), "phone" character varying(100), "address" character varying(100), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_8e520eb4da7dc01d0e190447c8e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "states" ("id" SERIAL NOT NULL, "name" character varying(100) NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_09ab30ca0975c02656483265f4f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "categories" ("id" SERIAL NOT NULL, "name" character varying(100) NOT NULL, CONSTRAINT "PK_24dbc6126a28ff948da33e97d3b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "measurement_units" ("id" SERIAL NOT NULL, "name" character varying(100) NOT NULL, "abbreviation" character varying(10) NOT NULL, "description" character varying(255), "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_301acf93e5ab93ac03880d5f75f" UNIQUE ("abbreviation"), CONSTRAINT "PK_c2442ce42194b3e63b4f502ad40" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "recipes" ("id" SERIAL NOT NULL, "code" character varying(100), "name" character varying(30) NOT NULL, "description" character varying(255), "version" character varying(30) NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "base_yield" numeric(10,2) NOT NULL DEFAULT '1', "base_batch" integer NOT NULL DEFAULT '1', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "product_id" integer, CONSTRAINT "UQ_dcf93c3e497af5c56bc8312be80" UNIQUE ("name"), CONSTRAINT "REL_f64cfae3dc201348f591b4bf22" UNIQUE ("product_id"), CONSTRAINT "PK_8f09680a51bf3669c1598a21682" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "recipe_details" ("id" SERIAL NOT NULL, "amount" numeric(10,2), "observation" character varying(30), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "recipe" integer NOT NULL, "product_id" integer NOT NULL, CONSTRAINT "PK_5a3b10a3f9860b528c53db0d0cb" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "clients" ("id" SERIAL NOT NULL, "name" character varying(100) NOT NULL, "nit" character varying(30) NOT NULL, "address" character varying(200), "phone" character varying(20), "email" character varying(100), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_439b735c299b09eabb32e080d73" UNIQUE ("nit"), CONSTRAINT "PK_f1ab7cf3a5714dbc6bb4e1c28a4" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "orders" ("id" SERIAL NOT NULL, "number_order" character varying(100), "date_order" TIMESTAMP NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "client_id" integer NOT NULL, CONSTRAINT "PK_710e2d4957aa5878dfe94e4ac2f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "order_details" ("id" SERIAL NOT NULL, "amount" numeric(10,2), "price" numeric(10,2), "subtotal" numeric(10,2), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "order_id" integer NOT NULL, "product_id" integer NOT NULL, CONSTRAINT "PK_278a6e0f21c9db1653e6f406801" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "providers" ("id" SERIAL NOT NULL, "name" character varying(100) NOT NULL, "nit" character varying(30) NOT NULL, "address" character varying(200), "phone" character varying(20), "email" character varying(100), "website" character varying(200), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_8715a5ecbda8109fa526177a827" UNIQUE ("nit"), CONSTRAINT "PK_af13fc2ebf382fe0dad2e4793aa" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "movement_types" ("id" SERIAL NOT NULL, "name" character varying(100) NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_157378727fd686272582297d37f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "inventory_movements" ("id" SERIAL NOT NULL, "quantity" numeric(10,2), "balance_previus" numeric(10,2), "balance_current" numeric(10,2), "date" TIMESTAMP NOT NULL, "observation" character varying(255) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "batch_id" integer, "product_id" integer, "order_production_id" integer, "type_movement_id" integer NOT NULL, CONSTRAINT "PK_d7597827c1dcffae889db3ab873" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "raw_material_consumptions" ("id" SERIAL NOT NULL, "quantity" numeric(10,2), "price_total_in_gr_or_ml" numeric(10,2), "date" TIMESTAMP NOT NULL, "observation" character varying(255) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "batch_id" integer NOT NULL, "order_production_id" integer NOT NULL, CONSTRAINT "PK_8a294c031325006e0f49ae56c60" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."batches_conservation_method_enum" AS ENUM('REFRIGERACION', 'AMBIENTE', 'CONGELADO')`);
        await queryRunner.query(`CREATE TYPE "public"."batches_quality_status_enum" AS ENUM('ACEPTADO', 'SEGREGADO', 'RECHAZADO')`);
        await queryRunner.query(`CREATE TABLE "batches" ("id" SERIAL NOT NULL, "code" character varying(100) NOT NULL, "invoice_code" character varying(100) NOT NULL, "quantity_initial" numeric(10,2), "quantity_available" numeric(10,2) NOT NULL DEFAULT '0', "entry_date" TIMESTAMP NOT NULL, "expiration_date" TIMESTAMP NOT NULL, "conservation_method" "public"."batches_conservation_method_enum" NOT NULL, "temperature_1" numeric(10,2), "temperature_2" numeric(10,2), "temperature_3" numeric(10,2), "average_temperature" numeric(10,2), "organoleptic_characteristics" boolean NOT NULL DEFAULT false, "quality_certificate" boolean NOT NULL DEFAULT false, "packaging_characteristics" boolean NOT NULL DEFAULT false, "transport_characteristics" boolean NOT NULL DEFAULT false, "quality_status" "public"."batches_quality_status_enum" NOT NULL, "price_unit" numeric(10,2), "observation" character varying(255), "imageUrl" character varying(255), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "provider_id" integer NOT NULL, "product_id" integer NOT NULL, "verified_by" integer, "user_id" integer NOT NULL, CONSTRAINT "PK_55e7ff646e969b61d37eea5be7a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "finished_batches" ("id" SERIAL NOT NULL, "code_batch" character varying(3) NOT NULL, "quantity_produced" numeric(10,2) NOT NULL, "production_date" TIMESTAMP NOT NULL DEFAULT now(), "expiration_date" TIMESTAMP NOT NULL, "observation" character varying(255), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "production_order_id" integer NOT NULL, "product_id" integer NOT NULL, CONSTRAINT "PK_7865194f7c652fa19d2a473029a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "products" ("id" SERIAL NOT NULL, "name" character varying(100) NOT NULL, "code" character varying(30) NOT NULL, "abbreviation_unit_siesa" character varying(10), "price_unit" numeric(10,2), "price_after" numeric(10,2), "stock_min" numeric(10,2), "average_price" numeric(10,2), "quantity_in_grams" numeric(10,2), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "category_id" integer NOT NULL, "units_measurement_id" integer NOT NULL, CONSTRAINT "UQ_7cfc24d6c24f0ec91294003d6b8" UNIQUE ("code"), CONSTRAINT "PK_0806c755e0aca124e67c0cf6d7d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "production_orders" ("id" SERIAL NOT NULL, "number_order" character varying(100) NOT NULL, "date_order" TIMESTAMP NOT NULL, "quantity_sheduled" numeric(10,2), "quantity_produced" numeric(10,2), "observation" character varying(255), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "state_id" integer NOT NULL, "product_id" integer NOT NULL, "user_id" integer NOT NULL, CONSTRAINT "PK_44d72e026027e3448b5d655e16e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "roles" ("id" SERIAL NOT NULL, "name" character varying(100) NOT NULL, "permissions" text array NOT NULL DEFAULT '{}', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_648e3f5447f725579d7d4ffdfb7" UNIQUE ("name"), CONSTRAINT "PK_c1433d71a4838793a49dcad46ab" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "users" ("id" SERIAL NOT NULL, "username" character varying(100) NOT NULL, "password" character varying(100) NOT NULL, "email" character varying(100), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "profile_id" integer NOT NULL, "role_id" integer, CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "REL_23371445bd80cb3e413089551b" UNIQUE ("profile_id"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "auth_refresh_tokens" ("id" SERIAL NOT NULL, "token_hash" character varying(64) NOT NULL, "session_id" uuid NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "revoked_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "user_id" integer NOT NULL, CONSTRAINT "UQ_95e0bce05491b0dee2f28ffd112" UNIQUE ("token_hash"), CONSTRAINT "PK_df6893d2063a4ea7bbf1eda31e5" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_61b00011da0ac93bf960edcfc5" ON "auth_refresh_tokens"  ("session_id") `);
        await queryRunner.query(`CREATE TABLE "siesa_configuration" ("id" smallint NOT NULL, "api_url" character varying(2048) NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_3a01993d4b6229c52f41eef91e8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "recipes" ADD CONSTRAINT "FK_f64cfae3dc201348f591b4bf221" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "recipe_details" ADD CONSTRAINT "FK_ff830800f678e9c369e25b343c4" FOREIGN KEY ("recipe") REFERENCES "recipes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "recipe_details" ADD CONSTRAINT "FK_5e6b0ed9f22f1a0551afc9f5d2f" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "orders" ADD CONSTRAINT "FK_505ba3689ef2763acd6c4fc93a4" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "order_details" ADD CONSTRAINT "FK_3ff3367344edec5de2355a562ee" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "order_details" ADD CONSTRAINT "FK_ce1f689e43b39edd9330cadaeb8" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "inventory_movements" ADD CONSTRAINT "FK_0d8d237c78afa95bb19afcb5172" FOREIGN KEY ("batch_id") REFERENCES "batches"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "inventory_movements" ADD CONSTRAINT "FK_5c3bec1682252c36fa161587738" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "inventory_movements" ADD CONSTRAINT "FK_e621945012d97f002179e835f8c" FOREIGN KEY ("order_production_id") REFERENCES "production_orders"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "inventory_movements" ADD CONSTRAINT "FK_35a2611f37b132d82de6ba66481" FOREIGN KEY ("type_movement_id") REFERENCES "movement_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "raw_material_consumptions" ADD CONSTRAINT "FK_6a885488c93543177c8e702fdbc" FOREIGN KEY ("batch_id") REFERENCES "batches"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "raw_material_consumptions" ADD CONSTRAINT "FK_f0b687e2db793588f35efcec927" FOREIGN KEY ("order_production_id") REFERENCES "production_orders"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "batches" ADD CONSTRAINT "FK_b813bb80450dc446b4327ca9837" FOREIGN KEY ("provider_id") REFERENCES "providers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "batches" ADD CONSTRAINT "FK_07ad38527d0d87601f3b05a6a22" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "batches" ADD CONSTRAINT "FK_3698355f1492e194bc925c17f6a" FOREIGN KEY ("verified_by") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "batches" ADD CONSTRAINT "FK_60970a4f473cdc24a703a83b269" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "finished_batches" ADD CONSTRAINT "FK_f32acdb375f8aadb0e27c80dee4" FOREIGN KEY ("production_order_id") REFERENCES "production_orders"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "finished_batches" ADD CONSTRAINT "FK_2ad7332aff02d7dbc418c87bd3b" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "products" ADD CONSTRAINT "FK_9a5f6868c96e0069e699f33e124" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "products" ADD CONSTRAINT "FK_51b776ca66ff956063058449535" FOREIGN KEY ("units_measurement_id") REFERENCES "measurement_units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "production_orders" ADD CONSTRAINT "FK_5cb9f74b2f1d22bab379ed1d5ea" FOREIGN KEY ("state_id") REFERENCES "states"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "production_orders" ADD CONSTRAINT "FK_aa4adcdbd67b8aab503bba420a3" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "production_orders" ADD CONSTRAINT "FK_b161278fc9740451dbafa5151e6" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "FK_23371445bd80cb3e413089551bf" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "FK_a2cecd1a3531c0b041e29ba46e1" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "auth_refresh_tokens" ADD CONSTRAINT "FK_f795ad14f31838e3ddc663ee150" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "auth_refresh_tokens" DROP CONSTRAINT "FK_f795ad14f31838e3ddc663ee150"`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_a2cecd1a3531c0b041e29ba46e1"`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_23371445bd80cb3e413089551bf"`);
        await queryRunner.query(`ALTER TABLE "production_orders" DROP CONSTRAINT "FK_b161278fc9740451dbafa5151e6"`);
        await queryRunner.query(`ALTER TABLE "production_orders" DROP CONSTRAINT "FK_aa4adcdbd67b8aab503bba420a3"`);
        await queryRunner.query(`ALTER TABLE "production_orders" DROP CONSTRAINT "FK_5cb9f74b2f1d22bab379ed1d5ea"`);
        await queryRunner.query(`ALTER TABLE "products" DROP CONSTRAINT "FK_51b776ca66ff956063058449535"`);
        await queryRunner.query(`ALTER TABLE "products" DROP CONSTRAINT "FK_9a5f6868c96e0069e699f33e124"`);
        await queryRunner.query(`ALTER TABLE "finished_batches" DROP CONSTRAINT "FK_2ad7332aff02d7dbc418c87bd3b"`);
        await queryRunner.query(`ALTER TABLE "finished_batches" DROP CONSTRAINT "FK_f32acdb375f8aadb0e27c80dee4"`);
        await queryRunner.query(`ALTER TABLE "batches" DROP CONSTRAINT "FK_60970a4f473cdc24a703a83b269"`);
        await queryRunner.query(`ALTER TABLE "batches" DROP CONSTRAINT "FK_3698355f1492e194bc925c17f6a"`);
        await queryRunner.query(`ALTER TABLE "batches" DROP CONSTRAINT "FK_07ad38527d0d87601f3b05a6a22"`);
        await queryRunner.query(`ALTER TABLE "batches" DROP CONSTRAINT "FK_b813bb80450dc446b4327ca9837"`);
        await queryRunner.query(`ALTER TABLE "raw_material_consumptions" DROP CONSTRAINT "FK_f0b687e2db793588f35efcec927"`);
        await queryRunner.query(`ALTER TABLE "raw_material_consumptions" DROP CONSTRAINT "FK_6a885488c93543177c8e702fdbc"`);
        await queryRunner.query(`ALTER TABLE "inventory_movements" DROP CONSTRAINT "FK_35a2611f37b132d82de6ba66481"`);
        await queryRunner.query(`ALTER TABLE "inventory_movements" DROP CONSTRAINT "FK_e621945012d97f002179e835f8c"`);
        await queryRunner.query(`ALTER TABLE "inventory_movements" DROP CONSTRAINT "FK_5c3bec1682252c36fa161587738"`);
        await queryRunner.query(`ALTER TABLE "inventory_movements" DROP CONSTRAINT "FK_0d8d237c78afa95bb19afcb5172"`);
        await queryRunner.query(`ALTER TABLE "order_details" DROP CONSTRAINT "FK_ce1f689e43b39edd9330cadaeb8"`);
        await queryRunner.query(`ALTER TABLE "order_details" DROP CONSTRAINT "FK_3ff3367344edec5de2355a562ee"`);
        await queryRunner.query(`ALTER TABLE "orders" DROP CONSTRAINT "FK_505ba3689ef2763acd6c4fc93a4"`);
        await queryRunner.query(`ALTER TABLE "recipe_details" DROP CONSTRAINT "FK_5e6b0ed9f22f1a0551afc9f5d2f"`);
        await queryRunner.query(`ALTER TABLE "recipe_details" DROP CONSTRAINT "FK_ff830800f678e9c369e25b343c4"`);
        await queryRunner.query(`ALTER TABLE "recipes" DROP CONSTRAINT "FK_f64cfae3dc201348f591b4bf221"`);
        await queryRunner.query(`DROP TABLE "siesa_configuration"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_61b00011da0ac93bf960edcfc5"`);
        await queryRunner.query(`DROP TABLE "auth_refresh_tokens"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TABLE "roles"`);
        await queryRunner.query(`DROP TABLE "production_orders"`);
        await queryRunner.query(`DROP TABLE "products"`);
        await queryRunner.query(`DROP TABLE "finished_batches"`);
        await queryRunner.query(`DROP TABLE "batches"`);
        await queryRunner.query(`DROP TYPE "public"."batches_quality_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."batches_conservation_method_enum"`);
        await queryRunner.query(`DROP TABLE "raw_material_consumptions"`);
        await queryRunner.query(`DROP TABLE "inventory_movements"`);
        await queryRunner.query(`DROP TABLE "movement_types"`);
        await queryRunner.query(`DROP TABLE "providers"`);
        await queryRunner.query(`DROP TABLE "order_details"`);
        await queryRunner.query(`DROP TABLE "orders"`);
        await queryRunner.query(`DROP TABLE "clients"`);
        await queryRunner.query(`DROP TABLE "recipe_details"`);
        await queryRunner.query(`DROP TABLE "recipes"`);
        await queryRunner.query(`DROP TABLE "measurement_units"`);
        await queryRunner.query(`DROP TABLE "categories"`);
        await queryRunner.query(`DROP TABLE "states"`);
        await queryRunner.query(`DROP TABLE "profiles"`);
    }

}
