const gulp = require('gulp');
const sass = require('gulp-sass')(require('sass'));
const cleanCSS = require('gulp-clean-css');
const rename = require('gulp-rename');
const concat = require('gulp-concat');

// Пути
const paths = {
  styles: {
    src: 'src/client/styles/**/*.scss',
    dest: 'dist-gulp/public/css'
  },
  views: {
    src: 'src/server/views/**/*.ejs',
    dest: 'dist-gulp/server/views'
  }
};

/**
 * Компилирует SASS в CSS, минифицирует и сохраняет в dist-gulp
 * @returns {NodeJS.ReadWriteStream} Gulp stream
 */
function styles() {
  return gulp.src(paths.styles.src)
    .pipe(sass().on('error', sass.logError))
    .pipe(cleanCSS())
    .pipe(rename({ suffix: '.min' }))
    .pipe(gulp.dest(paths.styles.dest));
}

/**
 * Копирует EJS шаблоны в dist-gulp
 * @returns {NodeJS.ReadWriteStream} Gulp stream
 */
function views() {
  return gulp.src(paths.views.src)
    .pipe(gulp.dest(paths.views.dest));
}

/**
 * Копирует файлы Bootstrap из node_modules в dist-gulp
 * @returns {NodeJS.ReadWriteStream} Gulp stream
 */
function bootstrap() {
  return gulp.src([
    'node_modules/bootstrap/dist/css/bootstrap.min.css',
    'node_modules/bootstrap/dist/js/bootstrap.bundle.min.js'
  ], { base: 'node_modules/bootstrap/dist' })
    .pipe(gulp.dest('dist-gulp/public/vendor/bootstrap'));
}

/**
 * Объединяет сборки из dist-gulp и dist-webpack в папку dist
 * @returns {Promise<void>}
 */
function mergeBuilds() {
  const fs = require('fs');
  const path = require('path');
  
  /**
   * Рекурсивно копирует файлы и директории
   * @param {string} src - Исходная директория
   * @param {string} dest - Целевая директория
   * @returns {void}
   */
  function copyRecursive(src, dest) {
    if (!fs.existsSync(src)) return;
    
    if (fs.statSync(src).isDirectory()) {
      if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
      }
      fs.readdirSync(src).forEach(item => {
        copyRecursive(path.join(src, item), path.join(dest, item));
      });
    } else {
      fs.copyFileSync(src, dest);
    }
  }
  
  // Копируем из обеих папок
  copyRecursive('dist-gulp', 'dist');
  copyRecursive('dist-webpack', 'dist');
  
  return Promise.resolve();
}

/**
 * Отслеживает изменения в файлах и автоматически пересобирает
 * @returns {void}
 */
function watch() {
  gulp.watch(paths.styles.src, styles);
  gulp.watch(paths.views.src, views);
}

// Сборка только Gulp
const buildGulp = gulp.series(gulp.parallel(styles, views, bootstrap));

// Полная сборка (Gulp + объединение с Webpack)
const build = gulp.series(buildGulp, mergeBuilds);

const dev = gulp.series(build, watch);

exports.styles = styles;
exports.views = views;
exports.bootstrap = bootstrap;
exports.mergeBuilds = mergeBuilds;
exports.watch = watch;
exports.buildGulp = buildGulp;
exports.build = build;
exports.dev = dev;
exports.default = build;

