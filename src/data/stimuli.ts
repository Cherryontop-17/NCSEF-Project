/**
 * Object pairs for the doorway task. Each pair is two visually/semantically similar
 * objects. One is shown in the room; its partner can serve as a LURE at probe time.
 */
export interface StimObject {
  name: string
  emoji: string
}
export type StimPair = [StimObject, StimObject]

export const OBJECT_PAIRS: StimPair[] = [
  [{ name: 'apple', emoji: '🍎' }, { name: 'orange', emoji: '🍊' }],
  [{ name: 'soccer ball', emoji: '⚽' }, { name: 'basketball', emoji: '🏀' }],
  [{ name: 'key', emoji: '🔑' }, { name: 'lock', emoji: '🔒' }],
  [{ name: 'red book', emoji: '📕' }, { name: 'green book', emoji: '📗' }],
  [{ name: 'umbrella', emoji: '☂️' }, { name: 'closed umbrella', emoji: '🌂' }],
  [{ name: 'candle', emoji: '🕯️' }, { name: 'light bulb', emoji: '💡' }],
  [{ name: 'pencil', emoji: '✏️' }, { name: 'pen', emoji: '🖊️' }],
  [{ name: 'cap', emoji: '🧢' }, { name: 'top hat', emoji: '🎩' }],
  [{ name: 'chair', emoji: '🪑' }, { name: 'couch', emoji: '🛋️' }],
  [{ name: 'alarm clock', emoji: '⏰' }, { name: 'watch', emoji: '⌚' }],
  [{ name: 'guitar', emoji: '🎸' }, { name: 'violin', emoji: '🎻' }],
  [{ name: 'teddy bear', emoji: '🧸' }, { name: 'bear', emoji: '🐻' }],
  [{ name: 'cup', emoji: '🥤' }, { name: 'coffee mug', emoji: '☕' }],
  [{ name: 'cactus', emoji: '🌵' }, { name: 'potted plant', emoji: '🪴' }],
  [{ name: 'hammer', emoji: '🔨' }, { name: 'wrench', emoji: '🔧' }],
  [{ name: 'socks', emoji: '🧦' }, { name: 'gloves', emoji: '🧤' }],
  [{ name: 'banana', emoji: '🍌' }, { name: 'corn', emoji: '🌽' }],
  [{ name: 'camera', emoji: '📷' }, { name: 'video camera', emoji: '📹' }],
  [{ name: 'balloon', emoji: '🎈' }, { name: 'yo-yo', emoji: '🪀' }],
  [{ name: 'backpack', emoji: '🎒' }, { name: 'handbag', emoji: '👜' }],
  [{ name: 'sneaker', emoji: '👟' }, { name: 'boot', emoji: '🥾' }],
  [{ name: 'scissors', emoji: '✂️' }, { name: 'paperclip', emoji: '📎' }],
  [{ name: 'pizza', emoji: '🍕' }, { name: 'sandwich', emoji: '🥪' }],
  [{ name: 'bicycle', emoji: '🚲' }, { name: 'scooter', emoji: '🛴' }],
  [{ name: 'donut', emoji: '🍩' }, { name: 'bagel', emoji: '🥯' }],
  [{ name: 'cupcake', emoji: '🧁' }, { name: 'cake', emoji: '🍰' }],
  [{ name: 'headphones', emoji: '🎧' }, { name: 'microphone', emoji: '🎤' }],
  [{ name: 'phone', emoji: '📱' }, { name: 'laptop', emoji: '💻' }],
  [{ name: 'broom', emoji: '🧹' }, { name: 'bucket', emoji: '🪣' }],
  [{ name: 'soap', emoji: '🧼' }, { name: 'lotion', emoji: '🧴' }],
  [{ name: 'football', emoji: '🏈' }, { name: 'rugby ball', emoji: '🏉' }],
  [{ name: 'sunflower', emoji: '🌻' }, { name: 'rose', emoji: '🌹' }],
  [{ name: 'spoon', emoji: '🥄' }, { name: 'fork and knife', emoji: '🍴' }],
  [{ name: 'dice', emoji: '🎲' }, { name: 'puzzle piece', emoji: '🧩' }],
  [{ name: 'bell', emoji: '🔔' }, { name: 'trumpet', emoji: '🎺' }],
  [{ name: 'grapes', emoji: '🍇' }, { name: 'blueberries', emoji: '🫐' }],
]

export interface Room {
  name: string
  wall: string
  floor: string
  accent: string
}

export const ROOMS: Room[] = [
  { name: 'Kitchen', wall: '#fde68a', floor: '#b45309', accent: '#f59e0b' },
  { name: 'Library', wall: '#c7d2fe', floor: '#3730a3', accent: '#6366f1' },
  { name: 'Garage', wall: '#d1d5db', floor: '#374151', accent: '#6b7280' },
  { name: 'Bedroom', wall: '#fbcfe8', floor: '#9d174d', accent: '#ec4899' },
  { name: 'Classroom', wall: '#bbf7d0', floor: '#166534', accent: '#22c55e' },
  { name: 'Art Studio', wall: '#fed7aa', floor: '#9a3412', accent: '#f97316' },
  { name: 'Lab', wall: '#a5f3fc', floor: '#155e75', accent: '#06b6d4' },
  { name: 'Music Room', wall: '#ddd6fe', floor: '#5b21b6', accent: '#8b5cf6' },
]

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function randomDigits(n: number): string {
  let s = ''
  let last = -1
  for (let i = 0; i < n; i++) {
    let d = Math.floor(Math.random() * 10)
    while (d === last) d = Math.floor(Math.random() * 10)
    s += d
    last = d
  }
  return s
}
