# The MCC Tower

An interactive explainer of the Millennium Challenge Corporation model as a tower of blocks. Pull a block or add one from the bench, see what each block rests on, reinforces or leans on, and check the build against two kinds of test: shocks (does it stay standing?) and newer demands (can it do the job?). There is no single right MCC, and one tool cannot carry every objective.

## Files

- `src/model/data.js`: every block, score, link, preset and test. Edit here to change the assumptions.
- `src/model/model.js`: the scoring rules. No DOM, so `test.js` can run it.
- `src/App.jsx` and `src/components/`: the page, built with React.
- `src/article.js`: the link to the accompanying article. It is the only place the link lives; change it when the post is published.
- `test.js`: checks on the data and the scoring.
- `public/`: copied as is. Holds the note's PDF and `play.html`, which redirects old links to the game.
- `mcc-tower-thought-piece.md`: the source of the note.

## Run it

```
npm install
npm run dev      # local server with live reload
npm test         # checks on the data and the model
npm run build    # static site in dist/
```

Pushing to `main` runs the tests, builds the site and deploys it to GitHub Pages (`.github/workflows/pages.yml`).

## Judgment, not data

All audience, rigor, leverage, load, strain and support scores are the author's judgment, not polled positions. Economic rigor is scored as a property of the instrument, not as a group of people.

Jenga is a registered trademark of its owner. This project is an independent policy explainer and is not affiliated with, sponsored by, or endorsed by the owner of Jenga or by Hasbro. The name appears only as a familiar metaphor in the body copy of the note.
