import {ADMIN} from '../../config';


/**
 * Store the active panel in the referer fields so it is restored after save.
 *
 * @param panel - Active panel identifier.
 */
function updateReferer( panel: string ): void {
	try {
		document.querySelectorAll<HTMLInputElement>( '[name="_wp_http_referer"]' ).forEach( redirect => {
			// Core's `wp_referer_field()` outputs a root-relative URL.
			const url = new URL( redirect.value, window.location.origin );
			url.searchParams.set( ADMIN.cmb2BoxTabs.field, panel );
			redirect.value = url.toString();
		} );
	} catch ( error ) {
		console.error( error );
	}
}

/**
 * Mark a tab as active and clear the active state from its siblings.
 *
 * @param li - Tab list item.
 */
function activateTab( li: HTMLElement ): void {
	Array.from( li.parentElement?.children ?? [] ).forEach( sibling => {
		sibling.classList.toggle( 'cmb-tab-active', sibling === li );
	} );
}

/**
 * Get every panel in the same box as the tab.
 *
 * @param li - Tab list item.
 */
function getPanels( li: HTMLElement ): Element[] {
	const wrapper = li.closest( '.cmb-tabs' )?.querySelector( '.cmb2-wrap-tabs' );
	return Array.from( wrapper?.querySelectorAll( '.cmb-tab-panel' ) ?? [] );
}

/**
 * Does the panel belong to the tab?
 *
 * Compares the full identifier, which may contain spaces or start with another.
 *
 * @param el - Panel element.
 * @param li - Tab list item.
 */
function isTabPanel( el: Element, li: HTMLElement ): boolean {
	return ` ${el.className} `.includes( ` cmb-tab-panel-${li.dataset.panel ?? ''} ` );
}

/**
 * Show the panel matching the tab and hide all others in the same box.
 *
 * @param li - Tab list item.
 */
function showPanel( li: HTMLElement ): void {
	getPanels( li ).forEach( el => {
		el.classList.toggle( 'show', isTabPanel( el, li ) );
	} );
}

/**
 * Switch to a tab.
 *
 * @param li - Tab list item.
 */
function switchTab( li: HTMLElement ): void {
	updateReferer( li.dataset.panel ?? '' );
	activateTab( li );
	showPanel( li );
}

/**
 * Does the tab's panel hold a field which fails browser validation?
 *
 * Reads `validity` because `checkValidity()` would fire another `invalid` event.
 *
 * @param li - Tab list item.
 */
function hasInvalidField( li: HTMLElement ): boolean {
	const panel = getPanels( li ).find( el => isTabPanel( el, li ) );
	const fields = panel?.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>( 'input, select, textarea' );
	return Array.from( fields ?? [] ).some( field => field.willValidate && ! field.validity.valid );
}

/**
 * Switch tabs when a tab link is clicked.
 *
 * @param ev - Click event from the tabs container.
 */
function handleClick( ev: Event ): void {
	const link = ( ev.target instanceof Element ) ? ev.target.closest( 'a' ) : null;
	const li = link?.parentElement;
	if ( ! ( li instanceof HTMLElement ) ) {
		return;
	}
	ev.preventDefault();
	switchTab( li );
}

/**
 * Show the first tab holding an invalid field, unless the active tab has one.
 *
 * Runs once per invalid field, before the browser focuses one and shows its message.
 *
 * @param nav - Tabs container.
 */
function showInvalidTab( nav: Element ): void {
	const invalid = Array.from( nav.querySelectorAll<HTMLElement>( 'li' ) ).filter( hasInvalidField );
	if ( 0 < invalid.length && ! invalid.some( li => li.classList.contains( 'cmb-tab-active' ) ) ) {
		switchTab( invalid[ 0 ] );
	}
}

/**
 * Attach listeners to every CMB2 box tabs container.
 */
function init(): void {
	document.querySelectorAll( `[data-js="${ADMIN.cmb2BoxTabs.dataJs}"]` ).forEach( el => {
		el.addEventListener( 'click', handleClick );
		// The `invalid` event does not bubble.
		el.closest( '.cmb-tabs' )?.addEventListener( 'invalid', () => showInvalidTab( el ), {capture: true} );
	} );
}

if ( 'loading' === document.readyState ) {
	document.addEventListener( 'DOMContentLoaded', init );
} else {
	init();
}
