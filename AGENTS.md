# WordPress Libs — Copilot Instructions

## Commands

**PHP**

Use global executables to run the following commands from the root of the plugin:

```bash
phpcs                          # lint src/
phpstan analyse                # static analysis (level 8)
phpunit -c dev/wp-unit/phpunit.xml.dist                   # full test suite
phpunit -c dev/wp-unit/phpunit.xml.dist <path/to/Test.php> # single test file
```

Before writing, running, or debugging PHP tests, read [testing.md](.github/agents-sections/testing.md): environment config, helpers, and conventions.

**JS/TS/CSS**
```bash
yarn lint    # ESLint + Stylelint
yarn test    # Jest
yarn dist    # production build
yarn browserslist # list supported browsers
```

Uses Yarn 4 (Berry). Run all JS commands with `yarn`, not `npm`.

Before changing anything in `js/`, `css/`, or `config/`, read [frontend.md](.github/agents-sections/frontend.md): entry points, PHP asset handles, Jest, and the committed production build.

**Pre-commit hook** (`dev/git-hooks/pre-commit`) runs PHPUnit and PHPStan on every commit, PHPCS when PHP changed, and Jest plus linters when JS/TS/PCSS changed.

---

## Architecture

**Namespace root:** `Lipe\Lib\` → `src/` (PSR-4)

Each top-level directory under `src/` is one module (e.g. `Api`, `Post_Type`, `Rest_Api`). Module names map to `docs/modules/<slug>.md` (Pascal_Snake_Case → kebab-case slug).

**Key layers:**

- **Fluent args wrappers** (`src/Args/`) — typed wrappers around WordPress functions. All implement `ArgsRules` and use the `Args` trait. Construct with an optional existing array, set public properties, call `->get_args()` to emit the array.
- **Singleton services** (`Traits\Singleton`) — `ClassName::in()` gets the instance; `ClassName::init()` gets the instance and calls `hook()`; `ClassName::init_once()` calls `init()` exactly once.
- **Container services** (`Container\Instance` + `Container\Hooks`) — newer classes use the DI container instead of static `$instance`. Same `::in()` / `::init()` / `::init_once()` surface, but instances are stored in `Container`.
- **Docs** (`docs/`) — Jekyll / Just the Docs site published to GitHub Pages. The `update-docs` skill (`.github/skills/update-docs/`) keeps `docs/modules/` in sync with `src/`.

---

## Key Conventions

### PHP

- PHPStan only analyzes traits which a class uses. Add new object traits (e.g. `Post_Object_Trait`) to `dev/stubs/Traitor.php`.
- All globals (hooks, functions, namespaces) must use the `lipe/lib` or `Lipe\Lib` prefix (enforced by PHPCS). Text domain is `lipe`.

### Fluent Args

All args classes live under `src/<Module>/` and look like:

```php
$args = new Lipe\Lib\Query\Query_Args( [] );
$args->post_type      = 'book';
$args->posts_per_page = 10;
$posts = new WP_Query( $args->get_args() );
```

Sub-builders for nested clauses (date, meta, tax) are attached to the parent via `$this->clauses` and flattened on `get_args()`.

### Documentation

When adding or modifying a class in `src/`, update the corresponding `docs/modules/<slug>.md`. The `update-docs` Copilot skill automates this. Only public methods are documented; sub-directory classes roll up into the parent module doc.

### Releases

Work lands on `develop`. A release commits the new number to `VERSION` (also the cache-busting version of enqueued assets) as `Bump to X.Y.Z`, fast-forwards `master`, and pushes an annotated `X.Y.Z` tag, which triggers the GitHub release workflow.
