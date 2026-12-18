import { readFileSync } from 'node:fs'

export default {
  watch: ['./story/student-half-price.json'],
  load() {
    const source = new URL('./story/student-half-price.json', import.meta.url)
    const { title, status, scenes, pages } = JSON.parse(readFileSync(source, 'utf8'))
    const number = page => String(page).padStart(2, '0')
    return {
      title, status, scenes,
      pageCount: pages.reduce((sum, p) => sum + p.span, 0),
      panels: pages.reduce((sum, p) => sum + p.panels, 0),
      pages: pages.map(({ page, title, span }) => ({
        page, title, span,
        label: number(page) + (span === 2 ? '–' + number(page + 1) : ''),
        image: '/books/student-half-price/' + number(page) + '.jpg',
        thumb: '/books/student-half-price/thumbs/' + number(page) + '.jpg',
      })),
    }
  },
}
