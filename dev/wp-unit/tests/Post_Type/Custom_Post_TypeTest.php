<?php
declare( strict_types=1 );

namespace Lipe\Lib\Post_Type;

use Lipe\Lib\Theme\AdminIcons;
use Lipe\Lib\Theme\Dashicons;
use Lipe\WP_Unit\Utils\PrivateAccess;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * @author Mat Lipe
 * @since  August 2024
 *
 */
class Custom_Post_TypeTest extends \WP_UnitTestCase {

	public function test_labels(): void {
		$cpt = new Post_Type( 'wp-unit-testing' );
		$labels = $cpt->labels( 'Testing', 'Testings' );

		$this->assertSame( 'Testing', $labels->get_label( Labels::SINGULAR_NAME ) );
		$this->assertSame( 'Testings', $labels->get_label( Labels::NAME ) );
		$labels = $cpt->labels();
		$this->assertSame( 'Testing', $labels->get_label( Labels::SINGULAR_NAME ) );
		$this->assertSame( 'Testings', $labels->get_label( Labels::NAME ) );

		$cpt = new Post_Type( 'wp-unit-testing' );
		$labels = $cpt->labels();
		$this->assertSame( 'Wp Unit Testing', $labels->get_label( Labels::SINGULAR_NAME ) );
		$this->assertSame( 'Wp Unit Testings', $labels->get_label( Labels::NAME ) );

		$cpt = new Post_Type( 'wp_unit_testing' );
		$labels = $cpt->labels();
		$this->assertSame( 'Wp Unit Testing', $labels->get_label( Labels::SINGULAR_NAME ) );
		$this->assertSame( 'Wp Unit Testings', $labels->get_label( Labels::NAME ) );
	}


	public function test_get_get_post_type_labels(): void {
		$cpt = new Post_Type( 'wp-unit-testing' );
		$cpt->labels( 'Testing', 'Testings' );

		$generated = call_private_method( $cpt, 'get_post_type_labels' );
		$this->assertSame( 'Testing', $generated[ Labels::SINGULAR_NAME ] );
		$this->assertSame( 'Testings', $generated[ Labels::NAME ] );
		$cpt->labels();
		$generated = call_private_method( $cpt, 'get_post_type_labels' );
		$this->assertSame( 'Testing', $generated[ Labels::SINGULAR_NAME ] );
		$this->assertSame( 'Testings', $generated[ Labels::NAME ] );

		$cpt = new Post_Type( 'wp-unit-testing' );
		$cpt->labels();
		$generated = call_private_method( $cpt, 'get_post_type_labels' );
		$this->assertSame( 'Wp Unit Testing', $generated[ Labels::SINGULAR_NAME ] );
		$this->assertSame( 'Wp Unit Testings', $generated[ Labels::NAME ] );

		$cpt = new Post_Type( 'wp_unit_testing' );
		$generated = call_private_method( $cpt, 'get_post_type_labels' );
		$this->assertSame( 'Wp Unit Testing', $generated[ Labels::SINGULAR_NAME ] );
		$this->assertSame( 'Wp Unit Testings', $generated[ Labels::NAME ] );
	}


	public function test_automatic_rewrite_disabled(): void {
		$cpt = new Post_Type( 'wp-unit-testing' );
		$cpt->public( false );
		$this->assertFalse( $cpt->register_args->rewrite );

		$cpt = new Post_Type( 'wp-unit-testing' );
		$cpt->publicly_queryable( false );
		$this->assertFalse( $cpt->register_args->rewrite );

		$cpt = new Post_Type( 'wp-unit-testing' );
		$cpt->rewrite( true );
		$cpt->public( false );
		$this->assertTrue( $cpt->register_args->rewrite );
		$cpt->publicly_queryable( false );
		$this->assertFalse( $cpt->register_args->rewrite );
	}


	public function test_randomable_passed_to_registration(): void {
		$registered = [];
		add_filter( 'register_post_type_args', function( array $args ) use ( &$registered ) {
			$registered = $args;
			return $args;
		} );
		$cpt = new Post_Type( 'wp-unit-testing' );
		$cpt->randomable( true );
		PrivateAccess::in()->call_private_method( $cpt, 'register' );

		$this->assertTrue( $registered['randomable'] );
	}


