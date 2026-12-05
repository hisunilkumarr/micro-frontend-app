const path = require('path');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const { ModuleFederationPlugin } = require('webpack').container;
const { getEnvConfig } = require('@mfe/env-config/env');

const APP_ENV = process.env.APP_ENV || 'local';
const envConfig = getEnvConfig(APP_ENV);

const DASHBOARD_URL = process.env.DASHBOARD_URL || envConfig.dashboardUrl;
const SETTINGS_URL = process.env.SETTINGS_URL || envConfig.settingsUrl;
const API_URL = process.env.API_URL || envConfig.apiUrl;
const PUBLIC_PATH = process.env.PUBLIC_PATH || 'auto';
const BASENAME = process.env.BASENAME || '';

module.exports = (_, argv) => ({
  entry: './src/index.ts',
  mode: argv.mode || 'development',
  devServer: {
    port: 3000,
    historyApiFallback: true,
    hot: true,
    headers: { 'Access-Control-Allow-Origin': '*' },
    client: {
      overlay: {
        errors: true,
        warnings: false,
        runtimeErrors: false,
      },
    },
  },
  output: {
    publicPath: PUBLIC_PATH,
    path: path.resolve(__dirname, 'dist'),
    clean: true,
  },
  resolve: {
    extensions: ['.ts', '.tsx', '.js', '.jsx'],
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: 'ts-loader',
        exclude: /node_modules/,
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader', 'postcss-loader'],
      },
    ],
  },
  plugins: [
    new webpack.DefinePlugin({
      'process.env.APP_ENV': JSON.stringify(APP_ENV),
      'process.env.API_URL': JSON.stringify(API_URL),
      'process.env.BASENAME': JSON.stringify(BASENAME),
    }),
    new ModuleFederationPlugin({
      name: 'shell',
      remotes: {
        dashboard: `dashboard@${DASHBOARD_URL}/remoteEntry.js`,
        settings: `settings@${SETTINGS_URL}/remoteEntry.js`,
      },
      shared: {
        react: { singleton: true, requiredVersion: '^18.3.0', eager: true },
        'react-dom': { singleton: true, requiredVersion: '^18.3.0', eager: true },
        'react-router-dom': { singleton: true, requiredVersion: '^6.28.0', eager: true },
        '@mfe/design-system': { singleton: true, requiredVersion: '0.0.1' },
        '@mfe/shared-events': { singleton: true, requiredVersion: '0.0.1' },
        '@mfe/shared-contracts': { singleton: true, requiredVersion: '0.0.1' },
        '@mfe/shared-i18n': { singleton: true, requiredVersion: '0.0.1' },
      },
    }),
    new HtmlWebpackPlugin({
      template: './public/index.html',
    }),
  ],
});
