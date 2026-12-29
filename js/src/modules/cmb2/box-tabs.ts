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
 * @param li - Clicked tab list item.
 */
function activateTab( li: HTMLElement ): void {
	Array.from( li.parentElement?.children ?? [] ).forEach( sibling => {
		sibling.classList.toggle( 'cmb-tab-active', sibling === li );
	} );
}

/**
 * Show the panel matching the tab and hide all others in the same box.
 *
 * @param li    - Clicked tab list item.
 * @param panel - Panel identifier to show.
 */
function showPanel( li: HTMLElement, panel: string ): void {
	const wrapper = li.closest( '.cmb-tabs' )?.querySelector( '.cmb2-wrap-tabs' );
	wrapper?.querySelectorAll( '.cmb-tab-panel' ).forEach( el => {
		el.classList.toggle( 'show', el.className.includes( 'cmb-tab-panel-' + panel ) );
	} );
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
	const panel = li.dataset.panel ?? '';
	updateReferer( panel );
	activateTab( li );
	showPanel( li, panel );
}

/**
 * Attach click listeners to every CMB2 box tabs container.
 */
function init(): void {
	document.querySelectorAll( `[data-js="${ADMIN.cmb2BoxTabs.dataJs}"]` ).forEach( el => {
		el.addEventListener( 'click', handleClick );
	} );
}

if ( 'loading' === document.readyState ) {
	document.addEventListener( 'DOMContentLoaded', init );
} else {
	init();
}
