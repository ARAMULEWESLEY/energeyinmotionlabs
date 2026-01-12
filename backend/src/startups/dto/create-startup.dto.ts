import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class CreateStartupDto {
  @IsString()
  @IsNotEmpty()
  companyName: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsNotEmpty()
  industry: string;

  @IsString()
  @IsOptional()
  tractionMetrics?: string;
}

