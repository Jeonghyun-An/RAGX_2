import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from 'minio';

@Injectable()
export class MinioService {
  private minioClient: Client;

  constructor(private readonly configService: ConfigService) {
    console.log(
      configService.get('MINIO_HOST') ?? 'http://183.98.149.222/',
      configService.get('MINIO_PORT') || 58053,
      configService.get('MINIO_ID') ?? 'minioadmin',
      configService.get('MINIO_PW') ?? 'minioadmin',
    );
    this.minioClient = new Client({
      endPoint: configService.get('MINIO_HOST') ?? 'http://183.98.149.222/',
      port: +configService.get('MINIO_PORT') || 58052,
      useSSL: false,
      accessKey: configService.get('MINIO_ID') ?? 'minioadmin',
      secretKey: configService.get('MINIO_PW') ?? 'minioadmin',
    });
  }

  async getObject(bucketName: string, objectName: string): Promise<Buffer> {
    const datas: Buffer[] = [];
    return new Promise(async (resolve, reject) => {
      try {
        const dataStream = await this.minioClient.getObject(bucketName, objectName);
        dataStream.on('data', function (chunk) {
          datas.push(chunk);
        });
        dataStream.on('end', function () {
          resolve(Buffer.concat(datas));
        });
        dataStream.on('error', (error) => {
          reject(error);
        });
      } catch (error) {}
    });
  }
}
