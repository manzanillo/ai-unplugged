import React from "react"

const defaultTriangles = [
  {
    color: "#2DD4BF",
    size: 46,
    style: { top: "12%", left: "6%", transform: "rotate(-18deg)" },
  },
  {
    color: "#FB7185",
    size: 54,
    style: { top: "20%", right: "9%", transform: "rotate(14deg)" },
  },
  {
    color: "#FBBF24",
    size: 34,
    style: { bottom: "18%", left: "14%", transform: "rotate(8deg)" },
  },
  {
    color: "#7DD3FC",
    size: 40,
    style: { bottom: "12%", right: "16%", transform: "rotate(-30deg)" },
  },
  {
    color: "#A78BFA",
    size: 28,
    style: { top: "48%", right: "4%", transform: "rotate(40deg)" },
  },
]

const Triangles = ({ items = defaultTriangles }) => (
  <div className="triangles" aria-hidden="true">
    {items.map((t, i) => (
      <svg
        key={i}
        style={t.style}
        width={t.size}
        height={t.size}
        viewBox="0 0 46 46"
      >
        <polygon points="23,0 46,46 0,46" fill={t.color} />
      </svg>
    ))}
  </div>
)

export default Triangles
