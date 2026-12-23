import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';

import { DocumentVersions } from './document-versions.ts';

@Controller('health')
export class HealthController {
  constructor(@Inject(DocumentVersions) private readonly versions: DocumentVersions | null) {}

  @Get()
  async check(): Promise<{ status: 'ok'; persistence: boolean }> {
    try {
      await this.versions?.checkDatabase();
    } catch {
      throw new ServiceUnavailableException('文档版本数据库暂不可用');
    }

    return { status: 'ok', persistence: this.versions !== null };
  }
}
