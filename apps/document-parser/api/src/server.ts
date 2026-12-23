import { access } from 'node:fs/promises';
import { join, resolve } from 'node:path';

import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';

import { AppModule } from './app.module.ts';

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '127.0.0.1';
const webDirectory = process.env.DOCUMENT_PARSER_WEB_DIR;

if (webDirectory) await access(join(webDirectory, 'index.html'));

const app = await NestFactory.create<NestExpressApplication>(AppModule);
app.enableShutdownHooks();
if (webDirectory) app.useStaticAssets(resolve(webDirectory));
await app.listen(port, host);
