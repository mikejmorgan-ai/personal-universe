# Personal Universe

An interactive 3D star map of a life. Now burns at the center, and every memory is a star: the farther out it sits, the longer ago it happened. Memories that share people, places or themes gather into constellations.

## Run it

There is no build step.

```bash
npx serve .
```

Open the address it prints. Run this way, everything works except the parts Claude provides: the conversation, new reflections, speech and private syncing. The manual form takes over, and memories are saved in your browser.

Inside a Claude artifact the page also uses the `sample`, `db`, `user`, `downloads` and `dictation` capabilities.

## The files

| File | What it holds |
| --- | --- |
| `index.html` | The page and its controls |
| `style.css` | The glass look, layout and phone sizes |
| `data.js` | Moods, feelings, example memories, guided questions, constellation rules and zodiac seasons |
| `shaders.js` | The glow, nebula and galaxy shaders |
| `universe.js` | The 3D scene, camera and labels |
| `app.js` | Saving, panels, the conversation, the manual form, Remix and sharing |
| `three.min.js` | Three.js r160 (MIT license, included unchanged) |

## Contributing

Ideas, fixes and new moods are welcome. Open an issue or a pull request. A few things to keep:

- Time is the main structure. Distance from the center always means how long ago.
- Nothing is saved until the person confirms it.
- The zodiac layer stays invisible unless someone says they want it.
- Keep the `personal-universe-1` storage key and the shape of a saved memory, so nobody loses their stars.
- Respect reduced motion, and check a phone-sized screen.

The example memories are fictional. Please do not put real people's memories in issues.

## License

MIT. See [LICENSE](LICENSE).
