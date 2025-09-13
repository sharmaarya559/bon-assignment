import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Request, Response } from 'express';
import { Bill, BillDocument } from './schema/bill.schema';
import mongoose, { Model } from 'mongoose';
import { Reward, RewardDocument } from './schema/reward.schema';

@Injectable()
export class AppService {
  constructor(
    @InjectModel(Bill.name) private readonly billModel: Model<BillDocument>,
    @InjectModel(Reward.name)
    private readonly rewardModel: Model<RewardDocument>,
  ) {}

  getHello(): string {
    return 'Hello World!';
  }

  /***********************GET MY BILLS******************************/
  async getMyBills(req: Request, res: Response) {
    try {
      const data = await this.billModel.find({
        user_id: new mongoose.Types.ObjectId(req['user']['_id']),
      });
      return res.status(HttpStatus.OK).json({
        success: true,
        data,
      });
    } catch (error) {
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  /***********************PAY SINGLE BILL***************************/
  async payBill(req: Request, bill_id: string, res: Response) {
    try {
      const data = await this.billModel.findById(bill_id);
      if (!data) {
        return res.status(HttpStatus.BAD_REQUEST).json({
          success: true,
          message: 'Bill not found.',
        });
      }
      await this.billModel.findByIdAndUpdate(bill_id, {
        $set: {
          is_paid: true,
          paid_on: new Date(),
        },
      });
      /////I will assign req['user'] = user in middleware or guard after verify the user
      const findRecentBills = await this.billModel
        .find({
          user_id: new mongoose.Types.ObjectId(req['user']['_id']),
        })
        .sort({ createdAt: -1 })
        .limit(3);
      let reward;
      if (this.checkPaidBills(findRecentBills)) {
        reward = await new this.rewardModel({
          user_id: new mongoose.Types.ObjectId(req['user']['_id']),
          value_in_dollar: 10,
          bill_id: new mongoose.Types.ObjectId(findRecentBills[0]?._id),
          promo_code: this.generatePromoCode(),
        }).save();
      }
      return res.status(HttpStatus.CREATED).json({
        success: true,
        message: reward
          ? `Congratulations, You win an ${reward?.type} voucher valid for 30 days.`
          : 'Bill paid successfully.',
        reward,
      });
    } catch (error) {
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**************************GET MY REWARDS*************************/
  async getMyRewards(req: Request, res: Response) {
    try {
      const data = await this.rewardModel.aggregate([
        {
          $match: {
            /////I will assign req['user'] = user in middleware or guard after verify the user
            user_id: new mongoose.Types.ObjectId(req['user']['_id']),
          },
        },
        {
          $lookup: {
            from: 'bills',
            as: 'bill',
            localField: 'bill_id',
            foreignField: '_id',
          },
        },
        {
          $unwind: {
            path: '$bill',
          },
        },
      ]);
      return res.status(HttpStatus.OK).json({
        success: true,
        data,
      });
    } catch (error) {
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**********************CHECK PAID BILLS***************************/
  checkPaidBills(data: Array<Bill>): Boolean {
    try {
      const checkData = data?.map((item) => {
        if (item?.due_date <= item?.paid_on) return true;
        else return false;
      });
      return checkData?.includes(false) ? false : true;
    } catch (error) {
      return false;
    }
  }

  /**********************GENERATE PROMO CODE************************/
  generatePromoCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 16; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }
}
