import { Injectable } from '@nestjs/common';

@Injectable()
export class JobRuntimeRegistry {
  private readonly controllersByJob = new Map<string, Set<AbortController>>();

  register(jobId: string): AbortController {
    const controller = new AbortController();
    const controllers = this.controllersByJob.get(jobId) ?? new Set<AbortController>();
    controllers.add(controller);
    this.controllersByJob.set(jobId, controllers);
    return controller;
  }

  release(jobId: string, controller: AbortController): void {
    const controllers = this.controllersByJob.get(jobId);

    if (!controllers) {
      return;
    }

    controllers.delete(controller);

    if (controllers.size === 0) {
      this.controllersByJob.delete(jobId);
    }
  }

  abortJob(jobId: string): void {
    const controllers = this.controllersByJob.get(jobId);

    if (!controllers) {
      return;
    }

    for (const controller of controllers) {
      controller.abort();
    }

    this.controllersByJob.delete(jobId);
  }
}
