const HtmlWebpackPlugin = require('html-webpack-plugin');
const path = require('path');

module.exports = {
  entry: path.join(__dirname, 'client/index-hot-reload.js'),
  mode: 'development',

  resolve: { extensions: ['*', '.js', '.jsx'] },

  plugins: [
    new HtmlWebpackPlugin({
      template: path.join(__dirname, 'public/index.html')
    })
  ],

  module: {
    rules: [
      {
        test: /\.(js|jsx)$/,
        exclude: /(node_modules|bower_components)/,
        loader: 'babel-loader',
        options: { presets: ['@babel/env'] }
      },
      {
        test: /\.s[ac]ss$/,
        // sass-loader 10 (the last for webpack 4) only calls Sass's legacy JS API; silence that warning until webpack 5
        use: ['style-loader', 'css-loader', {
          loader: 'sass-loader',
          options: { sassOptions: { silenceDeprecations: ['legacy-js-api'] } }
        }],
      },
      {
        test: /\.(png|jpg|svg|gif)$/,
        loader: 'file-loader'
      }
    ]
  },

  output: {
    path: path.resolve(__dirname, 'dist/'),
    publicPath: '/',
    filename: 'bundle.js'
  },

  devServer: {
    contentBase: path.join(__dirname, 'public/'),
    port: 3000,
    publicPath: 'http://localhost:3000/',
    hot: false,
    inline: false,
    liveReload: false,
    disableHostCheck: true,
    // the repo lives on the Windows filesystem, so file change events don't reach the container; poll instead
    watchOptions: {
      poll: 1000,
      ignored: /node_modules/
    }
  },

  devtool: 'source-map',
};
