import {
  BadRequestException,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  PayloadTooLargeException,
  Post,
  Res,
  ServiceUnavailableException,
  UnprocessableEntityException,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';

import { DocumentVersions, type DocumentSnapshot } from './document-versions.ts';
import {
  DocxSizeLimitError,
  InvalidDocxError,
  parseDocx,
  type ParsedParagraph,
} from './parse-docx.ts';

const uploadOptions = {
  defParamCharset: 'utf8',
  limits: { fileSize: 10 * 1024 * 1024 },
};

@Controller('documents')
export class DocumentsController {
  constructor(@Inject(DocumentVersions) private readonly versions: DocumentVersions | null) {}

  @Post('parse')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file', uploadOptions))
  async parse(
    @Res({ passthrough: true }) response: Response,
    @UploadedFile() file?: { buffer: Buffer; originalname: string },
  ): Promise<ParsedParagraph[]> {
    if (!file) {
      throw new BadRequestException({
        code: 'FILE_REQUIRED',
        message: '当前请求未包含文件信息',
      });
    }

    try {
      if (!this.versions) return parseDocx(file.buffer);

      const stored = await this.versions.save(file.buffer, file.originalname);
      response.setHeader('X-Document-Version-Id', stored.versionId);
      response.setHeader('X-Parser-Version', stored.parserVersion);
      return stored.paragraphs;
    } catch (error) {
      if (error instanceof InvalidDocxError) {
        throw new UnprocessableEntityException({
          code: 'INVALID_DOCX',
          message: '文件已损坏，请检查',
        }, { cause: error });
      }

      if (error instanceof DocxSizeLimitError) {
        throw new PayloadTooLargeException({
          code: 'FILE_TOO_LARGE',
          message: '文件正文超出解析大小上限',
        }, { cause: error });
      }

      throw error;
    }
  }

  @Get('versions/:versionId/parses/:parserVersion')
  async getSnapshot(
    @Param('versionId', new ParseUUIDPipe({ version: '4' })) versionId: string,
    @Param('parserVersion') parserVersion: string,
  ): Promise<DocumentSnapshot> {
    if (!this.versions) {
      throw new ServiceUnavailableException('文档版本存储未配置');
    }

    const stored = await this.versions.get(versionId, parserVersion);
    if (!stored) throw new NotFoundException('未找到对应的文件版本和解析快照');
    return stored;
  }
}
