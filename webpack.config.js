const path = require('path');

module.exports = {
  entry: {
    main: './src/client/js/main.js',
    users: './src/client/js/users.js',
    friends: './src/client/js/friends.js',
    news: './src/client/js/news.js'
  },
  output: {
    filename: '[name].bundle.js',
    path: path.resolve(__dirname, 'dist-webpack/public/js'),
    clean: true
  },
  module: {
    rules: [
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-env']
          }
        }
      }
    ]
  },
  resolve: {
    extensions: ['.js']
  },
  mode: 'development',
  devtool: 'source-map'
};

