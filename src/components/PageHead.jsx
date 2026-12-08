/* eslint-disable react/prop-types */

// 各分頁標題區同高，切換分頁時內容框的起點才不會跳動
export default function PageHead({ title, intro, children }) {
  return (
    <header className="page-head">
      {title && <h1 className="page__title">{title}</h1>}
      {intro && <p className="page__intro">{intro}</p>}
      {children}
    </header>
  )
}
