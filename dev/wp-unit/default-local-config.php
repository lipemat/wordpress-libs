<?php
/**
 * Sensible defaults for local-config.php.
 *
 * Loaded if no local-config.php is provided.
 */

$root = dirname( __DIR__, 8 );

// Use in-memory object cache if available.
if ( ! \defined( 'OBJECT_CACHE_HANDLER' ) && \file_exists( \dirname( __DIR__, 3 ) . '/mu-plugins/src/Cache/In_Memory_Store.php' ) ) {
	\define( 'OBJECT_CACHE_HANDLER', 'in-memory.php' );
}

define( 'BOOTSTRAP', 'E:/SVN/wp-unit/includes/bootstrap.php' );
define( 'DB_HOST', 'localhost' );
define( 'DB_NAME', 'wordpress' );
define( 'DB_PASSWORD', getenv( 'WP_LIBS_DB_PASS' ) );
define( 'DB_USER', 'wplibs' );
define( 'DOMAIN_CURRENT_SITE', 'wp-libs.loc' );
define( 'WP_TESTS_DOMAIN', 'wp-libs.loc' );
define( 'WP_TESTS_EMAIL', 'unit-tests@test.com' );
define( 'WP_TESTS_TITLE', 'WP Libs unit tests' );
define( 'WP_UNIT_DIR', 'E:/SVN/wp-unit' );
define( 'WP_DEBUG', true );

define( 'ABSPATH', $root . '/wp/' );

// To suppress PHPStorm inspection errors.
define( 'SCRIPT_DEBUG', false );
