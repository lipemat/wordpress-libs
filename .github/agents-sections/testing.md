# PHP Testing

## Environment

Tests require the WP unit-test framework. `dev/wp-unit/default-local-config.php` supplies the framework path, database, and domain; its database password comes from the `WP_LIBS_DB_PASS` environment variable.

To use other values, create `dev/wp-unit/local-config.php` (git-ignored), which replaces the default file entirely. Any constant it leaves undefined falls back to `dev/wp-unit/wp-tests-config.php`, which reads `BOOTSTRAP`, `WP_UNIT_DIR`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, and `HTTP_HOST` from the environment.

The suite stops at the first defect, notice, or deprecation, so rerun after each fix until it completes. A skipped test or class fails the run.

Tests run in random order. Reproduce a failure with the `Random Seed` from its output: `--random-order-seed=<seed>`. Each test must create everything it needs and pass when run alone.

`bootstrap.php` loads CMB2 from the sibling `lipemat/cmb2` package. Never reference its `CMB2_Bootstrap_*` class, which is renamed every version.

Run the suite once at a time: simultaneous runs share the `wplibs_` tables and fail at random.

## Conventions

- Test classes extend `\WP_UnitTestCase` (not `PHPUnit\Framework\TestCase`).
- The environment is multisite with two blogs pre-created.
- Tests mirror `src/` under `dev/wp-unit/tests/`; shared mocks in `dev/wp-unit/mocks/` load automatically.
- Use `\Lipe\WP_Unit\Utils\PrivateAccess::in()->call_private_method()` and `->get_private_property()` to access private/protected members.
- WordPress filters/actions reset automatically between tests.
- Classes that use the container are automatically reset between tests: the framework calls `tests_reset_container()` (`dev/wp-unit/helpers.php`). `Traits\Singleton` classes keep their state; when that state leaks between tests, add a reset to `tests_reset_container()`, as done for `Repo` and `Route`.
- Use `#[DataProvider('methodName')]` (PHP 8 attribute); provider methods are `public static` with kebab-case keyed arrays.
- Use `assertSame` over `assertEquals`.
