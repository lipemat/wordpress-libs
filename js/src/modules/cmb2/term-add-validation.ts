import {ADMIN} from '../../config';
import {clearCodeEditors, reportField, revealInvalidField, TERM_ADD_FORM} from '../../helpers/cmb2';


const BOXES = `${TERM_ADD_FORM} .cmb2-wrap`;

/**
 * Stop the click which adds a term when a field is invalid.
 *
 * Unexpected errors are logged, and never stop the save.
 *
 * @param ev - Click event from the term add form.
 */
function validateFields( ev: Event ): void {
	if ( ! ( ev.target instanceof Element ) || 'submit' !== ev.target.id ) {
		return;
	}

	try {
		const field = revealInvalidField( BOXES );
		if ( field instanceof Element ) {
			ev.preventDefault();
			ev.stopPropagation();
			reportField( field );
		}
	} catch ( error ) {
		console.error( error );
	}
}

/**
 * Empty code editors once a term is added, which core and CMB2 only do for other fields.
 *
 * @param _ev      - jQuery event.
 * @param xhr      - Finished request.
 * @param settings - Settings of the request.
 */
function resetCodeEditors( _ev: JQuery.TriggeredEvent, xhr: JQuery.jqXHR, settings: JQuery.AjaxSettings ): void {
	const isTermAdd = 'string' === typeof settings.data && settings.data.includes( 'action=add-tag' );
	if ( isTermAdd && ! xhr.responseText.includes( '<wp_error' ) ) {
		clearCodeEditors( BOXES );
	}
}

/**
 * Stop terms from being added while a CMB2 field is invalid.
 *
 * Pressing Enter in a field also clicks the button.
 *
 * @see \Lipe\Lib\CMB2\Box\Term_Add_Validation
 */
export function validateOnTermAdd(): void {
	if ( ADMIN.cmb2TermAddValidation.isEnabled ) {
		// Capture runs before the handler which core's `tags.js` adds to the button.
		document.querySelector( TERM_ADD_FORM )?.addEventListener( 'click', validateFields, {capture: true} );
		jQuery( document ).on( 'ajaxSuccess', resetCodeEditors );
	}
}
