export interface NewsItem {
  /** 格式：YYYY/MM/DD */
  date: string
  /** 列表上顯示的短標語，最多 30 個字元 */
  thumbnail: string
  title: string
  /** HTML 字串。只放自己寫的內容，因為會用 v-html 直接渲染 */
  content: string
}

export const newsContent: NewsItem[] = [
  {
    date: '2026/12/12',
    thumbnail: 'Wow new latte!',
    title: "You won't believe how good they are!",
    content: `
      <p>Here will put contents and maybe links, photos.</p>
      <a href="https://google.com" target="_blank" rel="noopener noreferrer">Web link</a>
    `,
  },
  {
    date: '2026/12/25',
    thumbnail: 'Wow more new latte!',
    title: "You won't believe how good they are!",
    content: `
      <p>Here will put contents and maybe links, photos.</p>
      <a href="https://google.com" target="_blank" rel="noopener noreferrer">Web link</a>
    `,
  },
]

// 開發時提醒：thumbnail 超過 30 個字元
for (const item of newsContent) {
  if (item.thumbnail.length > 30) {
    console.warn(`[NewsContent] ${item.date} 的 thumbnail 超過 30 個字元`)
  }
}