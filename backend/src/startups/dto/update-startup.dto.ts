import { IsString, IsEnum, IsOptional } from 'class-validator';
import { DemoStatus } from '@prisma/client';

export class UpdateStartupDto {
  @IsString()
  @IsOptional()
  companyName?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  industry?: string;

  @IsString()
  @IsOptional()
  tractionMetrics?: string;

  @IsEnum(DemoStatus)
  @IsOptional()
  status?: DemoStatus;
}

