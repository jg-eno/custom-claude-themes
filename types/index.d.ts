export type Hero = 'spiderman' | 'batman' | null

declare module 'claude-code' {
  interface PluginState {
    'hero-themes': { hero: Hero }
  }
}
