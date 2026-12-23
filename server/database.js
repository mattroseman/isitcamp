const { Pool } = require('pg');

const { Movie } = require('./movie.js');
const LOGGER = require('./logger.js');

const QUERY_ATTEMPTS = 5;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// an idle connection dropped by the database, like Neon suspending, would otherwise crash the server
pool.on('error', (err) => {
  LOGGER.error(`idle database connection failed: ${err.message}`);
});

/*
 * getMovies queries the database for movies relevant to isitcamp.
 *
 * :param minVotes: minimum number of votes a movie should have, for its rating, to filter obscure titles
 * :return: Movie instance for each record
 */
async function getMovies(minVotes) {
  for (let attempt = 1; ; attempt++) {
    try {
      const result = await pool.query(
        'SELECT title, year, rating_votes FROM movie WHERE rating_votes >= $1',
        [minVotes]
      );

      return result.rows.map((row) => {
        return new Movie(row.title, row.rating_votes, row.year);
      });
    } catch (err) {
      if (attempt === QUERY_ATTEMPTS) {
        throw err;
      }
      LOGGER.error(`getting movies failed (attempt ${attempt} of ${QUERY_ATTEMPTS}): ${err.message}`);
      // pause before attempting again
      await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
    }
  }
}

module.exports.getMovies = getMovies;
