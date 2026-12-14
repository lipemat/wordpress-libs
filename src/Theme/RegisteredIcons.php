<?php
declare( strict_types=1 );

namespace Lipe\Lib\Theme;

/**
 * Shared rendering for enums backed by `WP_Icons_Registry` icon names.
 *
 * @author Mat Lipe
 * @since  6.1.0
 */
trait RegisteredIcons {
	/**
	 * Get the registered icon data in a way which handles WP versions
	 * and missing icons gracefully.
	 *
	 * @return ?array{content: string, path: string}
	 */
	abstract protected function get_icon_config(): ?array;


	/**
	 * Generate an HTML icon tag for the icon.
	 *
	 * @param string|\BackedEnum $class_name - Optional custom CSS class to add to the icon.
	 *
	 * @return string
	 */
	public function icon( string|\BackedEnum $class_name = '' ): string {
		$config = $this->get_icon_config();
		if ( null === $config ) {
			return '';
		}

		$classes = new Class_Names( [
			'wp-core-icon',
			'icon-' . \str_replace( '/', '-', $this->value ),
			$class_name,
		] );
		$svg = \str_replace( [ "\n", "\t" ], '', $config['content'] );

		return '<i class="' . $classes . '">' . $svg . '</i>';
	}


	/**
	 * Get the URL to the SVG file for the icon.
	 *
	 * @return string
	 */
	public function svg_url(): string {
		$config = $this->get_icon_config();
		if ( null === $config ) {
			return '';
		}

		return site_url( \str_replace( wp_normalize_path( ABSPATH ), '', wp_normalize_path( $config['path'] ) ) );
	}
}
