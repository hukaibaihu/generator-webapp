const path = require('path');
const helpers = require('yeoman-test');
const assert = require('yeoman-assert');

describe('package manager', () => {
  describe('prompt default', () => {
    before((done) => {
      helpers
        .run(path.join(__dirname, '../app'))
        .withPrompts({
          features: [],
          includeJQuery: false,
          packageManager: 'npm'
        })
        .on('end', done);
    });

    it('keeps the generated test script package-manager agnostic', () => {
      assert.fileContent(
        'package.json',
        '"test": "cross-env NODE_ENV=test gulp serve"'
      );
      assert.noFileContent('package.json', 'npm run serve:test');
    });
  });

  ['npm', 'yarn', 'pnpm'].forEach((packageManager) => {
    describe(packageManager, () => {
      let runResult;

      before((done) => {
        helpers
          .run(path.join(__dirname, '../app'))
          .withOptions({ 'package-manager': packageManager })
          .withPrompts({
            features: [],
            includeJQuery: false
          })
          .on('ready', (generator) => {
            runResult = generator;
          })
          .on('end', done);
      });

      it(`stores ${packageManager} as the selected package manager`, () => {
        assert.equal(runResult.packageManager, packageManager);
      });
    });
  });
});
