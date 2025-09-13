import { Controller, Get, Param, Post, Req, Res } from '@nestjs/common';
import { AppService } from './app.service';
import { Request, Response } from 'express';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  /***********************GET MY BILLS******************************/
  @Get('get-my-bills')
  async getMyBills(@Req() req: Request, @Res() res: Response) {
    return this.appService.getMyBills(req, res);
  }

  /***********************PAY SINGLE BILL***************************/
  @Post('pay-bill/:bill_id')
  async payBill(
    @Req() req: Request,
    @Param('bill_id') bill_id: string,
    @Res() res: Response,
  ) {
    return this.appService.payBill(req, bill_id, res);
  }

  /**************************GET MY REWARDS*************************/
  @Get('get-my-rewards')
  async getMyRewards(@Req() req: Request, @Res() res: Response) {
    return this.appService.getMyRewards(req, res);
  }
}
