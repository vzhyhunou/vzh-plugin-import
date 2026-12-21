import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ImportService } from './import.service';

@Module({
  imports: [
    ConfigModule
  ],
  providers: [
    {
      provide: 'IMPORT_SERVICE',
      useClass: ImportService,
    },
  ],
  exports: ['IMPORT_SERVICE']
})
export default class ImportModule {}
