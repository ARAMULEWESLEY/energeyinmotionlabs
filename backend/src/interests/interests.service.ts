import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class InterestsService {
  constructor(private prisma: PrismaService) {}

  async createInterest(investorId: string, startupId: string) {
    // Verify startup exists and is approved
    const startup = await this.prisma.startup.findUnique({
      where: { id: startupId },
    });

    if (!startup) {
      throw new NotFoundException('Startup not found');
    }

    if (startup.status !== 'APPROVED') {
      throw new ForbiddenException('Can only express interest in approved demos');
    }

    // Check if interest already exists
    const existing = await this.prisma.interest.findUnique({
      where: {
        investorId_startupId: {
          investorId,
          startupId,
        },
      },
    });

    if (existing) {
      return existing;
    }

    return this.prisma.interest.create({
      data: {
        investorId,
        startupId,
      },
      include: {
        investor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        startup: {
          select: {
            id: true,
            companyName: true,
          },
        },
      },
    });
  }

  async removeInterest(investorId: string, startupId: string) {
    const interest = await this.prisma.interest.findUnique({
      where: {
        investorId_startupId: {
          investorId,
          startupId,
        },
      },
    });

    if (!interest) {
      throw new NotFoundException('Interest not found');
    }

    if (interest.investorId !== investorId) {
      throw new ForbiddenException('Not authorized');
    }

    await this.prisma.interest.delete({
      where: {
        investorId_startupId: {
          investorId,
          startupId,
        },
      },
    });

    return { message: 'Interest removed' };
  }

  async getMyInterests(investorId: string) {
    return this.prisma.interest.findMany({
      where: { investorId },
      include: {
        startup: {
          include: {
            founder: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getStartupInterests(startupId: string, userRole: Role) {
    const startup = await this.prisma.startup.findUnique({
      where: { id: startupId },
    });

    if (!startup) {
      throw new NotFoundException('Startup not found');
    }

    // Only admins can see who expressed interest
    if (userRole !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can view interest details');
    }

    const interests = await this.prisma.interest.findMany({
      where: { startupId },
      include: {
        investor: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      startup: {
        id: startup.id,
        companyName: startup.companyName,
      },
      count: interests.length,
      interests,
    };
  }

  async getAggregateInterest() {
    const startups = await this.prisma.startup.findMany({
      where: { status: 'APPROVED' },
      include: {
        _count: {
          select: { interests: true },
        },
      },
      orderBy: {
        interests: {
          _count: 'desc',
        },
      },
    });

    return startups.map((startup) => ({
      id: startup.id,
      companyName: startup.companyName,
      interestCount: startup._count.interests,
    }));
  }
}

