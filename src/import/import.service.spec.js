import AdmZip from 'adm-zip';
import { ImportService } from './import.service';

jest.mock('adm-zip', () => jest.fn());

const ARCHIVE_PATH = '/app/import.zip';

function createConfigService() {
  return {
    get: jest.fn((key, defaultValue) =>
      key === 'plugins'
        ? { 'vzhyhunou/vzh-plugin-import': { path: ARCHIVE_PATH } }
        : defaultValue
    ),
  };
}

function createEntry(entryName, { isDirectory = false, text } = {}) {
  return { entryName, isDirectory, ...(text === undefined ? {} : { text }) };
}

function createZip(entries) {
  const textByEntryName = new Map(
    entries
      .filter(({ text }) => text !== undefined)
      .map(({ entryName, text }) => [entryName, text])
  );
  return {
    getEntries: jest.fn(() => entries),
    readAsText: jest.fn(({ entryName }) => textByEntryName.get(entryName)),
    extractEntryTo: jest.fn(),
  };
}

function createService(zip) {
  AdmZip.mockImplementation(() => zip);
  return new ImportService(createConfigService());
}

describe('ImportService', () => {
  beforeEach(() => {
    AdmZip.mockClear();
  });

  describe('resources', () => {
    it('opens the configured archive', async () => {
      const zip = createZip([]);
      const service = createService(zip);

      await service.resources(() => true, jest.fn());

      expect(AdmZip).toHaveBeenCalledWith(ARCHIVE_PATH);
    });

    it('passes filtered resource items to the consumer', async () => {
      const zip = createZip([
        createEntry('resources/users/item-1.json', { text: '{"id":1}' }),
        createEntry('resources/posts/post-1.json', { text: '{"id":2}' }),
        createEntry('static/css/app.css'),
      ]);
      const consume = jest.fn();
      const service = createService(zip);

      await service.resources((resource) => resource === 'users', consume);

      expect(consume).toHaveBeenCalledTimes(1);
      expect(consume).toHaveBeenCalledWith('users', { id: 1 });
    });

    it('filters by entry file name', async () => {
      const zip = createZip([
        createEntry('resources/users/item-1.json', { text: '{"id":1}' }),
        createEntry('resources/users/item-2.json', { text: '{"id":2}' }),
      ]);
      const consume = jest.fn();
      const service = createService(zip);

      await service.resources((resource, name) => name === 'item-2', consume);

      expect(consume).toHaveBeenCalledTimes(1);
      expect(consume).toHaveBeenCalledWith('users', { id: 2 });
    });

    it('skips directory entries', async () => {
      const zip = createZip([
        createEntry('resources/users', { isDirectory: true }),
        createEntry('resources/users/item-1.json', { text: '{"id":1}' }),
      ]);
      const consume = jest.fn();
      const service = createService(zip);

      await service.resources(() => true, consume);

      expect(zip.readAsText).toHaveBeenCalledTimes(1);
      expect(consume).toHaveBeenCalledTimes(1);
    });
  });

  describe('static', () => {
    it('extracts static entries into the destination directory', async () => {
      const zip = createZip([
        createEntry('static/css/app.css'),
        createEntry('static/js/app.js'),
        createEntry('resources/users/item-1.json', { text: '{}' }),
      ]);
      const service = createService(zip);

      await service.static('/app/public');

      expect(zip.extractEntryTo).toHaveBeenCalledTimes(2);
      expect(zip.extractEntryTo).toHaveBeenCalledWith(
        'static/css/app.css',
        '/app/public',
        false,
        true
      );
      expect(zip.extractEntryTo).toHaveBeenCalledWith(
        'static/js/app.js',
        '/app/public',
        false,
        true
      );
    });

    it('ignores entries outside static', async () => {
      const zip = createZip([
        createEntry('resources/users/item-1.json', { text: '{}' }),
      ]);
      const service = createService(zip);

      await service.static('/app/public');

      expect(zip.extractEntryTo).not.toHaveBeenCalled();
    });

    it('skips directory entries', async () => {
      const zip = createZip([
        createEntry('static/css', { isDirectory: true }),
        createEntry('static/css/app.css'),
      ]);
      const service = createService(zip);

      await service.static('/app/public');

      expect(zip.extractEntryTo).toHaveBeenCalledTimes(1);
    });
  });
});
