import { Module } from '@nestjs/common';

import { DELAY } from './application/ports/delay.port';
import { JOB_PROCESSOR } from './application/ports/job-processor.port';
import { JOBS_REPOSITORY } from './application/ports/jobs-repository.port';
import { URL_CHECKER } from './application/ports/url-checker.port';
import { CancelJobUseCase } from './application/use-cases/cancel-job.use-case';
import { CreateJobUseCase } from './application/use-cases/create-job.use-case';
import { GetJobUseCase } from './application/use-cases/get-job.use-case';
import { ListJobsUseCase } from './application/use-cases/list-jobs.use-case';
import { FetchUrlChecker } from './infrastructure/http/fetch-url-checker';
import { InMemoryJobsRepository } from './infrastructure/repositories/in-memory-jobs.repository';
import { DelayService } from './infrastructure/runtime/delay.service';
import { JobProcessorService } from './infrastructure/runtime/job-processor.service';
import { JobRuntimeRegistry } from './infrastructure/runtime/job-runtime-registry';
import { JobsController } from './presentation/jobs.controller';
import { CreateJobValidationPipe } from './presentation/pipes/create-job-validation.pipe';

@Module({
  controllers: [JobsController],
  providers: [
    CreateJobUseCase,
    ListJobsUseCase,
    GetJobUseCase,
    CancelJobUseCase,
    CreateJobValidationPipe,
    JobRuntimeRegistry,
    {
      provide: JOBS_REPOSITORY,
      useClass: InMemoryJobsRepository,
    },
    {
      provide: URL_CHECKER,
      useClass: FetchUrlChecker,
    },
    {
      provide: DELAY,
      useClass: DelayService,
    },
    {
      provide: JOB_PROCESSOR,
      useClass: JobProcessorService,
    },
  ],
})
export class JobsModule {}
