<?php
declare( strict_types=1 );

namespace Lipe\Lib\CMB2\Variation;

/**
 * Wysiwyg field variation.
 *
 * @author Mat Lipe
 * @since  5.0.0
 *
 * @phpstan-type MCE_OPTIONS array{
 *      wpautop?: bool,
 *      media_buttons?: bool,
 *      textarea_name?: string,
 *      textarea_rows?: int,
 *      tabindex?: int,
 *      editor_css?: string,
 *      editor_class?: string,
 *      teeny?: bool,
 *      dfw?: bool,
 *      tinymce?: bool,
 *      quicktags?: bool,
 *  }
 */
class Wysiwyg extends Text {
	/**
	 * Tinymce options.
	 *
	 * @link https://cmb2.io/docs/Field-Types#wysiwyg
	 *
	 * @var  MCE_OPTIONS
	 */
	protected(set) array $options = [];


	/**
	 * Options for the TinyMCE editor.
	 *
	 * @phpstan-param MCE_OPTIONS $options
	 *
	 * @param array               $options - Standard WP mce options.
	 *
	 * @return static
	 */
	public function options( array $options ): static {
		$this->options = $options;
		return $this;
	}


	/**
	 * Wysiwyg fields do not support required fields.
	 *
	 * @throws \LogicException - When called.
	 *
	 * @return never
	 */
	public function required(): never {
		/* translators: {field id} */
		throw new \LogicException( \sprintf( esc_html__( 'Wysiwyg fields do not support required fields. %s', 'lipe' ), esc_html( $this->id ) ) . '.' );
	}
}
