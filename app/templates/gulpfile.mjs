// generated on <%= date %> using <%= name %> <%= version %>
import { src, dest, watch, series, parallel, lastRun } from 'gulp';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
<%_ if (includeModernizr) { -%>
import Modernizr from 'modernizr';
<%_ } -%>
import browserSync from 'browser-sync';
import { deleteAsync } from 'del';
import autoprefixer from 'autoprefixer';
<%_ if (includeSass) { -%>
import * as dartSass from 'sass';
import gulpSass from 'gulp-sass';
<%_ } -%>
import cssnano from 'cssnano';
<%_ if (includePug) { -%>
import pug from 'gulp-pug';
<%_ } -%>
import plumber from 'gulp-plumber';
import postcss from 'gulp-postcss';
import babel from 'gulp-babel';
import eslint from 'gulp-eslint-new';
import useref from 'gulp-useref';
import gulpIf from 'gulp-if';
import uglify from 'gulp-uglify';
import htmlmin from 'gulp-htmlmin';
import imagemin from 'gulp-imagemin';
import size from 'gulp-size';

<%_ if (includeSass) { -%>
const sass = gulpSass(dartSass);
<%_ } -%>
const server = browserSync.create();

function getArg(name, fallback) {
  const index = process.argv.indexOf(`--${name}`);
  if (index !== -1 && process.argv[index + 1] && !process.argv[index + 1].startsWith('-')) {
    return process.argv[index + 1];
  }

  const prefixed = process.argv.find(arg => arg.startsWith(`--${name}=`));
  if (prefixed) {
    return prefixed.slice(name.length + 3);
  }

  return fallback;
}

const port = Number(getArg('port', 9000));

const isProd = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';
const isDev = !isProd && !isTest;

<%_ if (includePug) { -%>
function views() {
  return src('app/*.pug')
    .pipe(plumber())
    .pipe(pug({ pretty: true }))
    .pipe(dest('.tmp'))
    .pipe(server.reload({ stream: true }));
}

<%_ } -%>
function styles() {
  <%_ if (includeSass) { -%>
  return src('app/styles/*.scss', {
    sourcemaps: !isProd
  })
    .pipe(plumber())
    .pipe(
      sass
        .sync({
          outputStyle: 'expanded',
          precision: 10,
          loadPaths: ['.']
        })
        .on('error', sass.logError)
    )
  <%_ } else { -%>
  return src('app/styles/*.css', {
    sourcemaps: !isProd
  })
  <%_ } -%>
    .pipe(postcss([autoprefixer()]))
    .pipe(
      dest('.tmp/styles', {
        sourcemaps: !isProd
      })
    )
    .pipe(server.reload({ stream: true }));
}

function scripts() {
  return src('app/scripts/**/*.js', {
    sourcemaps: !isProd
  })
    .pipe(plumber())
    .pipe(babel())
    .pipe(
      dest('.tmp/scripts', {
        sourcemaps: !isProd ? '.' : false
      })
    )
    .pipe(server.reload({ stream: true }));
}

<%_ if (includeModernizr) { -%>
async function modernizr() {
  const config = JSON.parse(await readFile(`${import.meta.dirname}/modernizr.json`, 'utf8'));
  await mkdir(`${import.meta.dirname}/.tmp/scripts`, { recursive: true });

  const content = await new Promise((resolve, reject) => {
    Modernizr.build(config, result => {
      if (!result) {
        reject(new Error('Modernizr build failed'));
        return;
      }
      resolve(result);
    });
  });

  await writeFile(`${import.meta.dirname}/.tmp/scripts/modernizr.js`, content);
}
<%_ } -%>

const lintBase = (files, options) => {
  return src(files)
    .pipe(eslint(options))
    .pipe(eslint.fix())
    .pipe(server.reload({ stream: true, once: true }))
    .pipe(eslint.format())
    .pipe(gulpIf(!server.active, eslint.failAfterError()));
};

function lint() {
  return lintBase('app/scripts/**/*.js', { fix: true }).pipe(dest('app/scripts'));
}

function lintTest() {
  return lintBase('test/spec/**/*.js');
}

