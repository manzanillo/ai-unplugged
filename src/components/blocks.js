import React from "react"
import { withPrefix } from "gatsby"

import { Inline, useI18n } from "./i18n"
import { TreasureBoards, TreasureRules } from "./treasure"

const Caption = ({ number, caption }) => {
  const { site } = useI18n()
  if (!caption) return null
  return (
    <figcaption>
      {number ? (
        <span className="fig-number">
          {site.ui.figure} {number}
        </span>
      ) : null}
      {caption}
    </figcaption>
  )
}

const Figure = ({ block }) => (
  <figure className={`fig fig-${block.size || "m"}`}>
    <div className="fig-paper">
      <img src={withPrefix(block.src)} alt={block.alt} loading="lazy" />
    </div>
    <Caption number={block.number} caption={block.caption} />
  </figure>
)

const Gallery = ({ block }) => (
  <figure className="fig fig-l">
    <div className="fig-gallery">
      {block.items.map((item) => (
        <div className="fig-paper" key={item.src}>
          <img src={withPrefix(item.src)} alt={item.alt} loading="lazy" />
        </div>
      ))}
    </div>
    <Caption number={block.number} caption={block.caption} />
  </figure>
)

const TreeNode = ({ node, edge }) => {
  const { site } = useI18n()
  const isLeaf = typeof node === "string"
  return (
    <li>
      {edge ? <span className="tree-edge">{edge}</span> : null}
      <span className={isLeaf ? "tree-leaf" : "tree-question"}>
        {isLeaf ? node : node.q}
      </span>
      {isLeaf ? null : (
        <ul>
          <TreeNode node={node.yes} edge={site.ui.yes} />
          <TreeNode node={node.no} edge={site.ui.no} />
        </ul>
      )}
    </li>
  )
}

export const DecisionTree = ({ tree }) => (
  <div className="tree" role="group">
    <ul>
      <TreeNode node={tree} />
    </ul>
  </div>
)

const Variant = ({ block }) => (
  <div className="variant">
    <h3>{block.title}</h3>
    <div className="variant-grid">
      <div className="variant-data">
        {block.data.map((d) => (
          <div className="data-card" key={d.title}>
            <p className="data-card-title">{d.title}</p>
            <dl>
              {d.rows.map((row) => (
                <div key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <DecisionTree tree={block.tree} />
    </div>
  </div>
)

const Table = ({ block }) => (
  <div className="table-wrap">
    <table>
      <thead>
        <tr>
          {block.head.map((h, i) => (
            <th key={i} scope="col">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {block.rows.map((row) => (
          <tr key={row[0]}>
            {row.map((cell, i) =>
              i === 0 ? (
                <th key={i} scope="row">
                  {cell}
                </th>
              ) : (
                <td key={i} className={`cell-${cell.toLowerCase()}`}>
                  {cell}
                </td>
              )
            )}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

const Roles = ({ block }) => (
  <ol className="roles">
    {block.items.map((item) => (
      <li key={item.label}>
        <span className="role-badge" aria-hidden="true">
          {item.label}
        </span>
        <p>
          <strong className="sr-only">{item.label} </strong>
          <Inline text={item.text} />
        </p>
      </li>
    ))}
  </ol>
)

const Block = ({ block }) => {
  switch (block.type) {
    case "p":
      return (
        <p>
          <Inline text={block.text} />
        </p>
      )
    case "h3":
      return <h3>{block.text}</h3>
    case "list":
      return (
        <ul className="bullets">
          {block.items.map((item) => (
            <li key={item}>
              <Inline text={item} />
            </li>
          ))}
        </ul>
      )
    case "figure":
      return <Figure block={block} />
    case "gallery":
      return <Gallery block={block} />
    case "variant":
      return <Variant block={block} />
    case "table":
      return <Table block={block} />
    case "roles":
      return <Roles block={block} />
    case "treasure-rules":
      return (
        <figure className="fig fig-l">
          <TreasureRules block={block} />
          <Caption number={block.number} caption={block.caption} />
        </figure>
      )
    case "treasure-board":
      return (
        <figure className="fig fig-l">
          <div className="fig-paper tb-paper">
            <TreasureBoards block={block} />
          </div>
          <Caption number={block.number} caption={block.caption} />
        </figure>
      )
    case "note":
      return (
        <p className="note">
          <Inline text={block.text} />
        </p>
      )
    default:
      return null
  }
}

const Blocks = ({ blocks }) =>
  blocks.map((block, i) => <Block key={i} block={block} />)

export default Blocks
