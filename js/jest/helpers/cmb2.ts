type FieldReports = {
	reported: string[];
	scrolled: string[];
};

/**
 * Record which fields show the browser's message, and which elements are scrolled to.
 *
 * Adds the element methods missing from jsdom.
 */
export function mockFieldReports(): FieldReports {
	const reports: FieldReports = {reported: [], scrolled: []};

	Object.assign( HTMLElement.prototype, {
		checkVisibility( this: HTMLElement ): boolean {
			return null === this.closest( '[hidden], .postbox.closed, .cmb-tab-panel:not(.show)' );
		},
		scrollIntoView( this: HTMLElement ): void {
			reports.scrolled.push( this.id );
		},
	} );
	jest.spyOn( HTMLInputElement.prototype, 'reportValidity' ).mockImplementation( function( this: HTMLInputElement ) {
		reports.reported.push( `${this.id} ${this.checkVisibility() ? 'visible' : 'hidden'}` );
		return false;
	} );

	return reports;
}

export function loadTabs(): void {
	jest.isolateModules( () => {
		require( '../../src/modules/cmb2/box-tabs' );
	} );
}

export function getField( id: string ): HTMLInputElement {
	const field = document.getElementById( id );
	if ( field instanceof HTMLInputElement ) {
		return field;
	}
	throw new Error( `No field: ${id}` );
}
