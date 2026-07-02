import { BadRequestException, Inject, Injectable, PipeTransform } from '@nestjs/common';
import { z } from 'zod';

import { ConfigService } from '@nestjs/config';
import type { AppConfig } from '../../../../config/app-config.type';
import type { CreateJobDto } from '../dto/create-job.dto';

const createJobSchema = z
  .object({
    urls: z
      .array(z.string().url())
      .min(1)
      .superRefine((urls, context) => {
        urls.forEach((url, index) => {
          const protocol = new URL(url).protocol;

          if (protocol !== 'http:' && protocol !== 'https:') {
            context.addIssue({
              code: z.ZodIssueCode.custom,
              path: [index],
              message: 'Only http and https URLs are supported',
            });
          }
        });
      }),
  })
  .strict();

@Injectable()
export class CreateJobValidationPipe implements PipeTransform<unknown, CreateJobDto> {
  private readonly maxUrlsPerJob: number;

  constructor(@Inject(ConfigService) configService: ConfigService) {
    this.maxUrlsPerJob = configService.getOrThrow<AppConfig>('app').maxUrlsPerJob;
  }

  transform(value: unknown): CreateJobDto {
    const result = createJobSchema.safeParse(value);

    if (!result.success) {
      throw new BadRequestException(result.error.issues.map((issue) => issue.message));
    }

    if (result.data.urls.length > this.maxUrlsPerJob) {
      throw new BadRequestException(`Too many URLs. Maximum is ${this.maxUrlsPerJob}`);
    }

    return result.data;
  }
}
