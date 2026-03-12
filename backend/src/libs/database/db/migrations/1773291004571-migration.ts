import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1773291004571 implements MigrationInterface {
    name = 'Migration1773291004571'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "message_confidences" ("id" SERIAL NOT NULL, "messageId" integer NOT NULL, "qdrantRecordId" text, "confidenceScore" double precision, "rank" integer DEFAULT '1', "source" character varying(500), "category" character varying(100), "text" text, "section" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_9e22cbc23f5f3587fbaf41c8d1b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_6aaae40aa9ebd8b83ec1932f43" ON "message_confidences" ("messageId") `);
        await queryRunner.query(`CREATE TYPE "public"."messages_type_enum" AS ENUM('text', 'image', 'video', 'audio', 'file', 'location', 'sticker')`);
        await queryRunner.query(`CREATE TABLE "messages" ("id" SERIAL NOT NULL, "zaloMessageId" character varying(255), "conversationId" integer NOT NULL, "userId" integer, "replyToken" character varying(255), "sender" character varying(255), "content" text, "type" "public"."messages_type_enum" NOT NULL, "language" character varying(50), "metadata" jsonb, "isEscalateMessage" boolean NOT NULL DEFAULT false, "escalateInfo" character varying, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_18325f38ae6de43878487eff986" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_751332fc6cc6fc576c6975cd07" ON "messages" ("conversationId", "createdAt") `);
        await queryRunner.query(`CREATE TABLE "conversations" ("id" SERIAL NOT NULL, "openAiConversationId" character varying(255), "userId" integer NOT NULL, "status" integer NOT NULL DEFAULT '1', "title" character varying(255), "isEscalated" boolean NOT NULL DEFAULT false, "escalationReason" text, "metadata" jsonb, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "closedAt" TIMESTAMP, "summaryText" text, "summaryUntilMessageId" integer, "summaryUpdatedAt" TIMESTAMP, CONSTRAINT "PK_ee34f4f7ced4ec8681f26bf04ef" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_682fd75da533261f7dac76da8a" ON "conversations" ("createdAt") `);
        await queryRunner.query(`CREATE INDEX "IDX_bab4d1404c0d048940fb9b283d" ON "conversations" ("userId", "status") `);
        await queryRunner.query(`CREATE TABLE "users" ("id" SERIAL NOT NULL, "zaloUserId" character varying(255) NOT NULL, "displayName" character varying(255), "pictureUrl" text, "statusMessage" text, "metadata" jsonb, "isActive" boolean NOT NULL DEFAULT true, "lastMessageAt" TIMESTAMP, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_3c1a8cd99a4ed8309ab0d91a10d" UNIQUE ("zaloUserId"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_31daa51074a24fcfcee3c4f08b" ON "users" ("displayName") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_3c1a8cd99a4ed8309ab0d91a10" ON "users" ("zaloUserId") `);
        await queryRunner.query(`CREATE TABLE "training_files" ("id" SERIAL NOT NULL, "fileName" character varying(500) NOT NULL, "filePath" character varying(255) NOT NULL, "mimeType" character varying(100) NOT NULL, "fileType" character varying(50) NOT NULL DEFAULT 'other', "fileSize" bigint NOT NULL, "fileHash" character varying(64), "status" character varying(50) NOT NULL DEFAULT 'uploaded', "version" integer, "uploadedBy" integer, "vectorsUpserted" integer, "errorMessage" text, "processingStartedAt" TIMESTAMP, "processingCompletedAt" TIMESTAMP, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "processedAt" TIMESTAMP, "indexedAt" TIMESTAMP, CONSTRAINT "PK_4f5873cb8cca61b8eb797c06931" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_5a3253feb00fee21c658f2ee57" ON "training_files" ("filePath") `);
        await queryRunner.query(`CREATE INDEX "IDX_be81da0d9ec306247f63645b58" ON "training_files" ("fileType") `);
        await queryRunner.query(`CREATE INDEX "IDX_132bca852d1a52e45a8b329822" ON "training_files" ("createdAt") `);
        await queryRunner.query(`CREATE INDEX "IDX_98316fdb2cfb22fe8ed3a0f7f2" ON "training_files" ("uploadedBy", "status") `);
        await queryRunner.query(`CREATE TABLE "rag_chunks" ("id" SERIAL NOT NULL, "vectorId" character varying(255) NOT NULL, "docId" character varying(255) NOT NULL, "source" character varying(255) NOT NULL, "section" text NOT NULL, "text" text NOT NULL, "category" character varying(255), "lang" character varying(50), "checksum" character varying(255), "keywords" text, "faqEscalation" boolean NOT NULL DEFAULT false, "updatedAt" TIMESTAMP, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_f15aec4a2d438c0686ff9576b30" UNIQUE ("vectorId"), CONSTRAINT "PK_5775a2e48c4774fbb9203b22fcd" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_23f8a86ce1322354783f5e6f0a" ON "rag_chunks" ("docId") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_f15aec4a2d438c0686ff9576b3" ON "rag_chunks" ("vectorId") `);
        await queryRunner.query(`CREATE TABLE "groups" ("id" SERIAL NOT NULL, "zaloGroupId" character varying(255) NOT NULL, "name" character varying(255), "slug" character varying(255), "description" text, "isActive" boolean NOT NULL DEFAULT true, "metadata" jsonb, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_659d1483316afb28afd3a90646e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_eccfe767267171ae21e7cbf183" ON "groups" ("slug") `);
        await queryRunner.query(`CREATE TABLE "admins" ("id" SERIAL NOT NULL, "username" character varying(255) NOT NULL, "password" character varying(255) NOT NULL, "email" character varying(255), "fullName" character varying(255), "isActive" boolean NOT NULL DEFAULT true, "role" character varying(50), "lastLoginAt" TIMESTAMP, "lastLoginIp" character varying(255), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_4ba6d0c734d53f8e1b2e24b6c56" UNIQUE ("username"), CONSTRAINT "UQ_051db7d37d478a69a7432df1479" UNIQUE ("email"), CONSTRAINT "PK_e3b38270c97a854c48d2e80874e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_051db7d37d478a69a7432df147" ON "admins" ("email") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_4ba6d0c734d53f8e1b2e24b6c5" ON "admins" ("username") `);
        await queryRunner.query(`ALTER TABLE "message_confidences" ADD CONSTRAINT "FK_6aaae40aa9ebd8b83ec1932f435" FOREIGN KEY ("messageId") REFERENCES "messages"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "messages" ADD CONSTRAINT "FK_e5663ce0c730b2de83445e2fd19" FOREIGN KEY ("conversationId") REFERENCES "conversations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "messages" ADD CONSTRAINT "FK_4838cd4fc48a6ff2d4aa01aa646" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "conversations" ADD CONSTRAINT "FK_a9b3b5d51da1c75242055338b59" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "conversations" DROP CONSTRAINT "FK_a9b3b5d51da1c75242055338b59"`);
        await queryRunner.query(`ALTER TABLE "messages" DROP CONSTRAINT "FK_4838cd4fc48a6ff2d4aa01aa646"`);
        await queryRunner.query(`ALTER TABLE "messages" DROP CONSTRAINT "FK_e5663ce0c730b2de83445e2fd19"`);
        await queryRunner.query(`ALTER TABLE "message_confidences" DROP CONSTRAINT "FK_6aaae40aa9ebd8b83ec1932f435"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_4ba6d0c734d53f8e1b2e24b6c5"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_051db7d37d478a69a7432df147"`);
        await queryRunner.query(`DROP TABLE "admins"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_eccfe767267171ae21e7cbf183"`);
        await queryRunner.query(`DROP TABLE "groups"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f15aec4a2d438c0686ff9576b3"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_23f8a86ce1322354783f5e6f0a"`);
        await queryRunner.query(`DROP TABLE "rag_chunks"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_98316fdb2cfb22fe8ed3a0f7f2"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_132bca852d1a52e45a8b329822"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_be81da0d9ec306247f63645b58"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_5a3253feb00fee21c658f2ee57"`);
        await queryRunner.query(`DROP TABLE "training_files"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_3c1a8cd99a4ed8309ab0d91a10"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_31daa51074a24fcfcee3c4f08b"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_bab4d1404c0d048940fb9b283d"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_682fd75da533261f7dac76da8a"`);
        await queryRunner.query(`DROP TABLE "conversations"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_751332fc6cc6fc576c6975cd07"`);
        await queryRunner.query(`DROP TABLE "messages"`);
        await queryRunner.query(`DROP TYPE "public"."messages_type_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_6aaae40aa9ebd8b83ec1932f43"`);
        await queryRunner.query(`DROP TABLE "message_confidences"`);
    }

}
