<?php
declare( strict_types=1 );

namespace Lipe\Lib\Libs\Scripts;

use PHPUnit\Framework\Attributes\CoversClass;

/**
 * @author Mat Lipe
 */
#[CoversClass( ScriptHandles::class )]
final class ScriptHandlesTest extends \WP_UnitTestCase {

	public function test_admin_config_translates_invalid_tab_label(): void {
		$this->assertSame( 'Has errors', self::get_invalid_label(), 'Label is missing without a translation.' );

		add_filter( 'gettext_lipe', fn( string $translation, string $text ): string => 'Has errors' === $text ? 'Contiene errores' : $translation, 10, 2 );

		$this->assertSame( 'Contiene errores', self::get_invalid_label(), 'Label is not translated.' );
	}


	private static function get_invalid_label(): ?string {
		return ScriptHandles::ADMIN->js_config()['LIPE_LIBS_ADMIN_CONFIG']['cmb2BoxTabs']['invalidLabel'] ?? null;
	}
}
