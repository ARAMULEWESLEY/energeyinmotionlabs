import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStartupDto } from './dto/create-startup.dto';
import { UpdateStartupDto } from './dto/update-startup.dto';
import { DemoStatus, Role } from '@prisma/client';

@Injectable()
export class StartupsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateStartupDto) {
    // Check if user already has a startup
    const existingStartup = await this.prisma.startup.findUnique({
      where: { founderId: userId },
    });

    if (existingStartup) {
      throw new ForbiddenException('User already has a startup');
    }

    return this.prisma.startup.create({
      data: {
        ...dto,
        founderId: userId,
      },
      include: {
        founder: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async findAll(userRole: Role) {
    if (userRole === Role.ADMIN) {
      return this.prisma.startup.findMany({
        include: {
          founder: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
          _count: {
            select: { interests: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    // Public: only approved demos
    return this.prisma.startup.findMany({
      where: { status: DemoStatus.APPROVED },
      include: {
        founder: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        _count: {
          select: { interests: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userRole: Role) {
    const startup = await this.prisma.startup.findUnique({
      where: { id },
      include: {
        founder: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        _count: {
          select: { interests: true },
        },
      },
    });

    if (!startup) {
      throw new NotFoundException('Startup not found');
    }

    // Only admins and founders can see non-approved demos
    if (startup.status !== DemoStatus.APPROVED && userRole !== Role.ADMIN && userRole !== Role.FOUNDER) {
      throw new ForbiddenException('Demo not available');
    }

    return startup;
  }

  async findByFounder(founderId: string) {
    return this.prisma.startup.findUnique({
      where: { founderId },
      include: {
        founder: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        _count: {
          select: { interests: true },
        },
      },
    });
  }

  async update(id: string, userId: string, userRole: Role, dto: UpdateStartupDto) {
    const startup = await this.prisma.startup.findUnique({
      where: { id },
    });

    if (!startup) {
      throw new NotFoundException('Startup not found');
    }

    // Only founder or admin can update
    if (startup.founderId !== userId && userRole !== Role.ADMIN) {
      throw new ForbiddenException('Not authorized to update this startup');
    }

    return this.prisma.startup.update({
      where: { id },
      data: dto,
      include: {
        founder: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async updateStatus(id: string, status: DemoStatus) {
    const startup = await this.prisma.startup.findUnique({
      where: { id },
    });

    if (!startup) {
      throw new NotFoundException('Startup not found');
    }

    return this.prisma.startup.update({
      where: { id },
      data: { status },
      include: {
        founder: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async uploadPitchDeck(id: string, userId: string, filename: string) {
    const startup = await this.prisma.startup.findUnique({
      where: { id },
    });

    if (!startup) {
      throw new NotFoundException('Startup not found');
    }

    if (startup.founderId !== userId) {
      throw new ForbiddenException('Not authorized to update this startup');
    }

    return this.prisma.startup.update({
      where: { id },
      data: { pitchDeckUrl: `/uploads/${filename}` },
    });
  }

  async uploadDemoVideo(id: string, userId: string, filename: string) {
    const startup = await this.prisma.startup.findUnique({
      where: { id },
    });

    if (!startup) {
      throw new NotFoundException('Startup not found');
    }

    if (startup.founderId !== userId) {
      throw new ForbiddenException('Not authorized to update this startup');
    }

    return this.prisma.startup.update({
      where: { id },
      data: { demoVideoUrl: `/uploads/${filename}` },
    });
  }

  async getAnalytics() {
    const [total, pending, approved, rejected] = await Promise.all([
      this.prisma.startup.count(),
      this.prisma.startup.count({ where: { status: DemoStatus.PENDING } }),
      this.prisma.startup.count({ where: { status: DemoStatus.APPROVED } }),
      this.prisma.startup.count({ where: { status: DemoStatus.REJECTED } }),
    ]);

    return {
      total,
      pending,
      approved,
      rejected,
    };
  }
}

