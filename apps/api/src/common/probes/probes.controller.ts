import { Controller, Get } from '@nestjs/common';

interface ProbeResponse {
  status: 'ok' | 'ready';
  uptimeSeconds: number;
}

@Controller()
export class ProbesController {
  @Get('live')
  async liveness(): Promise<ProbeResponse> {
    await new Promise<void>((resolve) => {
      setImmediate(resolve);
    });

    return {
      status: 'ok',
      uptimeSeconds: process.uptime(),
    };
  }

  @Get('ready')
  readiness(): ProbeResponse {
    return {
      status: 'ready',
      uptimeSeconds: process.uptime(),
    };
  }
}
