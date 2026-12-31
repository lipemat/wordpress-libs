<?php
declare( strict_types=1 );

namespace Lipe\Lib\CMB2\Box;

use Lipe\Lib\Container\Hooks;
use Lipe\Lib\Container\Instance;
use Lipe\Lib\Libs\Scripts;
use Lipe\Lib\Libs\Scripts\ScriptHandles;

/**
 * Stop terms from being added while a CMB2 field is invalid.
 *
 * The term add screen sends its form by AJAX, which skips
 * the browser's validation.
 *
 * @author Mat Lipe
 * @since  6.4.0
 */
class Term_Add_Validation {
	use Hooks;
	use Instance;

	/**
	 * Called via self::init_once() when a box is registered.
	 *
	 * @return void
	 */
	protected function hook(): void {
		add_action( 'cmb2_before_form', $this->load_script( ... ), 10, 0 );
	}


	/**
	 * Load the script when a box renders on the term add screen.
	 *
	 * @action cmb2_before_form 10 0
	 *
	 * @return void
	 */
	public function load_script(): void {
		if ( $this->is_enabled() ) {
			Scripts::in()->enqueue_script( ScriptHandles::ADMIN );
		}
	}


	/**
	 * Are fields validated on the current screen?
	 *
	 * @return bool
	 */
	public function is_enabled(): bool {
		$screen = \function_exists( 'get_current_screen' ) ? get_current_screen() : null;
		if ( ! $screen instanceof \WP_Screen || 'edit-tags' !== $screen->base ) {
			return false;
		}

		/**
		 * Filter whether an invalid CMB2 field stops a term from being added.
		 *
		 * @param bool   $enabled  - Whether to validate fields. Default true.
		 * @param string $taxonomy - Taxonomy the term is added to.
		 */
		return true === apply_filters( 'lipe/lib/cmb2/box/term-add-validation', true, $screen->taxonomy );
	}
}
