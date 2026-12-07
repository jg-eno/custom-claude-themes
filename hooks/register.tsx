import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Hero } from '../types'

// Which custom theme is selected: 'spiderman', 'batman', or null for any other.
const hero = atom({ plugin: 'hero-themes', key: 'hero' } as const, null as Hero)

type ArtLine = readonly (readonly [text: string, color: string])[]

type Look = {
  icon: string
  doneIcon: string
  typed: string
  typedBold?: boolean
  spinnerWords: readonly string[]
  doneWords: readonly string[]
  tail: string
  placeholder: string
  art: readonly ArtLine[]
}

const RED = '#e23636'
const BLUE = '#447bbe'
const SILVER = '#dfeaff' // typed text (bold): bright silver with a slight blue tint, high contrast on a dark terminal
const YELLOW = '#f3d530'
const LIGHT_YELLOW = '#fff4a3' // typed text: softer than the signal yellow, easier to read at length
const ARC_REACTOR = '#6fe3ff' // typed text: glowing arc-reactor cyan-blue, bright on a dark terminal
const STEEL = '#7d8183'
const SHADOW = '#505354'

// The inline bat, in place of the 🦇 emoji: half blocks with the wing tips
// and ears raised. One text row can't hold more detail; the welcome art can.
const BAT = '▀▄▄▄▀▄▀▄▄▄▀'

// The bat-signal: a yellow oval with the bat cut out of it, so the bat shows
// the terminal's own background. Each text row packs two pixel rows into
// half blocks. The bat is drawn by columns from the left wing tip (0) to the
// centre (18) and mirrored: for each column, the first and last pixel row it
// covers. The wings rise to sharp tips, the top dips gently to the shoulders,
// then two pointed ears; the bottom has three scallops a side and a tail point.
// The oval is sized so the wing tips keep a margin of light around them.
const BAT_TOP = [0, 1, 1, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 3, 0, 2, 2]
const BAT_BOTTOM = [2, 4, 6, 8, 7, 7, 8, 10, 11, 10, 9, 10, 12, 13, 13, 14, 14, 15, 16]

function batSignal(width: number, height: number): string[] {
  const cx = (width - 1) / 2
  const cy = (height - 1) / 2
  const half = BAT_TOP.length
  const batW = 2 * half - 1
  const ox = Math.floor((width - batW) / 2)
  const oy = 4
  const isBat = (x: number, y: number): boolean => {
    let c = x - ox
    if (c < 0 || c >= batW) return false
    if (c >= half) c = batW - 1 - c
    const yy = y - oy
    return yy >= (BAT_TOP[c] ?? 0) && yy <= (BAT_BOTTOM[c] ?? -1)
  }
  const lit = (x: number, y: number): boolean => {
    if (y >= height) return false
    if (((x - cx) / (width / 2)) ** 2 + ((y - cy) / (height / 2)) ** 2 > 1) return false
    return !isBat(x, y)
  }
  const rows: string[] = []
  for (let y = 0; y < height; y += 2) {
    let row = ''
    for (let x = 0; x < width; x++) {
      const top = lit(x, y)
      const bottom = lit(x, y + 1)
      row += top && bottom ? '█' : top ? '▀' : bottom ? '▄' : ' '
    }
    rows.push(row)
  }
  return rows
}

const SIGNAL = batSignal(53, 24)
const SIGNAL_CAPTIONS: Record<number, ArtLine> = {
  4: [['THE NIGHT SHIFT', YELLOW]],
  5: [['no bug escapes', STEEL]],
}

// The spider emblem: a round head, a long abdomen and eight bent legs, drawn
// at pixel size and packed two pixel rows to a text row with half blocks.
// Each leg is a polyline on the left side, in pixels from the centre column;
// the right side mirrors it. The front pairs reach up, the back pairs down.
const SPIDER_LEGS: readonly (readonly (readonly [x: number, y: number])[])[] = [
  [[-1, 5], [-6, 2], [-9, -1]],
  [[-1, 7], [-10, 5], [-15, 0]],
  [[-2, 10], [-10, 12], [-15, 18]],
  [[-2, 11], [-7, 15], [-10, 21]],
]

function distToSegment(px: number, py: number, [ax, ay]: readonly [number, number], [bx, by]: readonly [number, number]): number {
  const dx = bx - ax
  const dy = by - ay
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
  return Math.hypot(px - ax - t * dx, py - ay - t * dy)
}

function spiderEmblem(width: number, height: number): string[] {
  const cx = (width - 1) / 2
  const inked = (x: number, y: number): boolean => {
    if (y >= height) return false
    const dx = Math.abs(x - cx)
    if ((dx / 2.3) ** 2 + ((y - 5) / 2.4) ** 2 <= 1) return true // head
    if ((dx / 3.4) ** 2 + ((y - 12.5) / 5.2) ** 2 <= 1) return true // abdomen
    return SPIDER_LEGS.some(leg => leg.slice(1).some((b, i) => distToSegment(-dx, y, leg[i]!, b) <= 0.6))
  }
  const rows: string[] = []
  for (let y = 0; y < height; y += 2) {
    let row = ''
    for (let x = 0; x < width; x++) {
      const top = inked(x, y)
      const bottom = inked(x, y + 1)
      row += top && bottom ? '█' : top ? '▀' : bottom ? '▄' : ' '
    }
    rows.push(row)
  }
  return rows
}

const SPIDER = spiderEmblem(37, 22)
const SPIDER_CAPTIONS: Record<number, ArtLine> = {
  4: [['YOUR FRIENDLY', BLUE]],
  5: [['NEIGHBORHOOD CODER', BLUE]],
}

