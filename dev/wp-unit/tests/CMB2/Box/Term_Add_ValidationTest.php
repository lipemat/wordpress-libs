<?php
declare( strict_types=1 );

namespace Lipe\Lib\CMB2\Box;

use Lipe\Lib\CMB2\Term_Box;
use Lipe\Lib\Libs\Scripts\ScriptHandles;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * @author Mat Lipe
 */
#[CoversClass( Term_Add_Validation::class )]
final class Term_Add_ValidationTest extends \WP_UnitTestCase {
	#[DataProvider( 'providerScreens' )]
	public function test_script_loads_with_box( string $screen, bool $expected, string $message ): void {
		set_current_screen( $screen );
		$box = self::create_box();
		$this->assertFalse( self::is_script_enqueued(), 'Script loaded before a box rendered.' );

		self::render( $box );

		$this->assertSame( $expected, self::is_script_enqueued(), $message );
		$this->assertSame( $expected, self::is_enabled_in_config(), 'Config does not match the screen.' );
	}


	public function test_opt_out(): void {
		set_current_screen( 'edit-category' );
		add_filter( 'lipe/lib/cmb2/box/term-add-validation', fn(): bool => false );

		self::render( self::create_box() );

		$this->assertFalse( self::is_script_enqueued(), 'Script loaded for a site which opted out.' );
		$this->assertFalse( self::is_enabled_in_config(), 'Script loaded by another feature should not validate.' );
	}


	public function test_opt_out_keeps_script_of_tabs(): void {
		set_current_screen( 'edit-category' );
		add_filter( 'lipe/lib/cmb2/box/term-add-validation', fn(): bool => false );
		$box = self::create_box( 'term-add-tabbed' );
		$box->add_tab( 'one', 'One' );

		self::render( $box );

		$this->assertTrue( self::is_script_enqueued(), 'Tabs should still load the script.' );
		$this->assertStringContainsString( '"cmb2TermAddValidation":{"isEnabled":false}', wp_scripts()->get_data( ScriptHandles::ADMIN->value, 'data' ), 'Printed config should not validate.' );
	}


	#[DataProvider( 'providerTaxonomies' )]
	public function test_opt_out_of_taxonomy( string $taxonomy, bool $expected, string $message ): void {
		add_filter( 'lipe/lib/cmb2/box/term-add-validation', fn( bool $enabled, string $current ): bool => 'post_tag' !== $current, 10, 2 );
		set_current_screen( "edit-{$taxonomy}" );

		$actual = self::is_enabled_in_config();

		$this->assertSame( $expected, $actual, $message );
	}


	public function test_config_disabled_without_screen(): void {
		$GLOBALS['current_screen'] = null;

		$this->assertFalse( self::is_enabled_in_config() );
	}


	private static function create_box( string $id = 'term-add' ): Term_Box {
		$box = new Term_Box( $id, [ 'category', 'post_tag' ], 'Validated' );
		$box->field( 'text', 'Text' )
		    ->text()
		    ->required();
		return $box;
	}


	private static function render( Term_Box $box ): void {
		cmb2_get_metabox_form( $box->get_cmb2_box() );
	}


	private static function is_script_enqueued(): bool {
		return wp_script_is( ScriptHandles::ADMIN->value );
	}


	private static function is_enabled_in_config(): ?bool {
		return ScriptHandles::ADMIN->js_config()['LIPE_LIBS_ADMIN_CONFIG']['cmb2TermAddValidation']['isEnabled'] ?? null;
	}


	/**
	 * @return array<string, array{screen: string, expected: bool, message: string}>
	 */
	public static function providerScreens(): array {
		return [
			'term-add'     => [
				'screen'   => 'edit-category',
				'expected' => true,
				'message'  => 'Script is missing from the term add screen.',
			],
			'term-edit'    => [
				'screen'   => 'term.php',
				'expected' => false,
				'message'  => 'Script should not load on the term edit screen.',
			],
			'post'         => [
				'screen'   => 'post',
				'expected' => false,
				'message'  => 'Script should not load on the post screen.',
			],
			'options-page' => [
				'screen'   => 'toplevel_page_settings',
				'expected' => false,
				'message'  => 'Script should not load on an options page.',
			],
		];
	}


	/**
	 * @return array<string, array{taxonomy: string, expected: bool, message: string}>
	 */
	public static function providerTaxonomies(): array {
		return [
			'opted-out' => [
				'taxonomy' => 'post_tag',
				'expected' => false,
				'message'  => 'Taxonomy which opted out is validated.',
			],
			'other'     => [
				'taxonomy' => 'category',
				'expected' => true,
				'message'  => 'Taxonomy which did not opt out is not validated.',
			],
		];
	}
}
