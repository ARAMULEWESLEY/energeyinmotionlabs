import { Controller, Get, Put, Param, Body, UseGuards } from '@nestjs/common';
import { OperationsService } from './operations.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/user.decorator';
import { Role } from '@prisma/client';

@Controller('operations')
@UseGuards(JwtAuthGuard)
export class OperationsController {
  constructor(private operationsService: OperationsService) {}

  @Get('startup/:startupId')
  async getOperatingServices(
    @Param('startupId') startupId: string,
    @CurrentUser() user: any,
  ) {
    return this.operationsService.getOperatingServices(startupId, user.role, user.id);
  }

  @Put('startup/:startupId/toggle')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  async toggleService(
    @Param('startupId') startupId: string,
    @Body('service') service: 'legal' | 'accounting' | 'distribution',
  ) {
    return this.operationsService.toggleService(startupId, service, Role.ADMIN);
  }

  @Get('all')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  async getAllOperatingServices(@CurrentUser() user: any) {
    return this.operationsService.getAllOperatingServices(user.role);
  }
}

