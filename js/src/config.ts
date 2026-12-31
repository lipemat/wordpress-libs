import type {TaxonomyMetaBox} from './gutenberg/meta-boxes/Taxonomy';
import type {SelectField} from './modules/cmb2/taxonomy-select-2';

type BlockEditorConfig = {
	cmb2Validation: {
		isEnabled: boolean;
		message: string;
	};
	taxonomyMetaBoxes: TaxonomyMetaBox[];
}

type AdminConfig = {
	cmb2BoxTabs: {
		dataJs: string;
		field: string;
		invalidLabel: string;
	};
	cmb2TermAddValidation: {
		isEnabled: boolean;
	};
}

declare global {
	interface Window {
		LIPE_LIBS_ADMIN_CONFIG: AdminConfig;
		LIPE_LIBS_CMB2_GROUP_MAX_ROWS?: Array<{
			groupId: string;
			limit: number;
		}>;
		LIPE_LIBS_CMB2_TERM_SELECT2?: {
			ajaxUrl: string;
			fields: SelectField[];
		};
		LIPE_LIBS_BLOCK_EDITOR_CONFIG: BlockEditorConfig;
	}
}

export const BLOCK_EDITOR: BlockEditorConfig = window.LIPE_LIBS_BLOCK_EDITOR_CONFIG;
export const ADMIN: AdminConfig = window.LIPE_LIBS_ADMIN_CONFIG;
