//#region  news photos
const mochiPhoto = new URL('../assets/news/mochi.png', import.meta.url).href;
// #endregion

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
    thumbnail: 'Korean Fruit Mochi has arrived Ottawa!',
    title: "You won't believe how good they are!",
    content: `
<div class="flex flex-col items-center justify-center gap-2">
      <h4>Korean Fruit Mochi Gift Set (4 pcs) | 샤플 과일 찹쌀떡 CAD$20.00</h4>
      <img class="w-full h-auto p-1" src="${mochiPhoto}" alt="Korean Fruit Mochi Gift Set" />
      <a href="https://www.sharpflewaffle.com" target="_blank" rel="noopener noreferrer" class="reg-text-box p-1"><h6>Order Now</h6></a>
</div>
    `,
  },
  {
    date: '2026/12/10',
    thumbnail: 'Our catering website is now live! Check it out.',
    title: "Let your meeting fun and tasty now!",
    content: `
    <div class="flex flex-col items-center justify-center gap-2">
      <h4>Tell your boss about our catering services!</h4>
      <a href="https://cateringottawa.com/" target="_blank" rel="noopener noreferrer" class="reg-text-box p-1"><h6>Check out the web</h6></a>
</div>
    `,
  },
    {
    date: '2026/12/14',
    thumbnail: 'New Game is now available! Check it out.',
    title: "Mochi Match",
    content: `
    <div class="flex flex-col items-center justify-center gap-2">
      <h4>Play the game!</h4>
      <a href="https://beamish-travesseiro-025f19.netlify.app/?fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAafyoqGgjSS4DitgnlEQHEwWkyFpIJkIcRcJ0afK8-8s4WlO8knVDKuLgLU6pw_aem_SZ-Pq_PXsd-xzw3Hunx3eA" target="_blank" rel="noopener noreferrer" class="reg-text-box p-1"><h6>Check out the web</h6></a>
</div>
    `,
  },
]

// 開發時提醒：thumbnail 超過 30 個字元
for (const item of newsContent) {
  if (item.thumbnail.length > 30) {
    console.warn(`[NewsContent] ${item.date} 的 thumbnail 超過 30 個字元`)
  }
}