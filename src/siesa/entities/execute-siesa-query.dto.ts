import { IsInt, IsOptional, IsString, Max, Min, MaxLength } from 'class-validator';

export class ExecuteSiesaQueryDto {
  @IsString()
  @MaxLength(150)
  descripcion: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  numPag?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  tamPag?: number;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  parametros?: string;
}
