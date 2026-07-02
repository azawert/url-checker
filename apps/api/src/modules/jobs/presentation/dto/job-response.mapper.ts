import type { JobSnapshot } from '../../domain/entities/job.entity';
import type { JobUrlCheckSnapshot } from '../../domain/entities/job-url-check.entity';
import type {
  JobDetailsResponseDto,
  JobListItemResponseDto,
  JobStatsResponseDto,
  JobUrlCheckResponseDto,
} from './job-response.dto';

export class JobResponseMapper {
  static toCreateResponse(jobId: string): { jobId: string } {
    return { jobId };
  }

  static toListItem(snapshot: JobSnapshot): JobListItemResponseDto {
    return {
      id: snapshot.id,
      createdAt: snapshot.createdAt.toISOString(),
      status: snapshot.status,
      stats: this.toStats(snapshot.stats),
    };
  }

  static toDetails(snapshot: JobSnapshot): JobDetailsResponseDto {
    return {
      ...this.toListItem(snapshot),
      checks: snapshot.checks.map((check) => this.toCheck(check)),
    };
  }

  private static toStats(stats: JobSnapshot['stats']): JobStatsResponseDto {
    return {
      total: stats.total,
      pending: stats.pending,
      inProgress: stats.inProgress,
      success: stats.success,
      error: stats.error,
      cancelled: stats.cancelled,
    };
  }

  private static toCheck(check: JobUrlCheckSnapshot): JobUrlCheckResponseDto {
    return {
      id: check.id,
      url: check.url,
      status: check.status,
      httpStatus: check.httpStatus,
      errorMessage: check.errorMessage,
      startedAt: check.startedAt?.toISOString() ?? null,
      finishedAt: check.finishedAt?.toISOString() ?? null,
      durationMs: check.durationMs,
    };
  }
}
