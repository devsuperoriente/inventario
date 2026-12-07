import { IsNotEmpty, IsString, IsUrl, MaxLength } from 'class-validator';

export class UpdateSiesaApiUrlDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(2048)
  @IsUrl({ protocols: ['https'], require_protocol: true })
  apiUrl: string;
}
