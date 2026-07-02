import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';

import { CancelJobUseCase } from '../application/use-cases/cancel-job.use-case';
import { CreateJobUseCase } from '../application/use-cases/create-job.use-case';
import { GetJobUseCase } from '../application/use-cases/get-job.use-case';
import { ListJobsUseCase } from '../application/use-cases/list-jobs.use-case';
import { CreateJobDto } from './dto/create-job.dto';
import {
  CreateJobResponseDto,
  JobDetailsResponseDto,
  JobListItemResponseDto,
} from './dto/job-response.dto';
import { JobResponseMapper } from './dto/job-response.mapper';
import {
  ApiCancelJob,
  ApiCreateJob,
  ApiGetJob,
  ApiJobsController,
  ApiListJobs,
} from './swagger/jobs.swagger';
import { CreateJobValidationPipe } from './pipes/create-job-validation.pipe';

@ApiJobsController()
@Controller('jobs')
export class JobsController {
  constructor(
    @Inject(CreateJobUseCase)
    private readonly createJobUseCase: CreateJobUseCase,
    @Inject(ListJobsUseCase)
    private readonly listJobsUseCase: ListJobsUseCase,
    @Inject(GetJobUseCase)
    private readonly getJobUseCase: GetJobUseCase,
    @Inject(CancelJobUseCase)
    private readonly cancelJobUseCase: CancelJobUseCase,
  ) {}

  @Post()
  @ApiCreateJob()
  async create(@Body(CreateJobValidationPipe) dto: CreateJobDto): Promise<CreateJobResponseDto> {
    const result = await this.createJobUseCase.execute({ urls: dto.urls });
    return JobResponseMapper.toCreateResponse(result.jobId);
  }

  @Get()
  @ApiListJobs()
  async list(): Promise<JobListItemResponseDto[]> {
    const jobs = await this.listJobsUseCase.execute();
    return jobs.map((job) => JobResponseMapper.toListItem(job));
  }

  @Get(':id')
  @ApiGetJob()
  async get(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<JobDetailsResponseDto> {
    const job = await this.getJobUseCase.execute(id);
    return JobResponseMapper.toDetails(job);
  }

  @Delete(':id')
  @HttpCode(200)
  @ApiCancelJob()
  async cancel(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<JobDetailsResponseDto> {
    const job = await this.cancelJobUseCase.execute(id);
    return JobResponseMapper.toDetails(job);
  }
}
