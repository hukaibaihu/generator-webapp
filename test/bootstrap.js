const path = require('path');
const helpers = require('yeoman-test');
const assert = require('yeoman-assert');

describe('Bootstrap feature', () => {
  describe('on', () => {
    before((done) => {
      helpers
        .run(path.join(__dirname, '../app'))
        .withPrompts({
          features: ['includeBootstrap'],
          includeJQuery: false
        })
        .on('end', done);
    });

    it('should add Bootstrap 5 as a dependency', () => {
      assert.fileContent('package.json', '"bootstrap": "^5.');
    });

    it('should not require jQuery or Popper.js', () => {
      assert.noFileContent('package.json', '"jquery": "');
      assert.noFileContent('package.json', '"popper.js": "');
    });

    it('should use the Bootstrap bundle script', () => {
      assert.fileContent(
        'app/index.html',
        '/node_modules/bootstrap/dist/js/bootstrap.bundle.min.js'
      );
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

    it('should not contain Bootstrap, jQuery or Popper.js', () => {
      assert.noFileContent('package.json', '"bootstrap": "');
      assert.noFileContent('package.json', '"jquery": "');
      assert.noFileContent('package.json', '"popper.js": "');
    });
  });

  describe('with Sass', () => {
    before((done) => {
      helpers
        .run(path.join(__dirname, '../app'))
        .withPrompts({
          features: ['includeSass', 'includeBootstrap'],
          includeJQuery: false
        })
        .on('end', done);
    });

    it('should use Bootstrap', () => {
      assert.fileContent('package.json', '"bootstrap"');
    });

    it('should output the correct <script> paths', () => {
      assert.fileContent(
        'app/index.html',
        '/node_modules/bootstrap/dist/js/bootstrap.bundle.min.js'
      );
    });

    it('should apply rem units in scss', () => {
      assert.fileContent('app/styles/main.scss', '1.5rem');
      assert.fileContent('app/styles/main.scss', '(min-width: 48em)');
    });
  });

  describe('without Sass', () => {
    before((done) => {
      helpers
        .run(path.join(__dirname, '../app'))
        .withPrompts({
          features: ['includeBootstrap'],
          includeJQuery: false
        })
        .on('end', done);
    });

    it('should use Bootstrap', () => {
      assert.fileContent('package.json', '"bootstrap"');
    });

    it('should output the correct <script> paths', () => {
      assert.fileContent(
        'app/index.html',
        '/node_modules/bootstrap/dist/js/bootstrap.bundle.min.js'
      );
    });

    it('should apply rem units in css', () => {
      assert.fileContent('app/styles/main.css', '1.5rem');
      assert.fileContent('app/styles/main.css', '(min-width: 48em)');
    });
  });
});
