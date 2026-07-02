import { ApiProperty } from '@nestjs/swagger';

import { JobStatus } from '../../domain/enums/job-status.enum';
import { UrlCheckStatus } from '../../domain/enums/url-check-status.enum';

export class CreateJobResponseDto {
  @ApiProperty({ format: 'uuid' })
  jobId!: string;
}

export class JobStatsResponseDto {
  @ApiProperty()
  total!: number;

  @ApiProperty()
  pending!: number;

  @ApiProperty()
  inProgress!: number;

  @ApiProperty()
  success!: number;

  @ApiProperty()
  error!: number;

  @ApiProperty()
  cancelled!: number;
}

export class JobListItemResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'date-time' })
  createdAt!: string;

  @ApiProperty({ enum: JobStatus })
  status!: JobStatus;

  @ApiProperty({ type: JobStatsResponseDto })
  stats!: JobStatsResponseDto;
}

export class JobUrlCheckResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty()
  url!: string;

  @ApiProperty({ enum: UrlCheckStatus })
  status!: UrlCheckStatus;

  @ApiProperty({ nullable: true })
  httpStatus!: number | null;

  @ApiProperty({ nullable: true })
  errorMessage!: string | null;

  @ApiProperty({ format: 'date-time', nullable: true })
  startedAt!: string | null;

  @ApiProperty({ format: 'date-time', nullable: true })
  finishedAt!: string | null;

  @ApiProperty({ nullable: true })
  durationMs!: number | null;
}

export class JobDetailsResponseDto extends JobListItemResponseDto {
  @ApiProperty({ type: [JobUrlCheckResponseDto] })
  checks!: JobUrlCheckResponseDto[];
}
