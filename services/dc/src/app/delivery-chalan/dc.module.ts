import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { DcController } from "./dc.controller";
import { DcService } from "./dc.service";
import { DcEntityRepository } from "./repository/dc-repository";
import { ApplicationExceptionHandler } from "libs/backend-utils/src/lib/libs/application-exception-handler";
import { DcAdapter } from "./adapter/dc.adapter";
import { UnitRepository } from "../masters/branch/repo/unit-repo";
import { DcItemEntityRepository } from "./repository/dc-items.repo";
import { MailerService } from "./send-mail";
import { EmailService, WhatsAppNotificationService } from "libs/shared-services";
import { LdapService } from "./auth-service";
import { UserMangementService } from "../user/user.service";
import { UserEntityRepository } from "../user/repository/user-repository";

@Module({
    imports: [TypeOrmModule.forFeature([
    ])],
    controllers: [DcController],
    providers: [DcService,DcAdapter,DcEntityRepository,ApplicationExceptionHandler,UnitRepository,DcItemEntityRepository,MailerService,WhatsAppNotificationService,EmailService,LdapService,UserMangementService,UserEntityRepository],
    exports: [DcService],
  })
  export class DcModule {}