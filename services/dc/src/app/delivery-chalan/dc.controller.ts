import { BadRequestException, Body, Controller, Get, InternalServerErrorException, Post, Req, Res, UnauthorizedException, UploadedFile, UseInterceptors } from "@nestjs/common";
import { ApplicationExceptionHandler } from "libs/backend-utils/src/lib/libs/application-exception-handler";
import { DcService } from "./dc.service";
import { CommonResponse } from "libs/shared-models/src/common";
import { Response } from 'express';
import { ApiBody, ApiConsumes, ApiProperty } from "@nestjs/swagger";
import { DcDto } from "./dto/dc.dto";
import { MailerService } from "./send-mail";
import { FileInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { extname, join } from "path";
import * as fs from 'fs';
import { DcIdReq, LoginDto } from "libs/shared-models";
import { LdapService } from "./auth-service";

@Controller("dc")
export class DcController {

  constructor(
    private readonly dcService: DcService ,
    private readonly mailService : MailerService,
    private readonly ldapService : LdapService,
    private readonly applicationExceptionHandler: ApplicationExceptionHandler
  ) { }

  @Post('login')
  @ApiBody({ type: LoginDto })
  async login(@Body() dto: any) {
    const { userName, password } = dto;

    if (!userName || !password) {
      throw new BadRequestException('Username and password are required');
    }

    try {
      const user = await this.ldapService.authenticate(userName, password);
      console.log(user,'userrrr')

      if (!user) {
        throw new CommonResponse(false,0,'User not found or invalid credentials');
      }

      return {
        message: '✅ Authentication successful',
        user,
      };
    } catch (error) {
      console.error('❌ LDAP Auth Error:', error.message);

      if (error instanceof UnauthorizedException || error instanceof BadRequestException) {
        throw error;
      }

      throw new InternalServerErrorException(error.message || 'LDAP authentication failed');
    }
  }


  @Post('loginCheck')
  @ApiBody({ type: LoginDto })
  async loginCheck(@Body() dto: any) {
    const { userName, password } = dto;

    if (!userName || !password) {
      throw new BadRequestException('Username and password are required');
    }

    try {
      const user = await this.ldapService.loginCheck(userName, password);
      console.log(user,'userrrr')

      if (!user) {
        throw new CommonResponse(false,0,'User not found or invalid credentials');
      }

      return {
        message: '✅ Authentication successful',
        user,
      };
    } catch (error) {
      console.error('❌ LDAP Auth Error:', error.message);

      if (error instanceof UnauthorizedException || error instanceof BadRequestException) {
        throw error;
      }

      throw new InternalServerErrorException(error.message || 'LDAP authentication failed');
    }
  }


  @Post('/fetchDataFromAD')
  async fetchDataFromAD(): Promise<any> {
    try {
      return await this.ldapService.fetchDataFromAD();
    } catch (err) {
      return this.applicationExceptionHandler.returnException(CommonResponse, err);
    }
  }


  @Post('/createDc')
  async createDc(@Body() dto: any, isUpdate: boolean = false): Promise<CommonResponse> {
    try {
      return await this.dcService.createDc(dto, false);
    } catch (error) {
      console.log(error)
      return await this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }

  @Post('/updateDc')
  async updateDc(@Body() dto: any,): Promise<CommonResponse> {
    try {
      return await this.dcService.updateDc(dto);
    } catch (error) {
      return this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }

  @Post('/acceptDc')
  async acceptDc(@Body() dto: any,): Promise<CommonResponse> {
    try {
      return await this.dcService.acceptDc(dto);
    } catch (error) {
      return this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }

  @Post('/rejectDc')
  async rejectDc(@Body() dto: any,): Promise<CommonResponse> {
    try {
      return await this.dcService.rejectDc(dto);
    } catch (error) {
      return this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }

  @Post('/getAllGatePass')
  async getAllGatePass(@Body() req:any): Promise<CommonResponse> {
    try {
      return await this.dcService.getAllGatePass(req);
    } catch (error) {
      return (error);
    }
  }

  @Post('/getIntransAndCompleteGatePass')
  async getIntransAndCompleteGatePass(@Body() req:any): Promise<CommonResponse> {
    try {
      return await this.dcService.getIntransAndCompleteGatePass(req);
    } catch (error) {
      return (error);
    }
  }

  @ApiBody({type:DcIdReq})
  @Post('/getDcDetailsById')
  async getDcDetailsById(@Body() req: any): Promise<CommonResponse> {
    try {
      return await this.dcService.getDcDetailsById(req);
    } catch (error) {
      return this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }

  @Post('/receivedDc')
  async receivedDc(@Body() dto: any,): Promise<CommonResponse> {
    try {
      return await this.dcService.receivedDc(dto);
    } catch (error) {
      return this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }

  @Post('/securityCheckDone')
  async securityCheckDone(@Body() dto: any,): Promise<CommonResponse> {
    try {
      return await this.dcService.securityCheckDone(dto);
    } catch (error) {
      return this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }

  @Post('/securityCheckIn')
  async securityCheckIn(@Body() dto: any,): Promise<CommonResponse> {
    try {
      return await this.dcService.securityCheckIn(dto);
    } catch (error) {
      return this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }

  @Post('/getSecurityGatePass')
  async getSecurityGatePass(@Body() dto: any,): Promise<CommonResponse> {
    try {
      return await this.dcService.getSecurityGatePass(dto);
    } catch (error) {
      return this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }

  @Post('/getSecurityInGatePass')
  async getSecurityInGatePass(@Body() dto: any,): Promise<CommonResponse> {
    try {
      return await this.dcService.getSecurityInGatePass(dto);
    } catch (error) {
      return this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }

  @Post('/securityReport')
  async securityReport(@Body() dto: any,): Promise<CommonResponse> {
    try {
      return await this.dcService.securityReport(dto);
    } catch (error) {
      return this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }

  @Post('/getAllUnitsData')
  async getAllUnitsData(): Promise<CommonResponse> {
    try {
      return await this.dcService.getAllUnitsData();
    } catch (error) {
      return this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }
  @Post('/downloadExcel')
    async downloadExcel(@Body() req: any, @Res() res: Response) {
      try {
        const buffer = await this.dcService.ticketsExcelDownload(req);
  
        // Set the response headers
        res.setHeader(
          'Content-Type',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );
        res.setHeader('Content-Disposition', 'attachment; filename=example.xlsx');
        res.setHeader('Content-Length', buffer.length);
  
        // Send the buffer as the response
        res.send(buffer);
      } catch (err) {
        console.log(err)
      }
    }

    @Post('/getDcDrop')
    async getDcDrop(): Promise<CommonResponse> {
      try {
        return await this.dcService.getDcDrop();
      } catch (error) {
        return this.applicationExceptionHandler.returnException(CommonResponse, error);
      }
    }

    @Post('/getItemDrop')
    async getItemDrop(): Promise<CommonResponse> {
      try {
        return await this.dcService.getItemDrop();
      } catch (error) {
        return this.applicationExceptionHandler.returnException(CommonResponse, error);
      }
    }

    @Post('/getEmpDrop')
    async getEmpDrop(): Promise<CommonResponse> {
      try {
        return await this.dcService.getEmpDrop();
      } catch (error) {
        return this.applicationExceptionHandler.returnException(CommonResponse, error);
      }
    }

    @Post('/getApprovedBy')
    async getApprovedBy(): Promise<CommonResponse> {
      try {
        return await this.dcService.getApprovedBy();
      } catch (error) {
        return this.applicationExceptionHandler.returnException(CommonResponse, error);
      }
    }

    @Post('/getCheckedBy')
    async getCheckedBy(): Promise<CommonResponse> {
      try {
        return await this.dcService.getCheckedBy();
      } catch (error) {
        return this.applicationExceptionHandler.returnException(CommonResponse, error);
      }
    }

    @Post('/getReceivedBy')
    async getReceivedBy(): Promise<CommonResponse> {
      try {
        return await this.dcService.getReceivedBy();
      } catch (error) {
        return this.applicationExceptionHandler.returnException(CommonResponse, error);
      }
    }
    
    @Post('/getPurpose')
    async getPurpose(): Promise<CommonResponse> {
      try {
        return await this.dcService.getPurpose();
      } catch (error) {
        return this.applicationExceptionHandler.returnException(CommonResponse, error);
      }
    }
    @Post('/getCreated')
    async getCreated(): Promise<CommonResponse> {
      try {
        return await this.dcService.getCreated();
      } catch (error) {
        return this.applicationExceptionHandler.returnException(CommonResponse, error);
      }
    }

    
    @Post('/sendDcMail')
    async sendDcMail(@Body() req: any): Promise<CommonResponse> {
      try {
        return await this.mailService.sendDcMail(req);
      } catch (error) {
        console.log('----------error in send mail controller')
        console.log(error)
        console.log('-------End in Controller')
        return this.applicationExceptionHandler.returnException(CommonResponse, error);
      }
    }

    @Post('/getAllGatePassTounit')
    async getAllGatePassTounit(@Body() req:any): Promise<CommonResponse> {
      try {
        return await this.dcService.getAllGatePassTounit(req);
      } catch (error) {
        return (error);
      }
    }

    @Post('/updateRetunableData')
    async updateRetunableData(@Body() req:any): Promise<CommonResponse> {
      try {
        return await this.dcService.updateRetunableData(req);
      } catch (error) {
        return (error);
      }
    }

    @Post('/getAllGatePassReturnable')
    async getAllGatePassReturnable(@Body() req:any): Promise<CommonResponse> {
      try {
        return await this.dcService.getAllGatePassReturnable(req);
      } catch (error) {
        return (error);
      }
    }

    @Post('/getIdByDc')
    @ApiBody({ type: DcDto })
    async getIdByDc(@Body() req:any): Promise<CommonResponse> {
      try {
        return await this.dcService.getIdByDc(req);
      } catch (error) {
        return (error);
      }
    }
  
    @Post('/getDcStatusId')
    @ApiBody({ type: DcDto })
    async getDcStatusId(@Body() req:any): Promise<CommonResponse> {
      try {
        return await this.dcService.getDcStatusId(req);
      } catch (error) {
        return (error);
      }
    }
    
   
     @Post('/imageUpload')
      @ApiConsumes('multipart/form-data')
      @UseInterceptors(FileInterceptor('file', {
        limits: { files: 1 },
        storage: diskStorage({
          destination: join(__dirname,'../../../','upload-files'),
          filename: (req, file, callback) => {
            const name = file.originalname.split('.')[0];
            const fileExtName = extname(file.originalname);
            const randomName = Array(4)
              .fill(null)
              .map(() => Math.round(Math.random() * 16).toString(16))
              .join('');
            callback(null, `${name}-${randomName}${fileExtName}`);
          },
        }),
        fileFilter: (req, file, callback) => {
          if (!file.originalname.match(/\.(png|jpeg|PNG|jpg|JPG|pjpeg|gif|tiff|x-tiff|x-png)$/)) {
            return callback(new Error('Only png,jpeg,PNG,jpg,gif,tiff,x-tiff,z-png files are allowed!'), false);
          }
          callback(null, true);
        },
      }))
    async imageUpload(@UploadedFile() file, @Body() uploadData: any): Promise<CommonResponse> {
        try {
         
            const result = await this.dcService.imageUpload(file.path, file.filename, uploadData.id, file.originalname);
            
            return result ;
        } catch (error) {
            console.error('Error during image upload:', error);
            return new CommonResponse(false, 500, 'Internal server error', null);
        }
    }
    
}