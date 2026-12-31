type Handler = ( ev: unknown, ...args: unknown[] ) => void;

type MockCollection = {
	on: ( events: string, handler: Handler ) => MockCollection;
	trigger: ( event: string, args?: unknown[] ) => MockCollection;
};

const HANDLERS = new WeakMap<Node, Array<{ event: string; handler: Handler }>>();

/**
 * Mock the jQuery which WordPress loads.
 *
 * Like the real one, handlers receive native events, but native listeners miss triggered events.
 */
export function mockJQuery( target: Node ): MockCollection {
	return {
		on( events, handler ) {
			events.split( ' ' ).forEach( event => {
				target.addEventListener( event, handler );
				HANDLERS.set( target, [ ...HANDLERS.get( target ) ?? [], {event, handler} ] );
			} );
			return this;
		},
		trigger( event, args = [] ) {
			for ( let node: Node | null = target; node instanceof Node; node = node.parentNode ) {
				HANDLERS.get( node )?.filter( entry => event === entry.event ).forEach( ( {handler} ) => handler( {type: event}, ...args ) );
			}
			return this;
		},
	};
}
