export const scenes = [
  { key: 'mixes', color: '#ff6332', icon: 'mixes' },
  { key: 'synced', color: '#69d6af', icon: 'synced' },
  { key: 'lyrics', color: '#ffbc63', icon: 'lyrics' },
  { key: 'library', color: '#b7a3ff', icon: 'favorites' },
  { key: 'chat', color: '#679cff', icon: 'chat' },
  { key: 'keys', color: '#ff505f', icon: 'keys' },
] as const

export type SceneKey = (typeof scenes)[number]['key']
