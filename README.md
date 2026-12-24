# Personal Universe

An interactive 3D star map of a life. Now burns at the center, and every memory is a star: the farther out it sits, the longer ago it happened. Memories that share people, places or themes gather into constellations.

## The opening

A first visit shows the galaxy, one line and two ways in: watch the flyby, or add a first memory. Neither is required, and "Look around first" skips both. The flyby stops on any press. The bottom edge is kept clear because Claude shows its own sign-in notice there. The guide asks what to be called the first time someone goes to talk with it.

Someone starting their own sky is offered one optional first star: the day they were born. A year is enough, nothing is saved until they press the button, and it is not offered again once that star exists.

## Where a star sits

Nothing about a star's place is only decoration:

- **Distance** from the center is how long ago it happened.
- **Direction** is its constellation. Inside one, the stars run in the order things happened, so moments close in time sit side by side.
- **Height** is how the memory feels now, set in `RISE` in `data.js`. Wonder, joy and love rise, peace rests on the horizon, longing and grief lie deeper. Changing the feeling moves the star.

A small amount of scatter keeps neighbors from overlapping.

## People

Up to eight of the people named most often in someone's memories get a ringed star of their own, joined by a thread to every memory they share. Pressing one lists those memories, and the flyby stops at the closest person. Redacted pictures never name them, and Remix can turn them off.

## Run it

There is no build step.

```bash
npx serve .
```

Open the address it prints. Run this way, everything works except the parts Claude provides: the conversation, new reflections, speech and private syncing. The manual form takes over, and memories are saved in your browser.

Inside a Claude artifact the page also uses the `sample`, `db`, `user`, `downloads`, `dictation` and `tts` capabilities.

A hosted copy, such as one on GitHub Pages, points its invitations and star links at its own address (`location.origin + location.pathname`), so there is nothing to change. To force one address, set `SITE_URL` at the top of `app.js`. Inside Claude the links open the artifact.

Outside Claude there is no guide to talk to and nothing syncs. Memories are added with the form and stay in that browser under the `personal-universe-1` key, and everything else works, including backup files.

## Talking out loud

One press on the microphone starts a chat: it listens, sends after a pause of about two seconds, and speaks the reply. Press Reply to answer, or to cut in. The chat ends when someone presses End chat, says goodbye, or stays quiet for three minutes. The status pill always shows what it is doing.

The guide only ever speaks in Claude's own voice, the one the person chose in their Claude settings. The voices built into browsers sound like machines, so the page never uses them, and where Claude's voice is not offered the guide writes instead. That includes the hosted copy.

Claude artifacts only open the microphone from a press, and block the Claude voice while it is open. That is why a spoken reply closes the microphone and Reply opens it again. "Hands-free chat, with written replies" in the Sound panel keeps the microphone open for the whole chat instead. The timings sit together above `heard` in `app.js`.

## Finding the way back

No browser lets a page bookmark itself. "Bookmark this universe" in the Memories panel shows the shortcut or the home screen steps for the device in hand and copies the address. The same tip appears once, inside a panel, after a first memory is saved, and `set.marked` keeps it from returning.

## The galaxy at the center

Zoomed out to the cosmos, a life is one galaxy, drawn from its memories in `fingerprint` and `grow` in `universe.js`:

- **Size and fullness** follow the number of memories: a soft core up to five, forming arms up to fifteen, a full spiral beyond that. Replaying a life grows it too.
- **Color** follows what the memories are about: gold and rose for love and family, sapphire and cyan for milestones and origins, violet and amber when they balance. Picking a mood in Remix takes over, and "From my memories" hands it back.
- **Shape** follows how the memories connect. Shared people and constellations wind the arms tighter.

Each person a star was sent to or came from has a small galaxy nearby. The page knows only the first name someone typed and the star the two share, and both stay with that person's own saved data.

## Sharing

Pictures, loops, messages and star links all pass one question first: hide all labels, redact sensitive info, or share as is. Redacting swaps titles for general themes and removes names, places and exact dates. The link in a message opens a new universe and never holds anyone's memories. The two things that skip the question are the fixed one-line invitation, which holds nothing personal, and the private backup file in Remix.

The system share menu only appears where the browser allows it. Claude artifacts do not, so there people save the picture first. TikTok has no way to receive a video from a web page, so that button saves a vertical loop and links to TikTok's upload page.

## Feedback & Bug Reports (For Forks)

The official version of **Personal Universe** uses [bugloop.ai](https://bugloop.ai) for opt-in feedback and bug reporting. No personal memories, names, or photos are ever attached automatically.

If you fork or self-host your own copy of this project, please **update or remove the feedback endpoint** so bug reports from your deployment don't route to the original project inbox:

1. Open the main config section at the top of `app.js`.
2. Locate the `FEEDBACK_URL` constant.
3. Replace the whole value with your own bugloop.ai project key or feedback link, or set it to `null` / `""` to hide the **bug icon** completely.

A project key opens the report form on the page, and needs your site's address on that project's list of allowed origins. A link opens in a new tab, and is the choice that works inside Claude, where outside scripts cannot load. The official copy uses both: the key on its GitHub Pages site, and inside Claude a link to that site ending in `#report`, which opens the report box there. Browser, screen size and zoom level go with a report only if the person ticks the box.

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
| `flyby.mp4` | A 15-second clip of the flyby, for sharing |
| `three.min.js` | Three.js r160 (MIT license, included unchanged) |

## Contributing

Ideas, fixes and new moods are welcome. Open an issue or a pull request. A few things to keep:

- Time is the main structure. Distance from the center always means how long ago, direction means its constellation, and height means how it feels.
- The Memories list can be dragged into any order. That order is only for the list and Flyby, and never changes a date or a distance.
- Nothing leaves the page without the privacy question.
- Typed memories are saved only when the person confirms them. In a chat out loud, stars are added as the person talks, each with an Undo.
- Sound and voice stay off until someone asks for them.
- A star link holds a title, a date, an optional note and an optional first name to sign it, and nothing else. The name of the person it is for never goes in it. Nothing is sent automatically.
- The zodiac layer stays invisible unless someone says they want it.
- Keep the `personal-universe-1` storage key and the shape of a saved memory, so nobody loses their stars.
- Respect reduced motion, and check a phone-sized screen.

The fourteen example memories, and the people in them, are fictional. Please do not put real people's memories in issues.

## License

MIT. See [LICENSE](LICENSE).
