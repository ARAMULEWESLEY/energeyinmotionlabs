import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { StartupsService } from './startups.service';
import { CreateStartupDto } from './dto/create-startup.dto';
import { UpdateStartupDto } from './dto/update-startup.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/user.decorator';
import { Role, DemoStatus } from '@prisma/client';

const storage = diskStorage({
  destination: './uploads',
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + extname(file.originalname));
  },
});

@Controller('startups')
export class StartupsController {
  constructor(private startupsService: StartupsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.FOUNDER)
  async create(@CurrentUser() user: any, @Body() dto: CreateStartupDto) {
    return this.startupsService.create(user.id, dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll(@CurrentUser() user: any) {
    return this.startupsService.findAll(user.role);
  }

  @Get('my-startup')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.FOUNDER)
  async findMyStartup(@CurrentUser() user: any) {
    return this.startupsService.findByFounder(user.id);
  }

  @Get('analytics')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async getAnalytics() {
    return this.startupsService.getAnalytics();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.startupsService.findOne(id, user.role);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() dto: UpdateStartupDto,
  ) {
    return this.startupsService.update(id, user.id, user.role, dto);
  }

  @Post(':id/pitch-deck')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.FOUNDER)
  @UseInterceptors(
    FileInterceptor('file', {
      storage,
      fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf') {
          cb(null, true);
        } else {
          cb(new Error('Only PDF files are allowed'), false);
        }
      },
    }),
  )
  async uploadPitchDeck(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }), // 10MB
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    return this.startupsService.uploadPitchDeck(id, user.id, file.filename);
  }

  @Post(':id/demo-video')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.FOUNDER)
  @UseInterceptors(
    FileInterceptor('file', {
      storage,
      fileFilter: (req, file, cb) => {
        // Accept video MIME types or files with video extensions
        if (file.mimetype.startsWith('video/') || 
            file.originalname.match(/\.(mp4|avi|mov|wmv|flv|webm|mkv)$/i)) {
          cb(null, true);
        } else {
          cb(new Error('Only video files are allowed'), false);
        }
      },
    }),
  )
  async uploadDemoVideo(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 100 * 1024 * 1024 }), // 100MB
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    return this.startupsService.uploadDemoVideo(id, user.id, file.filename);
  }

  @Put(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async updateStatus(@Param('id') id: string, @Body('status') status: DemoStatus) {
    return this.startupsService.updateStatus(id, status);
  }
}

