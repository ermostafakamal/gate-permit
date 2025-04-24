import { Body, Controller, Get, Post } from "@nestjs/common";
import { ApplicationExceptionHandler } from "libs/backend-utils/src/lib/libs/application-exception-handler";
import { CommonResponse } from "libs/shared-models/src/common";
import { UomService } from "./uom.service";

@Controller("/uom-controller")
export class UomController {
  constructor(
    private readonly service: UomService,
    private readonly applicationExceptionHandler: ApplicationExceptionHandler
  ) { }

  @Post('/createUom')
  async createUom(@Body() dto: any, isUpdate: boolean = false): Promise<CommonResponse> {
    try {
      return await this.service.createUom(dto, false);
    } catch (error) {
      console.log(error, 'err')
      return this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }

  @Post('/updateUom')
  async updateUom(@Body() dto: any): Promise<CommonResponse> {
    try {
      return await this.service.createUom(dto, true);
    } catch (error) {
      console.log(error, 'err')
      return this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }

  @Get('/getAllUom')
  async getAllUom(): Promise<CommonResponse> {
    try {
      return await this.service.getAllUom();
    } catch (error) {
      console.log(error, 'err')
      return this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }
  

  @Post('/activateOrDeactivateUom')
  async activateOrDeactivateUom( @Body()request:any ): Promise<CommonResponse> {
    try {
      return await this.service.activateOrDeactivateUom(request);
    } catch (error) {
      return this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }
}