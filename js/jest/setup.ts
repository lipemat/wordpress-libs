import {mockJQuery} from './mocks/jquery';

/**
 * Mock the configuration PHP prints on the page.
 *
 * @see \Lipe\Lib\Libs\Scripts\ScriptHandles::js_config()
 */
window.LIPE_LIBS_ADMIN_CONFIG = {
	cmb2BoxTabs: {
		dataJs: 'lipe/lib/cmb2/box/tabs',
		field: 'lipe/lib/cmb2/box/tabs/active-tab',
		invalidLabel: 'Has errors',
	},
};

Object.assign( window, {jQuery: mockJQuery} );
