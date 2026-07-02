import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';

import { Job } from '../../domain/entities/job.entity';
import { InvalidJobInputError } from '../../domain/errors/invalid-job-input.error';
import { JOBS_REPOSITORY, type JobsRepository } from '../ports/jobs-repository.port';
import { JOB_PROCESSOR, type JobProcessor } from '../ports/job-processor.port';
import type { AppConfig } from '../../../../config/app-config.type';

export interface CreateJobCommand {
  urls: string[];
}

export interface CreateJobResult {
  jobId: string;
}

@Injectable()
export class CreateJobUseCase {
  private readonly maxUrlsPerJob: number;

  constructor(
    @Inject(JOBS_REPOSITORY)
    private readonly jobsRepository: JobsRepository,
    @Inject(JOB_PROCESSOR)
    private readonly jobProcessor: JobProcessor,
    @Inject(ConfigService)
    configService: ConfigService,
  ) {
    this.maxUrlsPerJob = configService.getOrThrow<AppConfig>('app').maxUrlsPerJob;
  }

  async execute(command: CreateJobCommand): Promise<CreateJobResult> {
    if (command.urls.length > this.maxUrlsPerJob) {
      throw new InvalidJobInputError(`Too many URLs. Maximum is ${this.maxUrlsPerJob}`);
    }

    const job = Job.create(randomUUID(), command.urls, new Date(), randomUUID);

    await this.jobsRepository.save(job);
    this.jobProcessor.process(job.id);

    return {
      jobId: job.id,
    };
  }
}
