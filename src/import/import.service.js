import { Dependencies, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import path from 'path';
import AdmZip from 'adm-zip';
import { getConfig } from './import.config';

const RESOURCES = 'resources';
const STATIC = 'static';

@Injectable()
@Dependencies(ConfigService)
export class ImportService {
  constructor(configService) {
    this.path = getConfig(configService).path;
  }

  async resources(filter, consume) {
    const zip = new AdmZip(this.path);
    for (const entry of zip.getEntries()) {
      const { entryName, isDirectory } = entry;
      if (!isDirectory) {
        const [folder, resource, file] = entryName.split(path.sep);
        if (folder === RESOURCES) {
          const { name } = path.parse(file);
          if (filter(resource, name)) {
            const dto = zip.readAsText(entry);
            const item = JSON.parse(dto);
            await consume(resource, item);
          }
        }
      }
    }
  }

  async static(destination) {
    const zip = new AdmZip(this.path);
    for (const entry of zip.getEntries()) {
      const { entryName, isDirectory } = entry;
      if (!isDirectory) {
        const [folder] = entryName.split(path.sep);
        if (folder === STATIC) {
          zip.extractEntryTo(entryName, destination, false, true);
        }
      }
    }
  }
}
