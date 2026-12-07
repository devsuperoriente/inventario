import { MigrationInterface, QueryRunner } from "typeorm";

export class InsertValues1796311656018 implements MigrationInterface {

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`INSERT INTO "categories" ("name") VALUES ('Materia prima'), ('Material empaque'), ('Producto Final'), ('Insumo'), ('Otros')`);
    await queryRunner.query(`INSERT INTO "movement_types" ("name") VALUES ('ENTRADA'),('SALIDA'),('AJUSTE'), ('MERMA'), ('DEVOLUCION')`);
    await queryRunner.query(`INSERT INTO "measurement_units" ("name", "abbreviation") VALUES ('UNIDAD','und'),('GRAMO','g'),('MILILITRO','ml')`);
    await queryRunner.query(`INSERT INTO "states" ("name") VALUES ('PENDIENTE'),('APROBADA'),('EN DOSIFICACION'),('EN PRODUCCION'),('FINALIZADA'),('CANCELADA')`);
    await queryRunner.query(`INSERT INTO "roles" ("name", "permissions") VALUES ('admin', ARRAY['*'])`);
  }
  public async down(queryRunner: QueryRunner): Promise<void> {

  }

}
