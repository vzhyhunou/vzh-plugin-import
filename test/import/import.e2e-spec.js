import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import ImportModule from '../../src/import/import.module';
import { ImportService } from '../../src/import/import.service';

const ARCHIVE_PATH = '/app/import.zip';

describe('ImportModule', () => {
  let moduleRef;
  let service;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          load: [
            () => ({
              plugins: {
                'vzhyhunou/vzh-plugin-import': { path: ARCHIVE_PATH },
              },
            }),
          ],
        }),
        ImportModule,
      ],
    }).compile();

    service = moduleRef.get('IMPORT_SERVICE');
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  it('resolves IMPORT_SERVICE with the configured archive path', () => {
    expect(service).toBeInstanceOf(ImportService);
    expect(service.path).toBe(ARCHIVE_PATH);
  });
});
