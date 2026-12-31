import {dispatch, select} from '@wordpress/data';
import {addFilter} from '@wordpress/hooks';

import {BLOCK_EDITOR} from '../../config';
import {EDITOR_FORMS, type Field, reportField, revealInvalidField} from '../../helpers/cmb2';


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
const BOXES = `${EDITOR_FORMS} .cmb2-wrap`;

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
 * Show the first invalid field.
 *
 * @return Whether a field is invalid.
 */
function showInvalidField(): boolean {
	const field = revealInvalidField( BOXES );
	if ( undefined === field ) {
		return false;
	}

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
