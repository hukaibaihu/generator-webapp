const path = require('path');
const helpers = require('yeoman-test');
const assert = require('yeoman-assert');
const babel = require('@babel/core');
const fs = require('fs');

describe('Pug feature', () => {
  describe('on', () => {
    before((done) => {
      helpers
        .run(path.join(__dirname, '../app'))
        .withPrompts({
          features: ['includePug', 'includeBootstrap'],
          includeJQuery: false
        })
        .on('end', done);
    });

    it('should add Pug dependencies', () => {
      assert.fileContent('package.json', '"gulp-pug"');
      assert.fileContent('package.json', '"pug"');
    });

    it('should create Pug templates', () => {
      assert.file(['app/index.pug', 'app/layouts/default.pug']);
      assert.noFile('app/index.html');
    });

    it('should compile Pug in the gulpfile', () => {
      assert.fileContent('gulpfile.mjs', 'function views');
      assert.fileContent('gulpfile.mjs', 'app/**/*.pug');
      assert.fileContent('gulpfile.mjs', '.tmp/*.html');
    });

    it('should keep Bootstrap 5 markup in the layout', () => {
      assert.fileContent(
        'app/layouts/default.pug',
        '/node_modules/bootstrap/dist/js/bootstrap.bundle.min.js'
      );
    });

    it('produces a valid gulpfile', () => {
      const filePath = path.resolve('gulpfile.mjs');
      const fileContent = fs.readFileSync(filePath, 'utf8');
      babel.parse(fileContent, { sourceType: 'module' });
    });
  });

  describe('off', () => {
    before((done) => {
      helpers
        .run(path.join(__dirname, '../app'))
        .withPrompts({
          features: [],
          includeJQuery: false
        })
        .on('end', done);
    });

    it('should generate HTML instead of Pug', () => {
      assert.file('app/index.html');
      assert.noFile('app/index.pug');
      assert.noFileContent('package.json', '"gulp-pug"');
    });
  });
});
