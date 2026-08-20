import type { SectionKey, SectionMeta } from '@/types'

export const sections: SectionMeta[] = [
  { key: 'books', path: '/books', name: '读一本书', navName: '读书', eyebrow: 'READING', intro: '在一页一页的安静里，拓宽生命的边界。', cardClass: 'portrait book', icon: 'book' },
  { key: 'films', path: '/films', name: '看一部影片', navName: '观影', eyebrow: 'CINEMA', intro: '借一束银幕的光，看见不同的人生。', cardClass: 'portrait film', icon: 'film' },
  { key: 'travel', path: '/travel', name: '享受一段旅行', navName: '旅行', eyebrow: 'JOURNEY', intro: '去往远方，也重新遇见自己。', cardClass: 'landscape', icon: 'travel' },
  { key: 'sports', path: '/sports', name: '开启一次运动', navName: '运动', eyebrow: 'MOVEMENT', intro: '让身体流动起来，让心也变得轻盈。', cardClass: 'landscape', icon: 'sport' },
  { key: 'writing', path: '/writing', name: '写一段文字', navName: '写作', eyebrow: 'WRITING', intro: '把一闪而过的念头，认真地留在纸上。', cardClass: 'landscape', icon: 'write' },
  { key: 'speech', path: '/speech', name: '做一场演讲', navName: '演讲', eyebrow: 'SPEAKING', intro: '让表达清晰有力，让思想抵达更多人。', cardClass: 'landscape', icon: 'speech' },
  { key: 'daily', path: '/daily', name: '日精进', navName: '精进', eyebrow: 'DAILY GROWTH', intro: '微小但持续地，成为更好的自己。', cardClass: 'square', icon: 'daily' },
]

export const sectionMap = Object.fromEntries(sections.map((section) => [section.key, section])) as Record<SectionKey, SectionMeta>
