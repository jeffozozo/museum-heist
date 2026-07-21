# Museum Heist

A simple HTML5/JavaScript resource-constraint game for CS 1500.

## What changed in version 2

- Every student receives the same fixed set of 16 artifacts.
- The optimal solution uses seven artifacts.
- The game checks every possible combination to determine the true optimal value.
- After a heist, students see their haul value, the optimal haul value, their percentage score, and the value they left behind.
- The game never reveals which artifacts make up the optimal haul.
- There are no npm dependencies, so the project does not require `npm install`.

## Run locally

```bash
npm start
```

Then open:

```text
http://localhost:3000
```

You can also run it without npm:

```bash
node server.js
```

## Deploy to Railway

1. Create a GitHub repository and add these files.
2. Create a Railway project from the repository.
3. Railway will use `npm start` and the `PORT` environment variable automatically.
4. Generate a public domain in Railway's service settings.

## Customize

The resource limits and fixed artifacts are near the top of `game.js`.
