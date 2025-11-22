const { withProjectBuildGradle } = require('@expo/config-plugins');

const withAndroidSdk = (config) => {
    return withProjectBuildGradle(config, (config) => {
        if (config.modResults.language === 'groovy') {
            config.modResults.contents = config.modResults.contents
                .replace(/compileSdkVersion\s*=\s*\d+/g, 'compileSdkVersion = 34')
                .replace(/targetSdkVersion\s*=\s*\d+/g, 'targetSdkVersion = 34')
                .replace(/compileSdk\s*=\s*\d+/g, 'compileSdk = 34')
                .replace(/targetSdk\s*=\s*\d+/g, 'targetSdk = 34');
        }
        return config;
    });
};

module.exports = withAndroidSdk;
