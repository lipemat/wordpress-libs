export type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/**
 * Get the fields in a container which should be validated.
 *
 * Skips the hidden row which CMB2 copies when adding to a repeatable field, but only
 * in the block editor, because the browser validates the row when submitting other forms.
 *
 * @param container - Element holding the fields.
 */
export function getFields( container: ParentNode ): Field[] {
	return Array.from( container.querySelectorAll<Field>( 'input, select, textarea' ) ).filter( field => {
		return null === field.closest( 'form[class*="metabox-location-"] .empty-row' );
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