	public function test_randomable_false_by_default(): void {
		$cpt = new Post_Type( 'wp-unit-testing' );
		$args = PrivateAccess::in()->call_private_method( $cpt, 'get_post_type_args' );
		$this->assertArrayHasKey( 'has_archive', $args );
		$this->assertFalse( $args['randomable'] );

		$cpt->randomable( true );
		$this->assertTrue( PrivateAccess::in()->call_private_method( $cpt, 'get_post_type_args' )['randomable'] );
	}


	#[DataProvider( 'providerMenuIcons' )]
	public function test_show_in_menu_icon( string|Dashicons|AdminIcons $icon, string $expected, string $message ): void {
		$cpt = new Post_Type( 'wp-unit-testing' );
		$cpt->show_in_menu( $icon );

		$this->assertSame( $expected, $cpt->register_args->menu_icon, $message );
	}


	public function test_add_support(): void {
		$cpt = new Post_Type( 'wp-unit-testing' );
		$cpt->add_support( Register_Post_Type::SUPPORTS_TRACKBACKS );
		$this->assertSame( [
			...Post_Type::DEFAULT_SUPPORTS,
			Register_Post_Type::SUPPORTS_TRACKBACKS,
		], $cpt->register_args->supports );

		$cpt->add_support( Register_Post_Type::SUPPORTS_POST_FORMATS );
		$this->assertSame( [
			...Post_Type::DEFAULT_SUPPORTS,
			Register_Post_Type::SUPPORTS_TRACKBACKS,
			Register_Post_Type::SUPPORTS_POST_FORMATS,
		], $cpt->register_args->supports );

		$cpt->add_support( Register_Post_Type::SUPPORTS_EDITOR_NOTES );
		$this->assertSame( [
			...Post_Type::DEFAULT_SUPPORTS,
			Register_Post_Type::SUPPORTS_TRACKBACKS,
			Register_Post_Type::SUPPORTS_POST_FORMATS,
			'editor' => [
				'notes' => true,
			],
		], $cpt->register_args->supports );

		$cpt->add_support( [ 'editor' => [ 'default-mode' => 'template-locked' ] ] );
		$this->assertEqualSets( [
			...Post_Type::DEFAULT_SUPPORTS,
			Register_Post_Type::SUPPORTS_TRACKBACKS,
			Register_Post_Type::SUPPORTS_POST_FORMATS,
			'editor' => [
				'notes'        => true,
				'default-mode' => 'template-locked',
			],
		], $cpt->register_args->supports );
	}


	public function test_remove_support(): void {
		$cpt = new Post_Type( 'wp-unit-testing' );
		$cpt->add_support( Register_Post_Type::SUPPORTS_TRACKBACKS );
		$cpt->add_support( Register_Post_Type::SUPPORTS_POST_FORMATS );
		$cpt->add_support( Register_Post_Type::SUPPORTS_EDITOR_NOTES );
		$cpt->add_support( [ 'editor' => [ 'default-mode' => 'template-locked' ] ] );
		$this->assertSame( [
			...Post_Type::DEFAULT_SUPPORTS,
			Register_Post_Type::SUPPORTS_TRACKBACKS,
			Register_Post_Type::SUPPORTS_POST_FORMATS,
			'editor' => [
				'notes'        => true,
				'default-mode' => 'template-locked',
			],
		], $cpt->register_args->supports );

		$cpt->remove_support( Register_Post_Type::SUPPORTS_TRACKBACKS );
		$this->assertEqualSets( [
			...Post_Type::DEFAULT_SUPPORTS,
			Register_Post_Type::SUPPORTS_POST_FORMATS,
			'editor' => [
				'notes'        => true,
				'default-mode' => 'template-locked',
			],
		], $cpt->register_args->supports );

		$cpt->remove_support( Register_Post_Type::SUPPORTS_EDITOR_NOTES );
		$this->assertEqualSets( [
			...Post_Type::DEFAULT_SUPPORTS,
			Register_Post_Type::SUPPORTS_POST_FORMATS,
			'editor' => [
				'default-mode' => 'template-locked',
			],
		], $cpt->register_args->supports );
	}


