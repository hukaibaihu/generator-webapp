# Pug

Pug is now a built-in option of this generator. When running `yo webapp`, select **Pug** in the feature list.

The generated project will include:

- `app/index.pug`
- `app/layouts/default.pug`
- a `views` task in `gulpfile.mjs` that compiles Pug into `.tmp`
- live reload when any `.pug` file changes

Use buffered comments (`// build:js ...`) for useref blocks so they remain in the compiled HTML.

If you need a more customized setup, the previous recipe steps still apply: compile `app/*.pug` with `gulp-pug`, point the `html` task at `.tmp/*.html`, and exclude `.pug` files from the production copy.
