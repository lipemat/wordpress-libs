// Forms which are sent without the browser validating them.
export const EDITOR_FORMS = 'form[class*="metabox-location-"]';
export const TERM_ADD_FORM = '#addtag';

export type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

type CodeEditorElement = Element & {
	CodeMirror?: {
		focus: () => void;
		save: () => void;
		setValue: ( text: string ) => void;
	};
};

const RENDER_CHECK_MS = 50;
const RENDER_CHECKS = 20;

/**
 * Get the fields in a container which should be validated.
 *
 * Skips the hidden row which CMB2 copies when adding to a repeatable field, but only
 * in the block editor and when adding a term, because the browser validates other forms.
 *
 * @param container - Element holding the fields.
 */
export function getFields( container: ParentNode ): Field[] {
	return Array.from( container.querySelectorAll<Field>( 'input, select, textarea' ) ).filter( field => {
		return null === field.closest( `:is(${EDITOR_FORMS}, ${TERM_ADD_FORM}) .empty-row` );
	} );
}

/**
 * Open every collapsed meta box and group row around a field.
 *
 * Clicking the toggle would save the user's closed boxes.
 *
 * @param field - Field to reveal.
 */
export function openParents( field: Element ): void {
	let box = field.closest( '.postbox.closed' );
	while ( box instanceof Element ) {
		box.classList.remove( 'closed' );
		// Only meta boxes have this toggle.
		box.querySelector( 'button.handlediv' )?.setAttribute( 'aria-expanded', 'true' );
		box = box.closest( '.postbox.closed' );
	}
}

/**
 * Copy text from code editors to their fields, which are not updated while typing.
 *
 * @param boxes - Selector matching the CMB2 boxes.
 */
function syncCodeEditors( boxes: string ): void {
	document.querySelectorAll<CodeEditorElement>( `${boxes} .CodeMirror` ).forEach( el => el.CodeMirror?.save() );
}

/**
 * Empty the code editors and their fields.
 *
 * @param boxes - Selector matching the CMB2 boxes.
 */
export function clearCodeEditors( boxes: string ): void {
	document.querySelectorAll<CodeEditorElement>( `${boxes} .CodeMirror` ).forEach( el => {
		el.CodeMirror?.setValue( '' );
		el.CodeMirror?.save();
	} );
}

/**
 * Get every invalid field in the boxes.
 *
 * Fires `invalid` on each field, which switches tabs.
 *
 * @param boxes - Selector matching the CMB2 boxes.
 */
function getInvalidFields( boxes: string ): Field[] {
	return getFields( document ).filter( field => {
		return field.closest( boxes ) instanceof Element && ! field.checkValidity();
	} );
}

/**
 * Find the first invalid field, switching tabs and opening collapsed parents to show it.
 *
 * Prefers a field which is not in a hidden tab.
 *
 * @param boxes - Selector matching the CMB2 boxes.
 */
export function revealInvalidField( boxes: string ): Field | undefined {
	syncCodeEditors( boxes );
	const invalid = getInvalidFields( boxes );
	const field = invalid.find( el => null === el.closest( '.cmb-tab-panel:not(.show)' ) ) ?? invalid[ 0 ];
	if ( field instanceof Element ) {
		openParents( field );
	}
	return field;
}

/**
 * Focus the field and show the browser's message, once it is visible.
 *
 * @param field  - Field to report.
 * @param checks - Remaining checks before giving up.
 */
export function reportField( field: Field, checks: number = RENDER_CHECKS ): void {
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
