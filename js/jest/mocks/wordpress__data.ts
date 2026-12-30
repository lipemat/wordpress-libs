type Actions = Record<string, ( ...args: string[] ) => void>;

export const PREFERENCES = new Map<string, unknown>();
export const ACTIONS: string[] = [];

const STORES: Record<string, Actions> = {
	'core/edit-post': {
		openGeneralSidebar( name ) {
			ACTIONS.push( `openGeneralSidebar ${name}` );
			showAfterRender( '#sidebar' );
		},
	},
	'core/editor': {
		closePublishSidebar() {
			ACTIONS.push( 'closePublishSidebar' );
		},
		toggleDistractionFree() {
			ACTIONS.push( 'toggleDistractionFree' );
			PREFERENCES.set( 'core/distractionFree', true !== PREFERENCES.get( 'core/distractionFree' ) );
		},
	},
	'core/preferences': {
		set( scope, name, value ) {
			ACTIONS.push( `set ${scope} ${name}` );
			PREFERENCES.set( `${scope}/${name}`, value );
			showAfterRender( '#pane' );
		},
	},
};

/**
 * React shows an opened area one render after its action.
 */
function showAfterRender( selector: string ): void {
	setTimeout( () => document.querySelector( selector )?.removeAttribute( 'hidden' ), 75 );
}

/**
 * Mock the editor's stores, which only exist on the block editor screen.
 */
export function dispatch( store: string ): Actions | undefined {
	return STORES[ store ];
}

export function select( store: string ): { get: ( scope: string, name: string ) => unknown } | undefined {
	return 'core/preferences' === store ? {
		get: ( scope, name ) => PREFERENCES.get( `${scope}/${name}` ),
	} : undefined;
}
