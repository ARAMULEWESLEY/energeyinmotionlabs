import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class OperationsService {
  constructor(private prisma: PrismaService) {}

  async getOperatingServices(startupId: string, userRole: Role, userId: string) {
    const startup = await this.prisma.startup.findUnique({
      where: { id: startupId },
      include: { operations: true },
    });

    if (!startup) {
      throw new NotFoundException('Startup not found');
    }

    // Only admin or founder can view
    if (userRole !== Role.ADMIN && startup.founderId !== userId) {
      throw new ForbiddenException('Not authorized');
    }

    if (!startup.operations) {
      // Create if doesn't exist
      return this.prisma.operatingServices.create({
        data: { startupId },
      });
    }

    return startup.operations;
  }

  async toggleService(
    startupId: string,
    service: 'legal' | 'accounting' | 'distribution',
    userRole: Role,
  ) {
    if (userRole !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can toggle services');
    }

    const operations = await this.prisma.operatingServices.findUnique({
      where: { startupId },
    });

    if (!operations) {
      const newOps = await this.prisma.operatingServices.create({
        data: {
          startupId,
          [service]: true,
        },
      });
      return newOps;
    }

    return this.prisma.operatingServices.update({
      where: { startupId },
      data: {
        [service]: !operations[service],
      },
    });
  }

  async getAllOperatingServices(userRole: Role) {
    if (userRole !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can view all services');
    }

    return this.prisma.operatingServices.findMany({
      include: {
        startup: {
          select: {
            id: true,
            companyName: true,
            founder: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });
  }
}

