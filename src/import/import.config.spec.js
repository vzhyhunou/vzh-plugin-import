import { getConfig } from './import.config';

function createConfigService(values) {
  return {
    get: jest.fn((key, defaultValue) =>
      key in values ? values[key] : defaultValue
    ),
  };
}

describe('getConfig', () => {
  const config = { path: '/app/import.zip' };

  it('reads config from plugin map by repository specifier', () => {
    const configService = createConfigService({
      plugins: { 'vzhyhunou/vzh-plugin-import': config },
    });

    expect(getConfig(configService)).toBe(config);
  });

  it('reads config from plugin map by package name', () => {
    const configService = createConfigService({
      plugins: { '@vzhyhunou/vzh-plugin-import': config },
    });

    expect(getConfig(configService)).toBe(config);
  });

  it('reads config from plugin map by specifier with a git ref', () => {
    const configService = createConfigService({
      plugins: { 'vzhyhunou/vzh-plugin-import#v1.0.0': config },
    });

    expect(getConfig(configService)).toBe(config);
  });

  it('ignores other plugins in the plugin map', () => {
    const configService = createConfigService({
      plugins: {
        'test-owner/test-plugin': { enabled: true },
        'vzhyhunou/vzh-plugin-import': config,
      },
    });

    expect(getConfig(configService)).toBe(config);
  });

  it('defaults missing plugin config to an empty object', () => {
    const configService = createConfigService({
      plugins: { 'vzhyhunou/vzh-plugin-import': null },
    });

    expect(getConfig(configService)).toEqual({});
  });

  it('returns undefined for empty plugin config', () => {
    const configService = createConfigService({ plugins: {} });

    expect(getConfig(configService)).toBeUndefined();
  });
});
