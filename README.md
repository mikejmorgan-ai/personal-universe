# Personal Universe

An interactive 3D star map of a life. Now burns at the center, and every memory is a star: the farther out it sits, the longer ago it happened. Memories that share people, places or themes gather into constellations.

## Run it

There is no build step.

```bash
npx serve .
```

Open the address it prints. Run this way, everything works except the parts Claude provides: the conversation, new reflections, speech and private syncing. The manual form takes over, and memories are saved in your browser.

Inside a Claude artifact the page also uses the `sample`, `db`, `user`, `downloads`, `dictation` and `tts` capabilities.

Invitations and star links point at the address in `LINK`, near the guide section of `app.js`. Change it if you host your own copy.

## Talking out loud

One press on the microphone starts a chat that runs by itself: it listens, sends after a pause of about two seconds, speaks the reply, and listens again until someone ends it, says goodbye, or stays quiet for three minutes. The status pill always shows what it is doing.

Claude artifacts only open the microphone from a press, and block the Claude voice while it is open. So the microphone stays open for the whole chat, everything heard while the guide speaks is thrown away, and the reply uses a voice on the person's own device. The timings sit together above `heard` in `app.js`.

## Sharing

Pictures, loops, messages and star links all pass one question first: hide all labels, redact sensitive info, or share as is. Redacting swaps titles for general themes and removes names, places and exact dates. The link in a message opens a new universe and never holds anyone's memories. The two things that skip the question are the fixed one-line invitation, which holds nothing personal, and the private backup file in Remix.

The system share menu only appears where the browser allows it. Claude artifacts do not, so there people save the picture first. TikTok has no way to receive a video from a web page, so that button saves a vertical loop and links to TikTok's upload page.

## The files

| File | What it holds |
| --- | --- |
| `index.html` | The page and its controls |
| `style.css` | The glass look, layout and phone sizes |
| `data.js` | Moods, feelings, star types, example memories, guided questions, constellation rules and zodiac seasons |
| `shaders.js` | The glow, nebula and galaxy shaders |
| `universe.js` | The 3D scene, camera, flyby and labels |
| `sound.js` | The optional ambient pad, made with the Web Audio API |
| `app.js` | The guide, star links, saving, panels, the conversation, the manual form, Remix and sharing |
| `three.min.js` | Three.js r160 (MIT license, included unchanged) |

## Contributing

Ideas, fixes and new moods are welcome. Open an issue or a pull request. A few things to keep:

- Time is the main structure. Distance from the center always means how long ago.
- The Memories list can be dragged into any order. That order is only for the list and Flyby, and never changes a date or a distance.
- Nothing leaves the page without the privacy question.
- Typed memories are saved only when the person confirms them. In a chat out loud, stars are added as the person talks, each with an Undo.
- Sound and voice stay off until someone asks for them.
- A star link holds a title, a date and an optional note, and nothing else. Nothing is sent automatically.
- The zodiac layer stays invisible unless someone says they want it.
- Keep the `personal-universe-1` storage key and the shape of a saved memory, so nobody loses their stars.
- Respect reduced motion, and check a phone-sized screen.

The example memories are fictional. Please do not put real people's memories in issues.

## License

MIT. See [LICENSE](LICENSE).
