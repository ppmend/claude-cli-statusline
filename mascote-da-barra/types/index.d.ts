export type Art = string

declare module 'claude-code' {
  interface PluginState {
    'mascote-da-barra': { art: Art }
  }
}
