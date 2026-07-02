import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import {
  CreateJobResponseDto,
  JobDetailsResponseDto,
  JobListItemResponseDto,
} from '../dto/job-response.dto';

export function ApiJobsController(): ClassDecorator {
  return ApiTags('jobs');
}

export function ApiCreateJob(): MethodDecorator {
  return applyDecorators(
    ApiOperation({ summary: 'Create an asynchronous URL checking job' }),
    ApiCreatedResponse({ type: CreateJobResponseDto }),
    ApiBadRequestResponse({ description: 'Invalid URL list' }),
  );
}

export function ApiListJobs(): MethodDecorator {
  return applyDecorators(
    ApiOperation({ summary: 'List created jobs with aggregated statistics' }),
    ApiOkResponse({ type: [JobListItemResponseDto] }),
  );
}

export function ApiGetJob(): MethodDecorator {
  return applyDecorators(
    ApiOperation({ summary: 'Get a job with per-URL results' }),
    ApiOkResponse({ type: JobDetailsResponseDto }),
    ApiNotFoundResponse({ description: 'Job was not found' }),
  );
}

export function ApiCancelJob(): MethodDecorator {
  return applyDecorators(
    ApiOperation({ summary: 'Cancel a job and stop not completed URL checks' }),
    ApiOkResponse({ type: JobDetailsResponseDto }),
    ApiNoContentResponse({ description: 'Reserved for clients that do not need a body' }),
    ApiNotFoundResponse({ description: 'Job was not found' }),
  );
}
