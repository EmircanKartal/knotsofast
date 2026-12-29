# Contributing

Thanks for helping. Fork the repo, make your change on a new branch and send a pull request to `main`. Every pull request is read and merged by [Emircan](https://github.com/EmircanKartal).

## The rules

1. **One change per pull request.** Say what changes and why.
2. **The check must pass.** It uses the site like a person and looks at every lesson on six phone sizes.
3. **Every strength number needs a source** that anyone can open. If there is no published test, mark it as an estimate.
4. **Both languages.** A new text goes into English and Turkish. If you don't speak one of them, say so and we will help.
5. **Plain words.** Short sentences that a beginner understands on the first read.
6. **Keep it light.** No build step, no cookies, no new library without asking first. Anything you add must be free to share under MIT.
7. **No keys, passwords or personal data**, also not in old commits.

For a new knot or a big change, open an issue first so nobody does the work twice.

## Run the check

```sh
npm install --no-save playwright && npx playwright install chromium
python3 -m http.server 4700 --directory site
```

Then, in a second window:

```sh
node tools/check.mjs
```

Changed a lesson? Run `node tools/llms.mjs` too. How the files fit together is in [tools/README.md](tools/README.md).
