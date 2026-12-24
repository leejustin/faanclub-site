# Faan Club

Justin’s story, a tour of the Faan Club app and browser tools for Hong Kong mahjong. Serve this directory as-is.
No build, backend, account, analytics service or private app checkout is needed.

## Local preview

Run `npm run dev` with Python 3 installed and open [the site](http://127.0.0.1:4174/).
The JavaScript modules need HTTP. Run `npm test` with Node 22 or later.
The tests use the built-in Node test runner and have no package dependencies.

## Tools

- The [homepage](index.html) starts with four untimed, five-tile lessons. The
  first row is in the HTML. `js/lesson.js` handles choices, hints and replay.
- [Scoring chart](scoring.html) and [calculator](calculator.html) share the pattern names,
  values and examples in `js/patterns.js`. The calculator links back to specific
  patterns. A link such as `calculator.html?example=half` loads a scored example.
- `js/score.js` finds the highest-scoring legal layout under Faan Club house rules.
  No flowers counts toward the minimum. Drawn flower bonuses count toward the
  minimum only when enabled. Ordinary hands cap at 10 faan and limit hands replace
  all other lines.
- [Play solo](play.html) deals a single East-round practice hand against three
  computer seats. The practice table uses a zero-faan minimum with seven pairs off.
- [Speed drill](speed.html) generates hands with exactly one discard that leaves a
  winning draw. The browser stores only the best accuracy and mean correct time
  per clock setting in local storage. Games and calculator hands stay in memory.

## Hosting

GitHub Pages serves the root of `main`. Keep `.nojekyll`, `support.html` and
`privacy.html` in place. Relative links support the project URL and a custom domain.
Once faanclub.app is registered, configure its DNS and custom domain in Pages,
enable HTTPS and update the absolute `og:image` URLs to use the production host.

## Artwork

Faan Club supplies the app screenshots, app icon and [tile artwork](assets/tiles/ATTRIBUTION.md).
The coach is the cat from One Bamboo, drawn as an inline SVG in `index.html`.
The animation in `lesson.css` respects reduced motion. `js/lesson.js` directs
the cat’s gaze and pauses the animation when the lesson is offscreen.
The lesson uses Faan Club’s Cat café, Puppy park, Garden and Dim sum tile faces.
The flowers on the Garden tiles represent the dots suit.
The gallery uses landscape gameplay captures and portrait screenshots of Play, Practice and the hand explainer.
The tool illustrations are original 3D renders. Fonts are served locally.
The [Fraunces](assets/fonts/fraunces-OFL.txt), [DM Sans](assets/fonts/dm-sans-OFL.txt),
[Patrick Hand](assets/fonts/patrick-hand-OFL.txt) and [Ma Shan Zheng](assets/fonts/ma-shan-zheng-OFL.txt) licenses are included.
Ma Shan Zheng provides the outlines for the red seal.
The [App Store badge](https://tools.applemediaservices.com/api/badges/download-on-the-app-store/black/en-us?size=250x83) is from Apple.
