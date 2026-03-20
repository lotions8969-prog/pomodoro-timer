export const metadata = {
  title: 'ポモドーロタイマー',
  description: '集中力を高めるポモドーロタイマー',
}

export default function RootLayout({ children }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  )
}