function html() {
  return src(<% if (includePug) { %>['.tmp/*.html', 'app/*.html']<% } else { %>'app/*.html'<% } %>)
    .pipe(useref({ searchPath: ['.tmp', 'app', '.'] }))
    .pipe(gulpIf(/\.js$/, uglify({ compress: { drop_console: true } })))
    .pipe(gulpIf(/\.css$/, postcss([cssnano()])))
    .pipe(
      gulpIf(
        /\.html$/,
        htmlmin({
          collapseWhitespace: true,
          minifyCSS: true,
          minifyJS: { compress: { drop_console: true } },
          processConditionalComments: true,
          removeComments: true,
          removeEmptyAttributes: true,
          removeScriptTypeAttributes: true,
          removeStyleLinkTypeAttributes: true
        })
      )
    )
    .pipe(dest('dist'));
}

function images() {
  return src('app/images/**/*', { since: lastRun(images), encoding: false })
    .pipe(imagemin())
    .pipe(dest('dist/images'));
}

function fonts() {
  return src('app/fonts/**/*.{eot,svg,ttf,woff,woff2}', { encoding: false }).pipe(
    gulpIf(!isProd, dest('.tmp/fonts'), dest('dist/fonts'))
  );
}

function extras() {
  return src(
    [
      'app/*',
      '!app/*.html'<% if (includePug) { %>,
      '!app/*.pug'<% } %>
    ],
    {
      dot: true,
      encoding: false
    }
  ).pipe(dest('dist'));
}

function clean() {
  return deleteAsync(['.tmp', 'dist']);
}

function measureSize() {
  return src('dist/**/*', { encoding: false }).pipe(size({ title: 'build', gzip: true }));
}

const build = series(
  clean,
  parallel(
    lint,
    <%_ if (includeModernizr && includePug) { -%>
    series(parallel(views, styles, scripts, modernizr), html),
    <%_ } else if (includeModernizr) { -%>
    series(parallel(styles, scripts, modernizr), html),
    <%_ } else if (includePug) { -%>
    series(parallel(views, styles, scripts), html),
    <%_ } else { -%>
    series(parallel(styles, scripts), html),
    <%_ } -%>
    images,
    fonts,
    extras
  ),
  measureSize
);

function startAppServer() {
  server.init({
    notify: false,
    port,
    server: {
      baseDir: ['.tmp', 'app'],
      routes: {
        '/node_modules': 'node_modules'
      }
    }
  });

  watch([
    <%_ if (includePug) { -%>
    '.tmp/*.html',
    <%_ } -%>
    'app/*.html',
    'app/images/**/*',
    '.tmp/fonts/**/*'
  ]).on('change', server.reload);

  <%_ if (includePug) { -%>
  watch('app/**/*.pug', views);
  <%_ } -%>
  <%_ if (includeSass) { -%>
  watch('app/styles/**/*.scss', styles);
  <%_ } else { -%>
  watch('app/styles/**/*.css', styles);
  <%_ } -%>
  watch('app/scripts/**/*.js', scripts);
  <%_ if (includeModernizr) { -%>
  watch('modernizr.json', modernizr);
  <%_ } -%>
  watch('app/fonts/**/*', fonts);
}

function startTestServer() {
  server.init({
    notify: false,
    port,
    ui: false,
    server: {
      baseDir: 'test',
      routes: {
        '/scripts': '.tmp/scripts',
        '/node_modules': 'node_modules'
      }
    }
  });

  watch('test/index.html').on('change', server.reload);
  watch('app/scripts/**/*.js', scripts);
  watch('test/spec/**/*.js', lintTest);
}

function startDistServer() {
  server.init({
    notify: false,
    port,
    server: {
      baseDir: 'dist',
      routes: {
        '/node_modules': 'node_modules'
      }
    }
  });
}

let serve;
if (isDev) {
  <%_ if (includeModernizr && includePug) { -%>
  serve = series(clean, parallel(views, styles, scripts, modernizr, fonts), startAppServer);
  <%_ } else if (includeModernizr) { -%>
  serve = series(clean, parallel(styles, scripts, modernizr, fonts), startAppServer);
  <%_ } else if (includePug) { -%>
  serve = series(clean, parallel(views, styles, scripts, fonts), startAppServer);
  <%_ } else { -%>
  serve = series(clean, parallel(styles, scripts, fonts), startAppServer);
  <%_ } -%>
} else if (isTest) {
  serve = series(clean, scripts, startTestServer);
} else if (isProd) {
  serve = series(build, startDistServer);
}

export { serve, build };
export default build;
