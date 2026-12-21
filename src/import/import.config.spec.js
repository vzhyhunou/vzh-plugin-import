import { getConfig, isPluginSpecifier } from './import.config';

function createConfigService(values) {
  return {
    get: jest.fn((key, defaultValue) =>
      key in values ? values[key] : defaultValue
    ),
  };
}

describe('isPluginSpecifier', () => {
  it('matches package name and repository specifier', () => {
    expect(isPluginSpecifier('@vzhyhunou/vzh-plugin-import')).toBe(true);
    expect(isPluginSpecifier('vzhyhunou/vzh-plugin-import')).toBe(true);
  });

  it('matches specifiers with a git ref', () => {
    expect(isPluginSpecifier('vzhyhunou/vzh-plugin-import#v1.0.0')).toBe(true);
    expect(isPluginSpecifier('@vzhyhunou/vzh-plugin-import#dev')).toBe(true);
  });

  it('does not match other plugins', () => {
    expect(isPluginSpecifier('test-owner/test-plugin')).toBe(false);
    expect(isPluginSpecifier('@vzhyhunou/vzh-plugin-datasource')).toBe(false);
    expect(isPluginSpecifier('vzhyhunou/vzh-plugin-import-extra')).toBe(false);
  });
});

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
