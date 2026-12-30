<?php
declare( strict_types=1 );

namespace Lipe\Lib\CMB2\Box;

use Lipe\Lib\CMB2\Box;
use Lipe\Lib\Libs\Scripts\ScriptHandles;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * @author Mat Lipe
 */
#[CoversClass( Block_Editor_Validation::class )]
final class Block_Editor_ValidationTest extends \WP_UnitTestCase {
	#[DataProvider( 'providerScreens' )]
	public function test_script_loads_with_box( string $screen, bool $is_block_editor, bool $expected, string $message ): void {
		self::set_screen( $screen, $is_block_editor );
		$box = self::create_box();
		$this->assertFalse( self::is_script_enqueued(), 'Script loaded before a box rendered.' );

		self::render( $box );

		$this->assertSame( $expected, self::is_script_enqueued(), $message );
	}


	public function test_script_loads_with_tabbed_box(): void {
		self::set_screen( 'post', true );
		$box = self::create_box();
		$box->add_tab( 'one', 'One' );

		self::render( $box );

		$this->assertTrue( self::is_script_enqueued() );
	}


	public function test_opt_out(): void {
		self::set_screen( 'post', true );
		add_filter( 'lipe/lib/cmb2/box/block-editor-validation', fn(): bool => false );

		self::render( self::create_box() );

		$this->assertFalse( self::is_script_enqueued(), 'Script loaded for a site which opted out.' );
		$this->assertFalse( self::get_config()['isEnabled'], 'Script loaded by another feature should not validate.' );
	}


	#[DataProvider( 'providerPostTypes' )]
	public function test_opt_out_of_post_type( string $post_type, bool $expected, string $message ): void {
		add_filter( 'lipe/lib/cmb2/box/block-editor-validation', fn( bool $enabled, string $type ): bool => 'page' !== $type, 10, 2 );
		self::set_screen( $post_type, true );

		$config = self::get_config();

		$this->assertSame( $expected, $config['isEnabled'], $message );
	}


	public function test_config_disabled_without_screen(): void {
		$GLOBALS['current_screen'] = null;

		$this->assertFalse( self::get_config()['isEnabled'] );
	}


	public function test_config_message(): void {
		$this->assertSame( 'A meta box field needs attention.', self::get_config()['message'] );
	}


	public function test_config_translates_message(): void {
		add_filter( 'gettext_lipe', fn( string $translation, string $text ): string => 'A meta box field needs attention.' === $text ? 'Un campo necesita atención.' : $translation, 10, 2 );

		$config = self::get_config();

		$this->assertSame( 'Un campo necesita atención.', $config['message'] );
	}


	private static function create_box(): Box {
		$box = new Box( 'validated', [ 'post' ], 'Validated' );
		$box->field( 'text', 'Text' )
		    ->text()
		    ->required();
		return $box;
	}


	private static function render( Box $box ): void {
		cmb2_get_metabox_form( $box->get_cmb2_box() );
	}


	private static function set_screen( string $screen, bool $is_block_editor ): void {
		set_current_screen( $screen );
		get_current_screen()->is_block_editor( $is_block_editor );
	}


	private static function is_script_enqueued(): bool {
		return wp_script_is( ScriptHandles::BLOCK_EDITOR->value );
	}


	/**
	 * @return array{isEnabled: bool, message: string}
	 */
	private static function get_config(): array {
		return ScriptHandles::BLOCK_EDITOR->js_config()['LIPE_LIBS_BLOCK_EDITOR_CONFIG']['cmb2Validation'];
	}


	/**
	 * @return array<string, array{screen: string, is_block_editor: bool, expected: bool, message: string}>
	 */
	public static function providerScreens(): array {
		return [
			'block-editor'   => [
				'screen'          => 'post',
				'is_block_editor' => true,
				'expected'        => true,
				'message'         => 'Script is missing from the block editor.',
			],
			'classic-editor' => [
				'screen'          => 'post',
				'is_block_editor' => false,
				'expected'        => false,
				'message'         => 'Script should not load in the classic editor.',
			],
			'options-page'   => [
				'screen'          => 'toplevel_page_settings',
				'is_block_editor' => false,
				'expected'        => false,
				'message'         => 'Script should not load on an options page.',
			],
		];
	}


	/**
	 * @return array<string, array{post_type: string, expected: bool, message: string}>
	 */
	public static function providerPostTypes(): array {
		return [
			'opted-out' => [
				'post_type' => 'page',
				'expected'  => false,
				'message'   => 'Post type which opted out is validated.',
			],
			'other'     => [
				'post_type' => 'post',
				'expected'  => true,
				'message'   => 'Post type which did not opt out is not validated.',
			],
		];
	}
}
