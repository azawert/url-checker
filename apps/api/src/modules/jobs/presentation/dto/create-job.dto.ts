import { ApiProperty } from '@nestjs/swagger';
import { ArrayMinSize, IsArray, IsUrl } from 'class-validator';

export class CreateJobDto {
  @ApiProperty({
    type: [String],
    example: ['https://example.com', 'https://nestjs.com'],
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsUrl(
    {
      protocols: ['http', 'https'],
      require_protocol: true,
      require_tld: false,
    },
    { each: true },
  )
  urls!: string[];
}
