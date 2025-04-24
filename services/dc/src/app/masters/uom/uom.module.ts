import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ApplicationExceptionHandler } from "libs/backend-utils/src/lib/libs/application-exception-handler";
import { UomAdapter } from "./dto/uom.adapter";
import { UomEntityRepository } from "./repository/uom.repository";
import { UomController } from "./uom.controller";
import { UomService } from "./uom.service";

@Module({
    imports: [TypeOrmModule.forFeature([
      // UserEntity
    ])],
    controllers: [UomController],
    providers: [UomService,UomAdapter,UomEntityRepository,ApplicationExceptionHandler],
    exports: [UomService],
  })
  export class UomModule {}