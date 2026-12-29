<a href="https://knotsofast.emircankartal.com"><img src="docs/hero.webp" alt="knot so fast. Learn to tie fishing knots. Seven knots in 3D, one step at a time." width="100%"></a>

<p align="center">
  <a href="https://knotsofast.emircankartal.com"><img src="https://img.shields.io/badge/open_the_site-101010?style=for-the-badge" alt="Open the site"></a>
  <img src="https://img.shields.io/badge/three.js-2a3fe5?style=for-the-badge" alt="Made with three.js">
  <img src="https://img.shields.io/badge/no_build_step-e8321c?style=for-the-badge" alt="No build step">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-ffd84d?style=for-the-badge&labelColor=101010" alt="MIT license"></a>
</p>

A free 3D guide that teaches beginners how to tie fishing knots. Scroll, swipe or press the arrow keys, and every move is one step. In English and Turkish.

<img src="docs/steps.webp" alt="The improved clinch being tied: thread the hook, wrap it five times, wet the knot, pull it tight." width="100%">

## What are you tying?

<img src="docs/knots.webp" alt="The seven knots with their level and strength: improved clinch, Palomar, uni, surgeon's loop, snell, double uni and FG." width="100%">

The dots show the level. The number shows how much of the line's strength is left after the knot. Every number comes with its source on the site.

## The story behind it

To go fishing, you need someone who really knows how to tie a knot. For us, that is the neighbour's kid. We used to babysit him. At 10 he started going out with his grandpa, and now he is the fishing expert who teaches us everything.

But he isn't always around. So I built **knot so fast**, just for fun, for the days when we want to fish and he can't come. Built with Opus 5.6.

## Run it

```sh
git clone https://github.com/EmircanKartal/knotsofast.git
cd knotsofast
npx wrangler dev
```

## Build your own guide

Origami, climbing ropes, neckties, braids. Anything you teach step by step can work like this. Fork it and start here.

| File | What it does |
| :-- | :-- |
| [`site/lessons.js`](site/lessons.js) | The steps, levels and strength numbers |
| [`site/words.js`](site/words.js) | Every other word, in both languages |
| [`site/scene.js`](site/scene.js) | The rope, the hook, the water and the camera |
| [`site/app.js`](site/app.js) | Scrolling, swiping and moving between steps |
| [`tools/`](tools) | Makes the rope shapes and tests the site |

## Contribute

Found a wrong step? Want another knot or language? [Open an issue](https://github.com/EmircanKartal/knotsofast/issues/new/choose) or fork the repo and send a pull request. The [short guide](CONTRIBUTING.md) has the rules. Only I merge into main.

## Contact

[Emircan Kartal on GitHub](https://github.com/EmircanKartal). For a security problem, please use the [private way](SECURITY.md).

## License

[MIT](LICENSE). Use it however you want.
