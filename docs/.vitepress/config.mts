import { defineConfig } from 'vitepress'
import { createSearchRender } from './search-render.mjs'
import { loadCharacters, siteNav } from './characters.mjs'

const { roster, majorCast } = loadCharacters()

export default defineConfig({
  lang: 'zh-CN',
  title: 'OhGamers 星环设定集',
  description: 'OhGamers 星环纪元官方美术设定集：十一人全员主视觉、角色图鉴、世界总纲、主线漫画连载与通用制作规范。',
  cleanUrls: true,
  // Serve the superseded technical manuscript as a download only. Indexing
  // it as a second page would return obsolete elevations in local search.
  srcExclude: ['public/catalog/world/wt-city-archive.md', 'public/catalog/world/wt-relief-notes.md'],
  appearance: false,
  markdown: { headers: true },
  head: [
    ['meta', { name: 'theme-color', content: '#FAF7F1' }],
    [
      'link',
      {
        rel: 'icon',
        type: 'image/svg+xml',
        href: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 256 256%22%3E%3Ccircle cx=%22128%22 cy=%22128%22 r=%22122%22 fill=%22%23171B24%22 stroke=%22%23E59E35%22 stroke-width=%2210%22/%3E%3Cg transform=%22translate(33.5,75.5) scale(0.875)%22 fill=%22none%22 stroke=%22%23FFF8EB%22 stroke-width=%2224%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M 79.52 103.85 A 48 48 0 1 1 108 60 A 48 48 0 1 0 204 60 L 167.5 60%22/%3E%3Cpath d=%22M 136.48 16.15 A 48 48 0 0 1 192.23 28.51%22 stroke=%22%23F5B95A%22/%3E%3C/g%3E%3C/svg%3E',
      },
    ],
  ],
  themeConfig: {
    siteTitle: 'OhGamers · 星环设定集',
    nav: siteNav(roster, majorCast),
    sidebar: {},
    outline: { label: '本页目录', level: [2, 3] },
    docFooter: { prev: '上一页', next: '下一页' },
    sidebarMenuLabel: '章节导航',
    returnToTopLabel: '回到顶部',
    darkModeSwitchLabel: '外观',
    skipToContentLabel: '跳至正文',
    footer: {
      message: '角色、美术、漫画与相关 IP 资产的使用须另行获得授权。',
      copyright: 'OhGamers · Astral Ring Official Art & Design Archive',
    },
    search: {
      provider: 'local',
      options: {
        _render: createSearchRender(),
        locales: {
          root: {
            translations: {
              button: { buttonText: '检索设定集', buttonAriaLabel: '检索设定集' },
              modal: {
                displayDetails: '显示详情',
                resetButtonTitle: '清除搜索',
                backButtonTitle: '关闭搜索',
                noResultsText: '未找到相关设定或词条',
                footer: {
                  selectText: '跳转',
                  selectKeyAriaLabel: 'Enter 键',
                  navigateText: '切换',
                  navigateUpKeyAriaLabel: '向上键',
                  navigateDownKeyAriaLabel: '向下键',
                  closeText: '关闭',
                  closeKeyAriaLabel: 'Escape 键',
                },
              },
            },
          },
        },
      },
    },
  },
})
