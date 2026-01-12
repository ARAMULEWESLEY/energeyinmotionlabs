import { Controller, Get, Post, Delete, Param, UseGuards } from '@nestjs/common';
import { InterestsService } from './interests.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/user.decorator';
import { Role } from '@prisma/client';

@Controller('interests')
@UseGuards(JwtAuthGuard)
export class InterestsController {
  constructor(private interestsService: InterestsService) {}

  @Post('startup/:startupId')
  @UseGuards(RolesGuard)
  @Roles(Role.INVESTOR)
  async createInterest(@CurrentUser() user: any, @Param('startupId') startupId: string) {
    return this.interestsService.createInterest(user.id, startupId);
  }

  @Delete('startup/:startupId')
  @UseGuards(RolesGuard)
  @Roles(Role.INVESTOR)
  async removeInterest(@CurrentUser() user: any, @Param('startupId') startupId: string) {
    return this.interestsService.removeInterest(user.id, startupId);
  }

  @Get('my-interests')
  @UseGuards(RolesGuard)
  @Roles(Role.INVESTOR)
  async getMyInterests(@CurrentUser() user: any) {
    return this.interestsService.getMyInterests(user.id);
  }

  @Get('startup/:startupId')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  async getStartupInterests(@CurrentUser() user: any, @Param('startupId') startupId: string) {
    return this.interestsService.getStartupInterests(startupId, user.role);
  }

  @Get('aggregate')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  async getAggregateInterest() {
    return this.interestsService.getAggregateInterest();
  }
}

