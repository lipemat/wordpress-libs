<?php
declare( strict_types=1 );

namespace Lipe\Lib\Theme;

use Lipe\WP_Unit\Utils\PrivateAccess;
use PHPUnit\Framework\Attributes\RequiresFunction;

/**
 * @author Mat Lipe
 * @since  December 2026
 *
 */
class Admin_IconsTest extends \WP_UnitTestCase {
	protected function tearDown(): void {
		if ( \function_exists( '_wp_register_default_icons' ) ) {
			_wp_register_default_icons();
		}

		parent::tearDown();
	}


	public function test_icon_requires_wp_72(): void {
		if ( \function_exists( 'wp_is_valid_icon_name' ) ) {
			$this->markTestSkipped( 'Admin icons are available in this WP version.' );
		}
		$this->expectDoingItWrong( 'Lipe\Lib\Theme\Admin_Icons::get_icon_config', 'WP 7.2+ is required to use Admin_Icons. (This message was added in version 6.1.0.)' );

		$this->assertSame( '', Admin_Icons::PIN->icon() );
	}


	public function test_svg_url_requires_wp_72(): void {
		if ( \function_exists( 'wp_is_valid_icon_name' ) ) {
			$this->markTestSkipped( 'Admin icons are available in this WP version.' );
		}
		$this->expectDoingItWrong( 'Lipe\Lib\Theme\Admin_Icons::get_icon_config', 'WP 7.2+ is required to use Admin_Icons. (This message was added in version 6.1.0.)' );

		$this->assertSame( '', Admin_Icons::PIN->svg_url() );
	}


	#[RequiresFunction( 'wp_is_valid_icon_name' )]
	public function test_cases_up_to_date(): void {
		$icons = \array_filter( \WP_Icons_Registry::get_instance()->get_registered_icons(), function( array $icon ): bool {
			return \str_starts_with( $icon['name'], 'core-admin/' );
		} );
		$this->assertCount( \count( $icons ), Admin_Icons::cases(), 'Admin icon cases are not up to date.' );
		foreach ( $icons as $icon ) {
			$this->assertNotNull( Admin_Icons::tryFrom( $icon['name'] ), \sprintf( 'Icon %s is not registered.', $icon['name'] ) );
		}
	}


	#[RequiresFunction( 'wp_is_valid_icon_name' )]
	public function test_icon(): void {
		$config = PrivateAccess::in()->call_private_method( Admin_Icons::PIN, 'get_icon_config' );
		$svg = \str_replace( [ "\n", "\t" ], '', $config['content'] );

		$this->assertStringContainsString( '<svg', $svg );
		$this->assertEqualHTML( '<i class="wp-core-icon icon-core-admin-pin">' . $svg . '</i>', Admin_Icons::PIN->icon() );
	}


	#[RequiresFunction( 'wp_is_valid_icon_name' )]
	public function test_icon_not_found(): void {
		$this->expectDoingItWrong( 'Lipe\Lib\Theme\Admin_Icons::get_icon_config', 'Icon core-admin/pin not found. (This message was added in version 6.1.0.)' );

		$all = PrivateAccess::in()->get_private_property( \WP_Icons_Registry::get_instance(), 'registered_icons' );
		unset( $all['core-admin/pin'] );
		PrivateAccess::in()->set_private_property( \WP_Icons_Registry::get_instance(), 'registered_icons', $all );

		$this->assertSame( '', Admin_Icons::PIN->icon() );
	}


	#[RequiresFunction( 'wp_is_valid_icon_name' )]
	public function test_svg_url(): void {
		$this->assertStringStartsWith( 'http://wp-libs.loc/wp-includes/', Admin_Icons::PIN->svg_url() );
		$this->assertStringEndsWith( '.svg', Admin_Icons::PIN->svg_url() );
	}
}
