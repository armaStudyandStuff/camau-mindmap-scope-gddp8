// Unified 24x24 geometric stroke icons (stroke-width 1.75, currentColor) — zero emojis

export type IconKey =
  | 'compass'
  | 'terrain'
  | 'map'
  | 'soil'
  | 'sun'
  | 'thermometer'
  | 'rain'
  | 'sun-dry'
  | 'waves'
  | 'boat'
  | 'tide'
  | 'anchor'
  | 'trees'
  | 'shield'
  | 'leaf'
  | 'bird'
  | 'island'
  | 'fish'
  | 'wind'
  | 'book'
  | 'check-circle'
  | 'alert-triangle'
  | 'handshake';

export const ICON_PATHS: Record<IconKey, string> = {
  compass:
    '<circle cx="12" cy="12" r="9"/><polygon points="15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3 15.8 8.2"/>',
  terrain:
    '<path d="M3 19h18L14.5 7l-4 6-2.5-3.5L3 19Z"/>',
  map:
    '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5Z"/><path d="M9 4v13.5M15 6.5V20"/>',
  soil:
    '<path d="M12 20v-8"/><path d="M12 12c0-4 3-7 7-7 0 4-3 7-7 7Z"/><path d="M12 14c0-3.5-2.5-6-6-6 0 3.5 2.5 6 6 6Z"/><path d="M5 20h14"/>',
  sun:
    '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  thermometer:
    '<path d="M14 14.76V5a2 2 0 1 0-4 0v9.76a4 4 0 1 0 4 0Z"/><path d="M12 17v-5"/>',
  rain:
    '<path d="M6.5 14a4.5 4.5 0 1 1 .8-8.9A5.5 5.5 0 0 1 18 7.5a3.5 3.5 0 0 1-.5 6.5H6.5Z"/><path d="M8 17v3M12 18v3M16 17v3"/>',
  'sun-dry':
    '<circle cx="12" cy="10" r="3.5"/><path d="M12 3v1.5M5.6 5.6l1.1 1.1M18.4 5.6l-1.1 1.1M3 15h18M5 19h14"/>',
  waves:
    '<path d="M2 9c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/><path d="M2 15c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/>',
  boat:
    '<path d="M4 16h16l-2 4H6l-2-4Z"/><path d="M12 4v12"/><path d="M12 5l6 7h-6"/>',
  tide:
    '<path d="M12 3a7 7 0 0 0 7 7 7 7 0 1 1-7-7Z"/><path d="M3 19c2-1.2 4-1.2 6 0s4 1.2 6 0 4-1.2 6 0"/>',
  anchor:
    '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M7 10h10M5 14a7 7 0 0 0 14 0"/>',
  trees:
    '<path d="M12 3 7 11h10L12 3Z"/><path d="M12 9 6 17h12L12 9Z"/><path d="M12 17v4"/>',
  shield:
    '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z"/><path d="m9.5 12 1.8 1.8 3.5-3.8"/>',
  leaf:
    '<path d="M19 5c-7 0-12 4.5-12 11.5V19h2.5C16.5 19 19 14 19 5Z"/><path d="M7 19c2-3 5-6 9-9"/>',
  bird:
    '<path d="M4 17c3 0 5-2 6-5 1-3 3.5-6 7.5-6 1 0 1.8.3 2.5.8l-2 2.2c0 4.5-3.5 8-8.5 8H4Z"/><path d="M14.5 9h.01"/>',
  island:
    '<path d="M3 19h18"/><path d="M6 19c1.5-3 4-4.5 6-4.5s4.5 1.5 6 4.5"/><path d="M12 14.5V8"/><path d="M12 8c2-2 5-2 6.5-.5"/><path d="M12 8c-2-2-5-2-6.5-.5"/>',
  fish:
    '<path d="M6.5 12c2.5-3.5 7-4.5 11.5-2-1.5 1-1.5 3 0 4-4.5 2.5-9 1.5-11.5-2Z"/><path d="M6.5 12 3 9v6l3.5-3Z"/><path d="M14.5 11.5h.01"/>',
  wind:
    '<path d="M3 9h11a2.5 2.5 0 1 0-2.5-2.5"/><path d="M3 13h15a2.5 2.5 0 1 1-2.5 2.5"/><path d="M3 17h7"/>',
  book:
    '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5V5.5Z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>',
  'check-circle':
    '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.2 2.4 2.4 4.8-5.2"/>',
  'alert-triangle':
    '<path d="M12 4 3.5 19h17L12 4Z"/><path d="M12 10v4M12 16.5h.01"/>',
  handshake:
    '<path d="M3 11.5 7 8l4 3 4-3 6 4.5"/><path d="m7 14 2.5 2.5a2 2 0 0 0 2.8 0L17 12"/>',
};