	/**
	 * @param array<string, int>    $counts
	 * @param array<string, string> $expected
	 */
	#[DataProvider( 'providerBulkMessages' )]
	public function test_bulk_messages_use_labels( string $singular, string $plural, array $counts, array $expected, string $message ): void {
		$cpt = new Post_Type( 'wp-unit-testing' );
		$cpt->labels( $singular, $plural );

		$messages = apply_filters( 'bulk_post_updated_messages', [], $counts );

		$this->assertSame( $expected, $messages['wp-unit-testing'], $message );
	}


	/**
	 * @return array<string, array{icon: string|Dashicons|AdminIcons, expected: string, message: string}>
	 */
	public static function providerMenuIcons(): array {
		return [
			'String'      => [
				'icon'     => 'dashicons-heart',
				'expected' => 'dashicons-heart',
				'message'  => 'String icon should pass through unchanged.',
			],
			'Dashicons'   => [
				'icon'     => Dashicons::MEGAPHONE,
				'expected' => 'dashicons-megaphone',
				'message'  => 'Dashicons enum should resolve to its class name.',
			],
			'Admin Icons' => [
				'icon'     => AdminIcons::PIN,
				'expected' => 'core-admin/pin',
				'message'  => 'Admin_Icons enum should resolve to its registered icon name.',
			],
		];
	}


	/**
	 * @return array<string, array{singular: string, plural: string, counts: array<string, int>, expected: array<string, string>, message: string}>
	 */
	public static function providerBulkMessages(): array {
		return [
			'One Item'      => [
				'singular' => 'Mouse',
				'plural'   => 'Mice',
				'counts'   => [
					'updated'   => 1,
					'locked'    => 1,
					'deleted'   => 1,
					'trashed'   => 1,
					'untrashed' => 1,
				],
				'expected' => [
					'updated'   => '%s Mouse updated.',
					'locked'    => '%s Mouse not updated, somebody is editing it.',
					'deleted'   => '%s Mouse permanently deleted.',
					'trashed'   => '%s Mouse moved to the Trash.',
					'untrashed' => '%s Mouse restored from the Trash.',
				],
				'message'  => 'A count of one should use the singular label.',
			],
			'Several Items' => [
				'singular' => 'Mouse',
				'plural'   => 'Mice',
				'counts'   => [
					'updated'   => 2,
					'locked'    => 3,
					'deleted'   => 11,
					'trashed'   => 21,
					'untrashed' => 1_000,
				],
				'expected' => [
					'updated'   => '%s Mice updated.',
					'locked'    => '%s Mice not updated, somebody is editing them.',
					'deleted'   => '%s Mice permanently deleted.',
					'trashed'   => '%s Mice moved to the Trash.',
					'untrashed' => '%s Mice restored from the Trash.',
				],
				'message'  => 'Counts above one should use the plural label.',
			],
			'Mixed Counts'  => [
				'singular' => 'Mouse',
				'plural'   => 'Mice',
				'counts'   => [
					'updated'   => 0,
					'locked'    => 1,
					'deleted'   => 0,
					'trashed'   => 1,
					'untrashed' => 0,
				],
				'expected' => [
					'updated'   => '%s Mice updated.',
					'locked'    => '%s Mouse not updated, somebody is editing it.',
					'deleted'   => '%s Mice permanently deleted.',
					'trashed'   => '%s Mouse moved to the Trash.',
					'untrashed' => '%s Mice restored from the Trash.',
				],
				'message'  => 'Each message should follow its own count, and zero is plural.',
			],
			'Percent Label' => [
				'singular' => '100% %1$s Deal',
				'plural'   => '100% %1$s Deals',
				'counts'   => [
					'updated'   => 1,
					'locked'    => 2,
					'deleted'   => 1,
					'trashed'   => 2,
					'untrashed' => 1,
				],
				'expected' => [
					'updated'   => '%s 100% %1$s Deal updated.',
					'locked'    => '%s 100% %1$s Deals not updated, somebody is editing them.',
					'deleted'   => '%s 100% %1$s Deal permanently deleted.',
					'trashed'   => '%s 100% %1$s Deals moved to the Trash.',
					'untrashed' => '%s 100% %1$s Deal restored from the Trash.',
				],
				'message'  => 'Percent characters in a label should pass through unchanged.',
			],
		];
	}
}
