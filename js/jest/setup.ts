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
	cmb2TermAddValidation: {
		isEnabled: true,
	},
};

window.LIPE_LIBS_BLOCK_EDITOR_CONFIG = {
	cmb2Validation: {
		isEnabled: true,
		message: 'A meta box field needs attention.',
	},
	taxonomyMetaBoxes: [],
};

Object.assign( window, {jQuery: mockJQuery} );
