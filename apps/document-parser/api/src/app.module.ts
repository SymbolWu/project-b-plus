import 'reflect-metadata';

import { Module } from '@nestjs/common';

import { DocumentVersions } from './document-versions.ts';
import { DocumentsController } from './documents.controller.ts';
import { HealthController } from './health.controller.ts';

@Module({
  controllers: [DocumentsController, HealthController],
  providers: [
    {
      provide: DocumentVersions,
      useFactory: () => {
        const connectionString = process.env.DOCUMENT_PARSER_DATABASE_URL;
        if (!connectionString) return null;

        const originalsDirectory = process.env.DOCUMENT_PARSER_ORIGINALS_DIR ?? '.data/originals';
        return DocumentVersions.connect(connectionString, originalsDirectory);
      },
    },
  ],
})
export class AppModule {}
