# custom-claude-themes

Spider-Man and Batman inspired color themes for the Claude Code CLI, built on the
`dark-ansi` preset, plus a small mod that adds matching icons, welcome art and a
colored prompt. Everything ships as one plugin (`hero-themes`), so it installs the
same way on Windows, macOS and Linux: no files to copy into `~/.claude` by hand.

| | Spider-Man (Web-Slinger) | Batman (Dark Knight) |
|---|---|---|
| Accent (spinner, Claude label) | suit red `#e23636` | bat-signal yellow `#f3d530` |
| Prompt border | suit blue `#447bbe` | gunmetal `#505354` |
| Text you type | bold blue-silver `#dfeaff` | light yellow `#fff4a3` |
| Spinner | `🕸 Web-slinging…` | `▀▄▄▄▀▄▀▄▄▄▀ Brooding…` |
| End of turn | `🕷 Swung for 3s` | `▀▄▄▄▀▄▀▄▄▄▀ Patrolled for 3s` |
| Hint line | `🕸 spidey-sense on` | `▀▄▄▄▀▄▀▄▄▄▀ on patrol` |
| Welcome art | a red spider emblem | a bat-signal over a city skyline |

## Install

From GitHub (github.com/jg-eno/custom-claude-themes), at the prompt of a Claude Code session:

```
/plugin install hero-themes --marketplace jg-eno/custom-claude-themes
```

Answer `y` to add the marketplace, then pick a scope (user scope makes it available
in every project). From a shell instead:

```
claude plugin install hero-themes --marketplace jg-eno/custom-claude-themes
```

From a local clone (any OS), at the Claude Code prompt:

```
/plugin marketplace add /path/to/custom-claude-themes
/plugin install hero-themes@custom-claude-themes
```

Then pick a theme with `/theme`. They are listed as **Spider-Man (Web-Slinger)** and
**Batman (Dark Knight)**; in `settings.json` they appear as
`"theme": "custom:hero-themes:spiderman"` or `"custom:hero-themes:batman"`.
The icons, art and prompt color switch with the theme, and stay off for any other theme.

## Layout

```
.claude-plugin/plugin.json       plugin manifest (ships ./themes/)
.claude-plugin/marketplace.json  makes this repository installable with /plugin
themes/spiderman.json            color theme, base dark-ansi
themes/batman.json               color theme, base dark-ansi
hooks/hooks.json                 points at the mod's module
hooks/register.tsx               icons, spinner words, welcome art, typed-text color
types/index.d.ts                 the mod's state contract
```

## Notes

- Claude's reply text is not recolored: with the `dark-ansi` base it uses your
  terminal's own foreground color. Change that in your terminal's settings if wanted.
- Emoji width depends on your terminal font.
- Theme colors use 24-bit hex; terminals without truecolor will approximate them.
- Edit `themes/*.json` to tweak colors (tokens are listed in the Claude Code docs under
  "Create a custom theme"), and `LOOKS` in `hooks/register.tsx` for words and art.
- Fan-made and unofficial; not affiliated with Marvel or DC. No official logos or art.
