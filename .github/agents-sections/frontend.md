# JS/TS/CSS

## Layout

| Source                   | Output                    | Loaded by                                    |
|--------------------------|---------------------------|----------------------------------------------|
| `js/src/admin.ts`        | `js/dist/admin.js`        | `ScriptHandles::ADMIN`                       |
| `js/src/block-editor.ts` | `js/dist/block-editor.js` | `ScriptHandles::BLOCK_EDITOR`                |
| `css/*.scss`             | `css/*.css`               | `StyleHandles`                               |
| `js/src/**/*.pcss`       | injected by the JS bundle | the component importing it (as a CSS module) |

- The handle enums live in `src/Libs/Scripts/` and are enqueued through `Lipe\Lib\Libs\Scripts`. A new stylesheet or bundle needs a case there; a new bundle also needs an entry in `config/entries.config.ts`.
- PHP passes data to JS through `ScriptHandles::js_config()`. Keep the types in `js/src/config.ts` and the Jest globals in `js/jest/setup.ts` in step with it.
- `block-editor.ts` autoloads every `index.tsx` under `js/src/gutenberg/meta-boxes/`.

## Production build

The build is committed to Git so it may be consumed directly from composer.

- If any file in `js/src/`, `config/`, or `css/*.scss` is modified, run `yarn dist` and commit the changed files in `js/dist/` and `css/` (including `.map` and `.br`).
- `yarn start` only prints a warning. `yarn dangerous-start` runs the watchers; run `yarn dist` before committing.

## Tests

Jest tests mirror `js/src/` under `js/jest/tests/`. Load modules which attach listeners on import with `jest.isolateModules()`, as in `js/jest/tests/modules/cmb2/box-tabs.test.ts`.
