import {dispatch, select} from '@wordpress/data';
import {addFilter} from '@wordpress/hooks';

import {BLOCK_EDITOR} from '../../config';
import {type Field, getFields, openParents} from '../../helpers/cmb2';


type CodeEditorElement = Element & {
	CodeMirror?: {
		focus: () => void;
		save: () => void;
	};
};

// Core leaves out options which are off.
export type SaveOptions = {
	isAutosave?: boolean;
	isPreview?: boolean;
};

type EditorActions = {
	closePublishSidebar: () => { type: string };
	toggleDistractionFree: () => { type: string };
};

type PreferenceActions = {
	set: ( scope: string, name: string, value: boolean ) => { type: string };
};

type PreferenceSelectors = {
	get: ( scope: string, name: string ) => boolean | undefined;
};

// Forms which core sends when saving, limited to CMB2 boxes.
const BOXES = 'form[class*="metabox-location-"] .cmb2-wrap';

const RENDER_CHECK_MS = 50;
const RENDER_CHECKS = 20;

/**
 * Get every invalid CMB2 field on the screen.
 *
 * Fires `invalid` on each field, which switches tabs.
 */
function getInvalidFields(): Field[] {
	return getFields( document ).filter( field => {
		return field.closest( BOXES ) instanceof Element && ! field.checkValidity();
	} );
}

/**
 * Copy text from code editors to their fields, which CMB2 does only after the post is saved.
 */
function syncCodeEditors(): void {
	document.querySelectorAll<CodeEditorElement>( `${BOXES} .CodeMirror` ).forEach( el => el.CodeMirror?.save() );
}

/**
 * Open the part of the editor which holds the field.
 *
 * @param field - Field to reveal.
 */
function openArea( field: Field ): void {
	const editor = dispatch<EditorActions>( 'core/editor' );
	// Distraction free mode removes both meta box areas.
	if ( true === select<object, PreferenceSelectors>( 'core/preferences' ).get( 'core', 'distractionFree' ) ) {
		editor.toggleDistractionFree();
	}

	if ( field.closest( '.metabox-location-side' ) instanceof Element ) {
		// The publish panel covers the settings sidebar.
		editor.closePublishSidebar();
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/document' );
	} else {
		dispatch<PreferenceActions>( 'core/preferences' ).set( 'core/edit-post', 'metaBoxesMainIsOpen', true );
	}
}

/**
 * Focus the field and show the browser's message, once the editor has rendered it.
 *
 * @param field  - Field to report.
 * @param checks - Remaining checks before giving up.
 */
function reportField( field: Field, checks: number = RENDER_CHECKS ): void {
	setTimeout( () => {
		try {
			if ( field.checkVisibility() ) {
				field.reportValidity();
			} else if ( 0 < checks ) {
				reportField( field, checks - 1 );
			} else {
				// Code editors and color pickers hide their field.
				const row = field.closest( '.cmb-row' );
				row?.scrollIntoView( {block: 'center'} );
				row?.querySelector<CodeEditorElement>( '.CodeMirror' )?.CodeMirror?.focus();
			}
		} catch ( error ) {
			console.error( error );
		}
	}, RENDER_CHECK_MS );
}

/**
 * Show the first invalid field, preferring one which is not in a hidden tab.
 *
 * @return Whether a field is invalid.
 */
function showInvalidField(): boolean {
	syncCodeEditors();
	const invalid = getInvalidFields();
	const field = invalid.find( el => null === el.closest( '.cmb-tab-panel:not(.show)' ) ) ?? invalid[ 0 ];
	if ( undefined === field ) {
		return false;
	}

	openParents( field );
	openArea( field );
	reportField( field );
	return true;
}

/**
 * Throw when a field is invalid, which stops the save and shows an error notice.
 *
 * Unexpected errors are logged, and never stop the save.
 *
 * @param edits   - Post edits about to be saved.
 * @param options - Options passed to `savePost()`.
 */
function validateFields<T>( edits: T, options: SaveOptions ): T {
	let isInvalid = false;
	try {
		// Core does not send meta boxes when autosaving.
		isInvalid = true !== options.isAutosave && showInvalidField();
	} catch ( error ) {
		console.error( error );
	}

	if ( isInvalid ) {
		throw new Error( BLOCK_EDITOR.cmb2Validation.message );
	}
	return edits;
}

/**
 * Stop block editor saves while a CMB2 field is invalid.
 *
 * @see \Lipe\Lib\CMB2\Box\Block_Editor_Validation
 */
export function validateOnSave(): void {
	if ( BLOCK_EDITOR.cmb2Validation.isEnabled ) {
		addFilter( 'editor.preSavePost', 'lipe/lib/cmb2/block-editor-validation', validateFields );
	}
}
