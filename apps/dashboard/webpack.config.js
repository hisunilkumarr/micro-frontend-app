const path = require('path');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const { ModuleFederationPlugin } = require('webpack').container;
const { getEnvConfig } = require('@mfe/env-config/env');

const APP_ENV = process.env.APP_ENV || 'local';
const envConfig = getEnvConfig(APP_ENV);
const API_URL = process.env.API_URL || envConfig.apiUrl;
const SHELL_URL = process.env.SHELL_URL || envConfig.shellUrl;
const PUBLIC_PATH = process.env.DASHBOARD_PUBLIC_PATH || 'auto';

module.exports = (_, argv) => ({
  entry: './src/index.ts',
  mode: argv.mode || 'development',
  devServer: {
    port: 3001,
    historyApiFallback: true,
    hot: true,
    headers: { 'Access-Control-Allow-Origin': '*' },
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
      'process.env.SHELL_URL': JSON.stringify(SHELL_URL),
    }),
    new ModuleFederationPlugin({
      name: 'dashboard',
      filename: 'remoteEntry.js',
      exposes: {
        './DashboardApp': './src/bootstrap',
      },
      shared: {
        react: { singleton: true, requiredVersion: '^18.3.0' },
        'react-dom': { singleton: true, requiredVersion: '^18.3.0' },
        'react-router-dom': { singleton: true, requiredVersion: '^6.28.0' },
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
