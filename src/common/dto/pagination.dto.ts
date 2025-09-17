import { IsOptional, IsInt, Min } from 'class-validator';
import { Transform } from 'class-transformer';

export class PaginationDto {
  @IsOptional()
  @Transform(({ value }) => (Number.isNaN(Number(value)) ? 1 : Number(value)))
  @IsInt()
  @Min(1)
  page = 1;

  @IsOptional()
  @Transform(({ value }) => (Number.isNaN(Number(value)) ? 10 : Number(value)))
  @IsInt()
  @Min(1)
  limit = 10;
}
