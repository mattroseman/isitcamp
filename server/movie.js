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

module.exports.Movie = Movie;
