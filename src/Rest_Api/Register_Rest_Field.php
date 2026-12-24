<?php
declare( strict_types=1 );

namespace Lipe\Lib\Rest_Api;

use Lipe\Lib\Args\Args;
use Lipe\Lib\Args\ArgsRules;
use Lipe\Lib\Rest_Api\Schema\Resource_Prop;

/**
 * A fluent interface for registering a field on an existing REST
 * resource via the `register_rest_field` function.
 *
 * @link   https://developer.wordpress.org/reference/functions/register_rest_field/
 *
 * @author Mat Lipe
 * @since  6.3.0
 *
 * @phpstan-type GET_CALLBACK \Closure( array<string, mixed> $data, string $field_name, \WP_REST_Request $request, string $object_type ): mixed
 * @phpstan-type UPDATE_CALLBACK \Closure( mixed $value, mixed $data_object, string $field_name, \WP_REST_Request $request, string $object_type ): mixed
 *
 * @phpstan-type FIELD_ARGS array{
 *     get_callback?: GET_CALLBACK,
 *     schema?: array<string, mixed>,
 *     update_callback?: UPDATE_CALLBACK,
 * }
 *
 * @implements ArgsRules<FIELD_ARGS>
 */
class Register_Rest_Field implements ArgsRules {
	/**
	 * @use Args<FIELD_ARGS>
	 */
	use Args;

	/**
	 * Callback function to retrieve the field's value.
	 *
	 * The field is not included in responses if not provided.
	 *
	 * @link https://developer.wordpress.org/rest-api/extending-the-rest-api/modifying-responses/#using-register_rest_field
	 *
	 * @phpstan-var GET_CALLBACK
	 * @var \Closure
	 */
	public \Closure $get_callback;

	/**
	 * Callback function to update the field's value.
	 *
	 * The field may not be updated if not provided.
	 *
	 * @link https://developer.wordpress.org/rest-api/extending-the-rest-api/modifying-responses/#using-register_rest_field
	 *
	 * @phpstan-var UPDATE_CALLBACK
	 * @var \Closure
	 */
	public \Closure $update_callback;

	/**
	 * Schema of the field.
	 *
	 * Used by WP core to validate and sanitize the field during update requests.
	 *
	 * @link https://developer.wordpress.org/rest-api/extending-the-rest-api/schema/
	 *
	 * @var Resource_Prop|array<string, mixed>
	 */
	public Resource_Prop|array $schema;


	/**
	 * Callback function to retrieve the field's value.
	 *
	 * Receives the prepared response data, not the underlying object.
	 *
	 * @link https://developer.wordpress.org/rest-api/extending-the-rest-api/modifying-responses/#using-register_rest_field
	 *
	 * @phpstan-param GET_CALLBACK $callback
	 *
	 * @param \Closure             $callback - Function to retrieve the value.
	 *
	 * @return static
	 */
	public function get_callback( \Closure $callback ): static {
		$this->get_callback = $callback;
		return $this;
	}


	/**
	 * Callback function to update the field's value.
	 *
	 * - Receives the underlying object, such as `\WP_Post` or `\WP_Term`.
	 * - Return a `\WP_Error` to fail the request. Other return values are ignored.
	 *
	 * @link https://developer.wordpress.org/rest-api/extending-the-rest-api/modifying-responses/#using-register_rest_field
	 *
	 * @phpstan-param UPDATE_CALLBACK $callback
	 *
	 * @param \Closure                $callback - Function to update the value.
	 *
	 * @return static
	 */
	public function update_callback( \Closure $callback ): static {
		$this->update_callback = $callback;
		return $this;
	}


	/**
	 * Schema of the field.
	 *
	 * Used by WP core to validate and sanitize the field during update requests.
	 *
	 * @link https://developer.wordpress.org/rest-api/extending-the-rest-api/schema/
	 *
	 * @param Resource_Prop $schema - The schema.
	 *
	 * @return static
	 */
	public function schema( Resource_Prop $schema ): static {
		$this->schema = $schema;
		return $this;
	}
}
