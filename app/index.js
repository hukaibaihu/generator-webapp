'use strict';
const Generator = require('yeoman-generator');
const commandExists = require('command-exists').sync;
const yosay = require('yosay');
const fs = require('fs');
const config = require('./config');

const packageManagers = ['npm', 'yarn', 'pnpm'];

function detectDefaultPackageManager() {
  return packageManagers.find((name) => commandExists(name)) || 'npm';
}

module.exports = class extends Generator {
  constructor(args, opts) {
    super(args, opts);
    for (let optionName in config.options) {
      this.option(optionName, config.options[optionName]);
    }
  }

  initializing() {
    this.pkg = require('../package.json');

    if (this.options['skip-test-framework']) {
      return;
    }

    this.composeWith(
      require.resolve(
        `generator-${this.options['test-framework']}/generators/app`
      ),
      {
        'skip-install': this.options['skip-install']
      }
    );
  }

  prompting() {
    if (!this.options['skip-welcome-message']) {
      this.log(
        yosay(
          "'Allo 'allo! Out of the box I include HTML5 Boilerplate, jQuery, and a gulpfile to build your app."
        )
      );
    }

    const prompts = config.prompts.map((prompt) => {
      if (prompt.name !== 'packageManager') {
        return prompt;
      }

      return {
        ...prompt,
        default: detectDefaultPackageManager(),
        when: !this.options['package-manager']
      };
    });

    return this.prompt(prompts).then((answers) => {
      const features = answers.features;
      const hasFeature = (feat) => features && features.includes(feat);

      // manually deal with the response, get back and store the results.
      // we change a bit this way of doing to automatically do this in the self.prompt() method.
      this.includeSass = hasFeature('includeSass');
      this.includeBootstrap = hasFeature('includeBootstrap');
      this.includeModernizr = hasFeature('includeModernizr');
      this.includeAnalytics = hasFeature('includeAnalytics');
      this.includePug = hasFeature('includePug');
      this.includeJQuery = answers.includeJQuery;
      this.packageManager =
        this.options['package-manager'] ||
        answers.packageManager ||
        detectDefaultPackageManager();

      if (!packageManagers.includes(this.packageManager)) {
        throw new Error(
          `Unsupported package manager "${this.packageManager}". Use npm, yarn or pnpm.`
        );
      }
    });
  }

  writing() {
    const templateData = {
      appname: this.appname,
      date: new Date().toISOString().split('T')[0],
      name: this.pkg.name,
      version: this.pkg.version,
      includeSass: this.includeSass,
      includeBootstrap: this.includeBootstrap,
      includePug: this.includePug,
      testFramework: this.options['test-framework'],
      includeJQuery: this.includeJQuery,
      includeModernizr: this.includeModernizr,
      includeAnalytics: this.includeAnalytics
    };

    const copy = (input, output) => {
      this.fs.copy(this.templatePath(input), this.destinationPath(output));
    };

    const copyTpl = (input, output, data) => {
      this.fs.copyTpl(
        this.templatePath(input),
        this.destinationPath(output),
        data
      );
    };

    // Render Files
    config.filesToRender.forEach((file) => {
      copyTpl(file.input, file.output, templateData);
    });

    // Copy Files
    config.filesToCopy.forEach((file) => {
      copy(file.input, file.output);
    });

    // Create extra directories
    config.dirsToCreate.forEach((item) => {
      fs.mkdirSync(this.destinationPath(item), { recursive: true });
    });

    if (this.includeModernizr) {
      copy('modernizr.json', 'modernizr.json');
    }

    if (this.includePug) {
      copyTpl('index.pug', 'app/index.pug', templateData);
      copyTpl('layouts/default.pug', 'app/layouts/default.pug', templateData);
    } else {
      copyTpl('index.html', 'app/index.html', templateData);
    }

    let cssFile = `main.${this.includeSass ? 'scss' : 'css'}`;
    copyTpl(cssFile, `app/styles/${cssFile}`, templateData);
  }

  install() {
    const packageManager = this.packageManager || detectDefaultPackageManager();
    const installCommand = `${packageManager} install`;

    if (!this.options['skip-install-message']) {
      const skipInstall = this.options['skip-install'];
      this.log(
        `\n\nI'm all done. ${skipInstall ? 'Just run' : 'Running'} ${installCommand} ${
          skipInstall ? '' : 'for you '
        }to install the required dependencies.${
          skipInstall ? '' : ' If this fails, try running the command yourself.'
        }\n\n`
      );
    }

    this.scheduleInstallTask(packageManager);
  }
};
