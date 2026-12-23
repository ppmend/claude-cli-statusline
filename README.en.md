<div align="center">

# Claude Code status bar, with a mascot

[Português](README.md) · **English**

<img src="imagens/en/demo.svg" alt="A Claude Code session: the mascot dances next to the status bar and changes outfits with each season" width="880">

A two-line status bar for [Claude Code](https://code.claude.com), plus a tiny mascot that<br>
keeps you company while Claude works and dresses up for the holidays.

**[▶ Open the interactive gallery](https://ppmend.github.io/claude-cli-statusline/galeria.html?lang=en)**

[Seasons](#seasons) · [Install](#install) · [How it works](#how-it-works) · [Make it yours](#make-it-yours) · [Credits](#credits)

</div>

## What you get

- **A mascot with 42 animations.** It fishes, naps, drinks coffee, moonwalks and vanishes in a puff of smoke. Colors are soft and there are pauses between gestures, because this stays on your screen all day. When Claude is waiting for you, it only blinks.
- **Eight seasonal outfits.** They switch on by themselves, following your computer's clock.
- **A compaction counter**, next to the context bar, so you know how many times the conversation was summarized.
- **Everything else at a glance:** clocks, session, folder, git branch, pull request, model, context, cost and usage limits.
- **No extra lines.** The mascot fits in the two lines the bar already uses.

## Seasons

Click a mascot to jump to its 42 animations.

<table>
<tr>
<td align="center"><a href="#christmas"><img src="imagens/christmas.svg" width="230" alt="Mascot with a Santa hat and suit"></a><br><b>Christmas</b><br><sub>First Sunday of Advent to January 6</sub></td>
<td align="center"><a href="#carnival"><img src="imagens/carnival.svg" width="230" alt="Mascot with colorful feathers"></a><br><b>Carnival</b><br><sub>Friday to Shrove Tuesday</sub></td>
<td align="center"><a href="#easter"><img src="imagens/easter.svg" width="230" alt="Mascot with bunny ears"></a><br><b>Easter</b><br><sub>Palm Sunday to the Sunday after Easter</sub></td>
</tr>
<tr>
<td align="center"><a href="#valentines"><img src="imagens/valentines.svg" width="230" alt="Blushing mascot under a floating heart"></a><br><b>Valentine's Day (Brazil)</b><br><sub>June 10 to 12</sub></td>
<td align="center"><a href="#festa-junina"><img src="imagens/festa-junina.svg" width="230" alt="Mascot in a plaid shirt under a string of little flags"></a><br><b>Festa Junina</b><br><sub>The rest of June</sub></td>
<td align="center"><a href="#independence"><img src="imagens/independence.svg" width="230" alt="Mascot in a green and yellow shirt"></a><br><b>Independence Week (Brazil)</b><br><sub>September 1 to 7</sub></td>
</tr>
<tr>
<td align="center"><a href="#childrens-day"><img src="imagens/childrens-day.svg" width="230" alt="Mascot with a propeller and toy block clothes"></a><br><b>Children's Day (Brazil)</b><br><sub>October 5 to 12</sub></td>
<td align="center"><a href="#halloween"><img src="imagens/halloween.svg" width="230" alt="Mascot turned into a pumpkin with glowing eyes"></a><br><b>Halloween</b><br><sub>October 24 to 31</sub></td>
<td align="center"><a href="#everyday"><img src="imagens/everyday.svg" width="230" alt="Mascot without an outfit"></a><br><b>Everyday</b><br><sub>The rest of the year</sub></td>
</tr>
</table>

The props change too. At Christmas the bouncing ball becomes an ornament, the plant grows into a pine tree and the rain turns to snow.

### All 42 animations, season by season

<a id="christmas"></a>
<details>
<summary>🎄 <b>Christmas</b></summary>
<br>
<img src="imagens/en/christmas.svg" alt="The 42 animations: Christmas" width="880">
</details>

<a id="carnival"></a>
<details>
<summary>🎭 <b>Carnival</b></summary>
<br>
<img src="imagens/en/carnival.svg" alt="The 42 animations: Carnival" width="880">
</details>

<a id="easter"></a>
<details>
<summary>🐰 <b>Easter</b></summary>
<br>
<img src="imagens/en/easter.svg" alt="The 42 animations: Easter" width="880">
</details>

<a id="valentines"></a>
<details>
<summary>💘 <b>Valentine's Day</b></summary>
<br>
<img src="imagens/en/valentines.svg" alt="The 42 animations: Valentine's Day" width="880">
</details>

<a id="festa-junina"></a>
<details>
<summary>🌽 <b>Festa Junina</b></summary>
<br>
<img src="imagens/en/festa-junina.svg" alt="The 42 animations: Festa Junina" width="880">
</details>

<a id="independence"></a>
<details>
<summary>🇧🇷 <b>Independence Week</b></summary>
<br>
<img src="imagens/en/independence.svg" alt="The 42 animations: Independence Week" width="880">
</details>

<a id="childrens-day"></a>
<details>
<summary>🧸 <b>Children's Day</b></summary>
<br>
<img src="imagens/en/childrens-day.svg" alt="The 42 animations: Children's Day" width="880">
</details>

<a id="halloween"></a>
<details>
<summary>🎃 <b>Halloween</b></summary>
<br>
<img src="imagens/en/halloween.svg" alt="The 42 animations: Halloween" width="880">
</details>

<a id="everyday"></a>
<details>
<summary>☕ <b>Everyday</b></summary>
<br>
<img src="imagens/en/everyday.svg" alt="The 42 animations: Everyday" width="880">
</details>

**Want to play with them?** Open the [interactive gallery](https://ppmend.github.io/claude-cli-statusline/galeria.html?lang=en): pick a season, pause, and switch between English and Portuguese.

## Install

You need Python 3 and a recent Claude Code (tested on 2.1.356).

```bash
git clone https://github.com/ppmend/claude-cli-statusline.git
cd claude-cli-statusline
python instalar.py
```

Then close and reopen Claude Code.

> [!IMPORTANT]
> The installer **replaces** your `~/.claude/statusline.py`. It keeps the current one as `statusline.py.bak-mascote`, and your settings as `settings.json.bak-mascote`. If you customized yours, compare them first.

<details>
<summary><b>I only want the mascot</b></summary>
<br>

It works next to any status bar with two lines or more. Copy the folder `mascote-da-barra` into `~/.claude/skills/` and reopen Claude Code.

</details>

<details>
<summary><b>Uninstall</b></summary>
<br>

- **Mascot:** delete `~/.claude/skills/mascote-da-barra`.
- **Status bar:** in `~/.claude`, copy `statusline.py.bak-mascote` over `statusline.py`, and restore the `statusLine` key in `settings.json` from `settings.json.bak-mascote`.

</details>

## How it works

There are two independent pieces:

| Piece | What it does |
|---|---|
| `statusline.py` | Claude Code runs it every few seconds. It receives the session data and prints the two lines of text. |
| `mascote-da-barra/` | A Claude Code mod. It takes those two lines and draws the mascot at the right edge, up to 8 frames per second. |

<details>
<summary><b>How does it fit in two lines?</b></summary>
<br>

Each character becomes four pixels, using block symbols such as `▛` and `▟`. Two lines give a canvas 4 pixels tall, which is the whole body. Hats, ears and flags are painted over the rule that separates the prompt from the status bar, so they add 2 more pixels without adding a line.

</details>

<details>
<summary><b>How does it know the date?</b></summary>
<br>

It checks your computer's clock once a minute. Easter, Carnival and Advent move every year, so they are calculated.

</details>

<details>
<summary><b>How are compactions counted?</b></summary>
<br>

Claude Code leaves a mark in the session history each time it summarizes the conversation. The bar counts those marks and remembers where it stopped, so it never rereads a large file.

</details>

<details>
<summary><b>Does it slow anything down, or send data anywhere?</b></summary>
<br>

With the session idle, Claude Code used 1.9% of one CPU core with the mascot and 1.1% without it. Everything is read on your own computer and nothing is sent out.

</details>

## Good to know

- Hats, ears and flags only show in Claude Code's fullscreen layout. In the classic layout you still get the clothes and the props.
- If the window is too narrow, the mascot steps out and the text stays. With a full bar it needs about 125 columns.
- The status bar text, the installer messages and the code comments are in Portuguese. The bar shows the time in Brazil and Portugal; change it in `clocks()`, inside `statusline.py`.
- The compaction counter depends on an internal Claude Code file. If its format changes, the counter stays at 0 and the bar keeps working.
- Tested on Windows 11 with Python 3.12. Not tested on macOS or Linux.

## Make it yours

| To change | Edit |
|---|---|
| Animations and their order | `ACTS`, in `mascote-da-barra/hooks/gestos.ts` |
| Seasons: dates, outfits and props | `SEASONS`, in `mascote-da-barra/hooks/epocas.ts` |

An outfit is a small drawing, one letter per pixel. This is the Santa suit:

```ts
wear: [
  '....RRRRRRWW', // hat
  '..WWWWWWWW..', // hat trim
  '',             // head
  '',             // eyes
  '..RRRRRRRR..', // shirt
  '..RRRRRRRR..', // legs
]
```

```bash
claude plugin test mascote-da-barra   # run the tests
node gera-galeria.mjs                 # rebuild the gallery
node gera-imagens.mjs                 # rebuild the images in this page
```

## Credits

- **Matheus Edson** ([@MatheusEdson](https://github.com/MatheusEdson)) created the original two-line status bar that this project builds on.
- **Pedro Mendonça** ([@ppmend](https://github.com/ppmend)) added the compaction counter, the mascot, its animations and the seasons, working with Claude Code.

## License

The code is under the [MIT license](LICENSE): use it, change it and share it, keeping the copyright notice.

This is an unofficial fan project, not affiliated with Anthropic. Claude and its mascot belong to Anthropic and are not covered by the license.
