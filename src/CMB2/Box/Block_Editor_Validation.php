<?php
declare( strict_types=1 );

namespace Lipe\Lib\CMB2\Box;

use Lipe\Lib\Container\Hooks;
use Lipe\Lib\Container\Instance;
use Lipe\Lib\Libs\Scripts;
use Lipe\Lib\Libs\Scripts\ScriptHandles;

/**
 * Stop block editor saves while a CMB2 field is invalid.
 *
 * The block editor sends meta boxes in the background, which skips
 * the browser's validation.
 *
 * @author Mat Lipe
 * @since  6.4.0
 */
class Block_Editor_Validation {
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
	 * Load the script when a box renders in the block editor.
	 *
	 * @action cmb2_before_form 10 0
	 *
	 * @return void
	 */
	public function load_script(): void {
		if ( $this->is_enabled() ) {
			Scripts::in()->enqueue_script( ScriptHandles::BLOCK_EDITOR );
		}
	}


	/**
	 * Are fields validated on the current screen?
	 *
	 * @return bool
	 */
	public function is_enabled(): bool {
		if ( ! Scripts::in()->is_block_editor() ) {
			return false;
		}

		/**
		 * Filter whether an invalid CMB2 field stops the block editor from saving.
		 *
		 * @param bool   $enabled   - Whether to validate fields. Default true.
		 * @param string $post_type - Post type being edited.
		 */
		return true === apply_filters( 'lipe/lib/cmb2/box/block-editor-validation', true, get_current_screen()->post_type ?? '' );
	}
}
