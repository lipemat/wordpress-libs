<?php
declare( strict_types=1 );

namespace Lipe\Lib\Rest_Api;

use Lipe\Lib\Rest_Api\Schema\Resource_Prop;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * @author Mat Lipe
 * @since  December 2026
 *
 */
#[CoversClass( Register_Rest_Field::class )]
final class Register_Rest_FieldTest extends \WP_UnitTestCase {
	private const string FIELD = 'lipe/lib/rest-api/register-rest-field-test';


	protected function setUp(): void {
		parent::setUp();
		unset( $GLOBALS['wp_rest_server'] );
	}


	protected function tearDown(): void {
		unset( $GLOBALS['wp_rest_server'], $GLOBALS['wp_rest_additional_fields']['post'][ self::FIELD ] );
		parent::tearDown();
	}


	public function test_get_args_empty(): void {
		$field = new Register_Rest_Field( [] );

		$this->assertSame( [], $field->get_args() );
	}


	public function test_get_args_fluent(): void {
		$get = fn( array $data ): int => $data['id'];
		$update = fn( string $value ): bool => '' !== $value;
		$field = new Register_Rest_Field( [] );

		$field->get_callback( $get )
		      ->update_callback( $update )
		      ->schema( self::get_string_schema() );

		$this->assertSame( [
			'get_callback'    => $get,
			'update_callback' => $update,
			'schema'          => [
				'context'     => [ 'view', 'edit' ],
				'description' => 'Subtitle of the post',
				'type'        => 'string',
			],
		], $field->get_args() );
	}


	public function test_get_args_omits_unset(): void {
		$get = fn(): string => 'value';
		$field = new Register_Rest_Field( [] );

		$field->get_callback( $get );

		$this->assertSame( [ 'get_callback' => $get ], $field->get_args() );
	}


	public function test_construct_existing_args(): void {
		$existing = [
			'get_callback'    => fn(): string => 'value',
			'update_callback' => fn(): bool => true,
			'schema'          => [ 'type' => 'string' ],
		];

		$field = new Register_Rest_Field( $existing );

		$this->assertSame( $existing, $field->get_args() );
	}


	public function test_construct_unknown_arg(): void {
		$this->expectDoingItWrong( 'Lipe\Lib\Args\Args::load_array_into_properties' );

		$field = new Register_Rest_Field( [ 'permission_callback' => fn(): bool => true ] );

		$this->assertSame( [], $field->get_args() );
	}


	public function test_merge_overrides(): void {
		$get = fn(): string => 'original';
		$field = new Register_Rest_Field( [] );
		$field->get_callback( $get )
		      ->schema( new Resource_Prop( [] ) );
		$overrides = new Register_Rest_Field( [] );
		$overrides->schema( self::get_string_schema() );

		$field->merge( $overrides );

		$args = $field->get_args();
		$this->assertSame( $get, $args['get_callback'], 'Args missing from the overrides should be retained' );
		$this->assertSame( self::get_string_schema()->get_args(), $args['schema'], 'Schema should be overridden' );
	}


	public function test_get_callback_in_response(): void {
		$post_id = self::factory()->post->create();
		$field = new Register_Rest_Field( [] );
		$field->get_callback( fn( array $data, string $name, \WP_REST_Request $request, string $type ): array => [
			$data['id'],
			$name,
			$request->get_method(),
			$type,
		] );
		self::register_field( $field );

		$response = rest_do_request( new \WP_REST_Request( 'GET', '/wp/v2/posts/' . $post_id ) );

		$this->assertSame( [ $post_id, self::FIELD, 'GET', 'post' ], $response->get_data()[ self::FIELD ] );
	}


	public function test_schema_in_resource(): void {
		$field = new Register_Rest_Field( [] );
		$field->schema( self::get_string_schema() );
		self::register_field( $field );

		$response = rest_do_request( new \WP_REST_Request( 'OPTIONS', '/wp/v2/posts' ) );

		$properties = $response->get_data()['schema']['properties'];
		$this->assertSame( self::get_string_schema()->get_args(), $properties[ self::FIELD ] );
	}


	public function test_update_callback_saves_value(): void {
		$post_id = self::factory()->post->create();
		$update = function( string $value, \WP_Post $post ): void {
			update_post_meta( $post->ID, 'subtitle', $value );
		};
		$field = new Register_Rest_Field( [] );
		$field->get_callback( fn( array $data ): string => get_post_meta( $data['id'], 'subtitle', true ) )
		      ->update_callback( $update )
		      ->schema( self::get_string_schema() );
		self::register_field( $field );

		$response = self::update_post( $post_id, 'Updated' );

		$this->assertSame( 200, $response->get_status(), 'Request should succeed' );
		$this->assertSame( 'Updated', get_post_meta( $post_id, 'subtitle', true ), 'Value should be stored' );
		$this->assertSame( 'Updated', $response->get_data()[ self::FIELD ], 'Response should have the new value' );
	}


	public function test_update_callback_error_fails_request(): void {
		$post_id = self::factory()->post->create();
		$field = new Register_Rest_Field( [] );
		$field->update_callback( fn(): \WP_Error => new \WP_Error( 'subtitle-locked', 'Locked', [ 'status' => 409 ] ) );
		self::register_field( $field );

		$response = self::update_post( $post_id, 'Updated' );

		$this->assertSame( 409, $response->get_status(), 'Status should come from the error' );
		$this->assertSame( 'subtitle-locked', $response->get_data()['code'], 'Code should come from the error' );
	}


	public function test_schema_rejects_invalid_value(): void {
		$post_id = self::factory()->post->create();
		$update = function( mixed $value, \WP_Post $post ): void {
			update_post_meta( $post->ID, 'subtitle', $value );
		};
		$field = new Register_Rest_Field( [] );
		$field->update_callback( $update )
		      ->schema( self::get_string_schema() );
		self::register_field( $field );

		$response = self::update_post( $post_id, [ 'not', 'a', 'string' ] );

		$this->assertSame( 400, $response->get_status(), 'Invalid type should be rejected' );
		$this->assertSame( 'rest_invalid_param', $response->get_data()['code'], 'Schema validation should fail' );
		$this->assertSame( '', get_post_meta( $post_id, 'subtitle', true ), 'Invalid value should not be stored' );
	}


	private static function get_string_schema(): Resource_Prop {
		$schema = new Resource_Prop( [] );
		$schema->description( 'Subtitle of the post' )
		       ->context( [ Resource_Schema::CONTEXT_VIEW, Resource_Schema::CONTEXT_EDIT ] )
		       ->type()->string();
		return $schema;
	}


	private static function register_field( Register_Rest_Field $field ): void {
		add_action( 'rest_api_init', function() use ( $field ): void {
			register_rest_field( 'post', self::FIELD, $field->get_args() );
		} );
	}


	/**
	 * @param string|string[] $value
	 */
	private static function update_post( int $post_id, string|array $value ): \WP_REST_Response {
		wp_set_current_user( self::factory()->user->create( [ 'role' => 'editor' ] ) );
		$request = new \WP_REST_Request( 'POST', '/wp/v2/posts/' . $post_id );
		$request->set_param( self::FIELD, $value );
		return rest_do_request( $request );
	}
}