const LOOKS: Record<'spiderman' | 'batman', Look> = {
  spiderman: {
    icon: '🕸',
    doneIcon: '🕷',
    typed: ARC_REACTOR,
    typedBold: true,
    spinnerWords: ['Web-slinging', 'Thwipping', 'Wall-crawling', 'Swinging', 'Spinning webs', 'Tingling'],
    doneWords: ['Swung', 'Webbed it up', 'Stuck the landing', 'Thwipped'],
    tail: '🕸 spidey-sense on',
    placeholder: 'Thwip! What are we building today?',
    // The spider emblem, captions beside it.
    art: SPIDER.map((row, i): ArtLine => [[`${row}   `, RED], ...(SPIDER_CAPTIONS[i] ?? [])]),
  },
  batman: {
    icon: BAT,
    doneIcon: BAT,
    typed: LIGHT_YELLOW,
    spinnerWords: ['Brooding', 'Investigating', 'Patrolling', 'Detecting', 'Lurking', 'Scanning rooftops'],
    doneWords: ['Patrolled', 'Solved', 'Vanished', 'Brooded'],
    tail: `${BAT} on patrol`,
    placeholder: 'The night is quiet. What needs solving?',
    // The signal over a skyline, captions beside it.
    art: [
      ...SIGNAL.map((row, i): ArtLine => [[`${row}   `, YELLOW], ...(SIGNAL_CAPTIONS[i] ?? [])]),
      [['               ▄     █         ▄', STEEL]],
      [['            ▄ ███ ▄  ███  ▄▄  ███ ▄', STEEL]],
      [['          ▄███████▄▄█████▄██▄▄█████▄█▄', SHADOW]],
    ],
  },
}

// A stable pick, so a turn's word doesn't change every time the line redraws.
function pick(words: readonly string[], seed: string): string {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0
  return words[Math.abs(h) % words.length] ?? words[0] ?? ''
}

async function detect($: EngineInterface): Promise<Hero> {
  const row = (await $.config.list()).find(r => r.key === 'theme')
  const value = typeof row?.value === 'string' ? row.value : ''
  if (value.includes('spiderman')) return 'spiderman'
  if (value.includes('batman')) return 'batman'
  return null
}

// Never throws: a failed lookup must not get in the way of a prompt or a setting.
async function refresh($: EngineInterface): Promise<void> {
  try {
    const now = await detect($)
    if (now !== (await read($, hero))) {
      await update($, hero, () => now)
      $.ui.invalidate('ui.render')
    }
  } catch (error) {
    $.ui.log(`hero-themes: theme check failed: ${String(error)}`)
  }
}

async function lookOf($: EngineInterface): Promise<Look | null> {
  const h = await read($, hero)
  return h === null ? null : LOOKS[h]
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await refresh($)
    return next(e)
  })

  // Picking a theme in /theme or /config; also re-checked each turn in case
  // the change came some other way.
  on('config.set', { key: 'theme' }, async ($, e, next) => {
    const result = await next(e)
    await refresh($)
    return result
  })
  on('prompt.submit', async ($, e, next) => {
    await refresh($)
    return next(e)
  })
  on('turn.complete', async ($, e, next) => {
    await refresh($)
    return next(e)
  })

  // Typed text in the theme's color.
  on('prompt.edit', async ($, e, next) => {
    const result = await next(e)
    const look = await lookOf($)
    if (look === null || result.text.length === 0) return result
    return {
      ...result,
      decorations: [...(result.decorations ?? []), { start: 0, end: result.text.length, color: look.typed, bold: look.typedBold ?? false }],
    }
  })

  // The animated line while Claude works.
  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    const look = await lookOf($)
    if (look === null || e.props.message !== null) return next(e)
    const word = `${look.icon} ${pick(look.spinnerWords, e.props.word)}`
    return next({ ...e, props: { ...e.props, word } })
  })

  // The line that closes each turn.
  on('ui.render', { component: 'TurnDuration' }, async ($, e, next) => {
    const look = await lookOf($)
    if (look === null) return next(e)
    const word = `${look.doneIcon} ${pick(look.doneWords, e.props.word + e.props.durationMs)}`
    return next({ ...e, props: { ...e.props, word } })
  })

  // Art above the welcome logo.
  on('ui.render', { component: 'Welcome' }, async ($, e, next) => {
    const look = await lookOf($)
    if (look === null) return next(e)
    const { Box, Text } = $.ui.resolve(e)
    const logo = await next(e)
    return (
      <Box flexDirection="column">
        <Box flexDirection="column" marginBottom={1}>
          {look.art.map((line, i) => (
            <Text key={`art-${i}`}>
              {line.map(([text, color], j) => (
                <Text key={`seg-${i}-${j}`} color={color}>
                  {text}
                </Text>
              ))}
            </Text>
          ))}
        </Box>
        {logo}
      </Box>
    )
  })

  // A tag at the end of the hint line under the prompt.
  on('ui.render', { component: 'PromptHint' }, async ($, e, next) => {
    const look = await lookOf($)
    if (look === null) return next(e)
    return next({ ...e, props: { ...e.props, tail: ` ${look.tail}` } })
  })

  // The example text in a new session's empty prompt.
  on('ui.render', { component: 'Placeholder' }, async ($, e, next) => {
    let look = await lookOf($)
    if (look === null) {
      // Asked possibly before session.start, so check the theme here too.
      const h = await detect($)
      look = h === null ? null : LOOKS[h]
    }
    if (look === null) return next(e)
    return next({ ...e, props: { ...e.props, text: look.placeholder } })
  })
}
