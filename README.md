# isitcamp

Based on Susan Sontag's "Notes on Camp" (1964): [web](http://www.jahsonic.com/NoC.html) · [PDF](https://queerartpractices.wordpress.com/wp-content/uploads/2014/07/sontag_camp.pdf)

## Startup

```bash
docker compose up --build
```

- Dev app: http://localhost:3000 (rebuilds on save; refresh the page to see changes)
- API: http://localhost:5000

### Initialize the database

The API has an autocomplete endpoint, which initializes its data from a postgres database.
An initial dataset of movies is in `server/data/movie.sql.gz`. Unzip and load into a postgres instance to use autocomplete.

```bash
docker compose up -d postgres
gunzip -c server/data/movie.sql.gz | docker exec -i isitcamp_postgres psql -U user -d movies
```

## To-do

- [ ] Redo hosting
- [ ] Fix bug in the survey flow, possibly when calculating the final result
- [ ] Do a full end-to-end edit of the site's copy
- [ ] Optimize autocomplete: move the trie logic into its own package, bringing in the work from my separate trie repo if it isn't already here
  - [ ] Save the built trie to a file and load it on startup instead of rebuilding it from the CSV (e.g. `v8.serialize`; class methods need re-attaching after load)
- [ ] Include shorts in autocomplete (e.g. Meshes of the Afternoon; IMDb `titleType` is `short`, about 19k have 100+ votes)
- [ ] Store a history of previous scores locally
- [ ] Show the type of camp on the results page, not just the score: tag results as naive, deliberate or pure camp
  - [ ] Use the existing `quantifier: 'naive'` tags on Q23 and Q26, and add a `deliberate` tag (e.g. Q5 "no")
  - [ ] Decide what earns "pure camp": Sontag uses naive and pure for the same thing (notes 18 and 23), so it needs its own rule, e.g. naive plus a high score

### Possible suggestions

- Score against each path's own maximum: divide by the points reachable on the path actually taken, not the global max of 25. Today a recent film caps at 92% (skips 30b/31) and a serious film that fails (Sontag's naive camp) caps at 96%.
- Don't count "idk" as "no": drop idk questions from both the points and the max, since it's missing data, not evidence against camp.
- Log-odds scoring: each answer nudges the odds up or down ("no" can count against camp), then convert to a percentage with a sigmoid. Spreads results more naturally; weights could be tuned against known camp / not-camp films (e.g. the ones Sontag lists).
