/* eslint-disable react/prop-types */

export default function TableOfContents({ headings }) {
  // 不改網址，讓文章頁的「返回」仍回到上一頁
  const jump = (event, id) => {
    event.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <ul className="toc">
      {headings.map(({ id, depth, text }) => (
        <li key={id} className={depth === 3 ? 'toc__sub' : undefined}>
          <a href={`#${id}`} onClick={(event) => jump(event, id)}>{text}</a>
        </li>
      ))}
    </ul>
  )
}
