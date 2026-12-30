import config, {type JestConfig} from '@lipemat/js-boilerplate/config/jest.config.js';

const adjustedConfig: JestConfig = config;

adjustedConfig.moduleNameMapper = {
	...config.moduleNameMapper,
	'^@wordpress/data$': '<rootDir>/mocks/wordpress__data.ts',
};

export default adjustedConfig;
