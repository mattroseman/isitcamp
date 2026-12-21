const fs = require('fs');
const readline = require('readline');

const LOGGER = require('./logger.js');

const Trie = require('./trie.js');

// movies with fewer IMDb votes than this are considered obscure, and left out of autocomplete suggestions
const OBSCURE_VOTES_THRESHOLD = 100;

/*
 * normalizeTitle puts titles and typed prefixes in the same form for the trie: lowercase letters and digits only, with spaces, dashes and
 * other punctuation dropped, so 'spider-man', 'spider man' and 'spiderman' all match 'Spider-Man'
 */
function normalizeTitle(title) {
  return title.toLowerCase().replace(/[^a-z0-9]/g, '');
}

class Movie {
  constructor(title, numVotes=0, year=null) {
    this.title = title;
    this.numVotes = numVotes;
    this.year = year;
  }

  /*
   * compare takes another movie object, and determines if this movie should be ranked lower, the same, or higher than otherMovie.
   * :return: -1 if this movie should be ranked before otherMovie, 0 if they should be ranked the same, and 1 if otherMovie should be ranked before.
   */
  compare(otherMovie) {
    if (this.numVotes > otherMovie.numVotes) {
      return -1;
    }

    if (this.numVotes < otherMovie.numVotes) {
      return 1;
    }

    if (this.numVotes === otherMovie.numVotes) {
      if (this.title.length < otherMovie.title.length) {
        return -1;
      }

      if (this.title.length > otherMovie.title.length) {
        return 1;
      }
    }

    return 0;
  }
}

class MovieTrie extends Trie {
  constructor() {
    super();

    // log memory usage before trie is generated
    const beforeUsed = process.memoryUsage().heapUsed / 1024 / 1024;
    LOGGER.debug(`The script uses approximately ${Math.round(beforeUsed * 100) / 100} MB`);

    this.ready = this.generateMovieTrie().then(() => {
      // log memory usage after trie is generated
      const used = process.memoryUsage().heapUsed / 1024 / 1024;
      LOGGER.debug(`The script uses approximately ${Math.round(used * 100) / 100} MB`);
    });
  }

  /*
   * generateMovieTrie returns a promise that resolves with a Trie object containing all movie titles
   */
  generateMovieTrie() {
    return new Promise((resolve) => {
      // read in the list of movies and their associated data
      const moviesFileInStream = fs.createReadStream('./server/data/movies.csv', 'utf8');

      const rl = readline.createInterface({
        input: moviesFileInStream,
        crlfDelay: Infinity
      });

      let moviesAdded = 0;

      // for each movie read in, add it to the trie
      rl.on('line', (line) => {
        const data = line.split(',');
        let movieTitle = data[0];
        const movieYear = data[1] !== 'null' ? data[1] : null;
        const movieNumVotes = isFinite(parseInt(data[2])) ? parseInt(data[2]) : 0;
        if (movieNumVotes < OBSCURE_VOTES_THRESHOLD) {
          return;
        }
        const movie = new Movie(movieTitle, movieNumVotes, movieYear);
        this.addWord(normalizeTitle(movieTitle), movie);

        // if the movie has the prefix 'the ', also add the title without it; checked before normalizing, which removes the space
        // that tells 'The Matrix' apart from 'Theory of Everything'
        if (movieTitle.substr(0, 4).toLowerCase() === 'the ' ) {
          this.addWord(normalizeTitle(movieTitle.substr(4)), movie);
        }

        moviesAdded += 1;
      });

      rl.on('close', () => {
        LOGGER.debug('movies added: ' + moviesAdded);

        resolve();
      });
    });
  }

  /*
   * getMovieTitlesFromPrefix returns a promise that resolves with a list of movie titles that begin with the given prefix
   */
  async getMovieTitlesFromPrefix(prefix, cancelToken={}) {
    prefix = normalizeTitle(prefix);

    // get movies that start with the given prefix
    const movies = await this.getWords(prefix, cancelToken, this.isExpensiveMoviePrefix(prefix));
    LOGGER.debug(`gotten list of ${movies.length} suggestions for prefix: ${prefix}`);

    // iterate through them and get the top 10 ones with most votes
    const topMovies = this.getTopMoviesByNumVotes(movies, 10);

    // sort the top movies by numVotes
    topMovies.sort((a, b) => {
      return a.compare(b);
    });

    // find any duplicate movie titles in the top 10
    const duplicateMovieTitles = topMovies.reduce((duplicateMovieTitles, movie, i, movies) => {
      movies.forEach((duplicateMovie, j) => {
        if (duplicateMovie.title === movie.title && i !== j) {
          duplicateMovieTitles.add(movie.title);
        }
      });

      return duplicateMovieTitles;
    }, new Set());

    // append a movies release year to any movies that show up as duplicates
    const movieTitles = topMovies.map((movie) => {
      if (duplicateMovieTitles.has(movie.title) && isFinite(parseInt(movie.year))) {
        return `${movie.title} (${movie.year})`;
      }

      return movie.title;
    });

    return movieTitles;
  }

  /*
   * calculates if the given prefix will be an expensive prefix to look up in the prefix tree
   */
  isExpensiveMoviePrefix(prefix) {
    // If it's short or is the beginning of 'the' it's considered expensive (prefixes are normalized, so 'the ' arrives as 'the')
    return prefix.length < 3 || prefix === 'the'.substr(0, prefix.length)
  }

  /*
   * getTopMoviesByNumVotes iterates through the given list of movies and grabs the top 10 by number of votes, or movie title length as secondary comparison
   * returns a list of 10 movie objects
   */
  getTopMoviesByNumVotes(movies, count=10) {
    const topMovies = movies.slice(0, count);

    movies.slice(count).forEach((movie) => {
      // get the movie in topMovies with the lowest number of votes
      let minTopMovieIndex = 0;
      const minTopMovie = topMovies.reduce((currentMinTopMovie, topMovie, i) => {
        if (topMovie.compare(currentMinTopMovie) > 0) {
          minTopMovieIndex = i;
          return topMovie;
        }

        return currentMinTopMovie;
      }, topMovies[0])

      // if movieNumVotes is greater than that movie, replace it in topMovies
      if (movie.compare(minTopMovie) < 0) {
        topMovies[minTopMovieIndex] = movie;
      }
    });

    return topMovies;
  }
}

module.exports.MovieTrie = MovieTrie;
