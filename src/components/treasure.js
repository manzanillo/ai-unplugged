import React from "react"
import { withPrefix } from "gatsby"

import { Inline, useI18n } from "./i18n"
import { ROWS, COLS } from "./treasure-logic"

// Upper case: objects, lower case: the hint shown on neighbouring fields.
const ICONS = {
  K: "krokodil",
  S: "strudel",
  T: "schatz",
  k: "krokodil-hinweis",
  s: "strudel-hinweis",
  t: "schatz-hinweis",
}
const OBJECTS = ["K", "S", "T"]

const iconSrc = (code) =>
  withPrefix(`/images/activities/finde-den-schatz/icons/${ICONS[code]}.svg`)

export const Icon = ({ code, className = "" }) => (
  <img
    className={`tb-icon ${className}`}
    src={iconSrc(code)}
    alt=""
    draggable={false}
  />
)

const Cross = () => (
  <svg className="tb-cross" viewBox="0 0 10 10" aria-hidden="true">
    <path d="M1.5 1.5 8.5 8.5M8.5 1.5 1.5 8.5" />
  </svg>
)

// "S?" = possibly a whirlpool, "S-" = ruled out, "S" = derived for sure.
export const parseMarker = (marker) => ({
  code: marker[0],
  mode: marker[1] === "?" ? "maybe" : marker[1] === "-" ? "no" : "yes",
})

export const Marker = ({ marker, auto = false, ...props }) => {
  const { code, mode } = parseMarker(marker)
  return (
    <span
      className={`tb-marker is-${mode}${auto ? " is-auto" : ""}${
        props.onPointerDown ? " is-draggable" : ""
      }`}
      {...props}
    >
      <Icon code={code} />
      {mode === "no" ? <Cross /> : null}
      {mode === "maybe" ? <span className="tb-marker-q">?</span> : null}
      {mode === "yes" ? <span className="tb-marker-q is-bang">!</span> : null}
    </span>
  )
}

const describeCell = (t, coord, open, content, markers) => {
  if (open) {
    const parts = content.map((c) => t.symbols[c])
    return `${coord}: ${parts.length ? parts.join(", ") : t.empty}`
  }
  const notes = markers.map((m) => {
    const { code, mode } = parseMarker(m)
    return `${t.marker[mode]} ${t.names[code]}`
  })
  return `${coord}: ${t.covered}${notes.length ? ` (${notes.join(", ")})` : ""}`
}

export const TreasureBoard = ({
  cells,
  uncovered = "all",
  markers = {},
  autoMarkers = {},
  highlight = [],
  onCell,
  cellState,
  markerProps,
}) => {
  const { site } = useI18n()
  const t = site.treasure

  return (
    <div className="tb-board" role="group" aria-label={t.board}>
      {ROWS.map((row) => (
        <React.Fragment key={row}>
          <span className="tb-label" aria-hidden="true">
            {row}
          </span>
          {COLS.map((col) => {
            const coord = `${row}${col}`
            const content = cells[coord] || []
            const open = uncovered === "all" || uncovered.includes(coord)
            const cellMarkers = open ? [] : markers[coord] || []
            const cellAuto = open ? [] : autoMarkers[coord] || []
            const allMarkers = [...cellAuto, ...cellMarkers]
            const objects = content.filter((c) => OBJECTS.includes(c))
            const hints = content.filter((c) => !OBJECTS.includes(c))
            const state = cellState ? cellState(coord) : {}
            const classes = [
              "tb-cell",
              open ? "is-open" : "is-covered",
              highlight.includes(coord) ? "is-highlight" : "",
              state.active ? "is-active" : "",
              state.className || "",
            ]
            const label = describeCell(t, coord, open, content, allMarkers)
            const inner = open ? (
              <>
                {objects.map((c) => (
                  <Icon key={c} code={c} className="is-object" />
                ))}
                {hints.length ? (
                  <span className="tb-hints">
                    {hints.map((c) => (
                      <Icon key={c} code={c} className="is-hint" />
                    ))}
                  </span>
                ) : null}
              </>
            ) : (
              <>
                <span
                  className={`tb-coord${
                    allMarkers.length ? " has-markers" : ""
                  }`}
                >
                  {coord}
                </span>
                {allMarkers.length ? (
                  <span className="tb-markers">
                    {cellAuto.map((m) => (
                      <Marker key={`auto-${m}`} marker={m} auto />
                    ))}
                    {cellMarkers.map((m) => (
                      <Marker
                        key={m}
                        marker={m}
                        {...(markerProps ? markerProps(coord, m) : {})}
                      />
                    ))}
                  </span>
                ) : null}
              </>
            )
            // A div instead of a button, so markers on the field can be
            // dragged with pointer events in every browser.
            return onCell ? (
              <div
                key={coord}
                data-coord={coord}
                role="button"
                tabIndex={state.active ? 0 : -1}
                className={classes.join(" ")}
                aria-label={label}
                aria-disabled={!state.active}
                onClick={() => state.active && onCell(coord)}
                onKeyDown={(e) => {
                  if (state.active && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault()
                    onCell(coord)
                  }
                }}
              >
                {inner}
              </div>
            ) : (
              <div
                key={coord}
                className={classes.join(" ")}
                role="img"
                aria-label={label}
              >
                {inner}
              </div>
            )
          })}
        </React.Fragment>
      ))}
      <span aria-hidden="true" />
      {COLS.map((col) => (
        <span className="tb-label" key={col} aria-hidden="true">
          {col}
        </span>
      ))}
    </div>
  )
}

export const TreasureLegend = () => {
  const { site } = useI18n()
  return (
    <ul className="tb-legend">
      {["K", "k", "S", "s", "T", "t"].map((c) => (
        <li key={c}>
          <span className="tb-legend-tile">
            <Icon code={c} />
          </span>
          {site.treasure.symbols[c]}
        </li>
      ))}
    </ul>
  )
}

export const TreasureBoards = ({ block }) => {
  if (block.steps) {
    return (
      <ol className="tb-steps">
        {block.steps.map((step) => (
          <li className="tb-step" key={step.label}>
            <TreasureBoard cells={block.cells} {...step} />
            <p className="tb-step-text">
              <strong>{step.label}</strong> <Inline text={step.text} />
            </p>
          </li>
        ))}
      </ol>
    )
  }

  return (
    <div className="tb-single">
      <TreasureBoard cells={block.cells} />
      {block.legend ? <TreasureLegend /> : null}
    </div>
  )
}

const HintGraphic = ({ code }) => {
  const hint = code.toLowerCase()
  // 3×3 grid in reading order: hints above, left, right and below the object.
  const layout = [null, hint, null, hint, code, hint, null, hint, null]
  return (
    <div className="tr-plus">
      {layout.map((c, i) =>
        c ? (
          <span key={i} className={`tr-tile${c === code ? " is-center" : ""}`}>
            <Icon code={c} />
          </span>
        ) : (
          <span key={i} />
        )
      )}
    </div>
  )
}

const ExcludeGraphic = ({ codes }) => (
  <span className="tr-tile tr-tile-l is-exclude">
    {codes.map((c) => (
      <Icon key={c} code={c} />
    ))}
    <Cross />
  </span>
)

const CountGraphic = ({ code, count }) => (
  <span className="tr-tile tr-tile-l is-count">
    <Icon code={code} />
    <span className="tr-count">{count}×</span>
  </span>
)

const RuleCard = ({ rule }) => (
  <li className="tr-card">
    <div className="tr-graphic" aria-hidden="true">
      {rule.kind === "hint" ? <HintGraphic code={rule.objects[0]} /> : null}
      {rule.kind === "exclude" ? <ExcludeGraphic codes={rule.objects} /> : null}
      {rule.kind === "count" ? (
        <CountGraphic code={rule.objects[0]} count={rule.count} />
      ) : null}
    </div>
    <p className="tr-title">{rule.title}</p>
    <p className="tr-text">
      <Inline text={rule.text} />
    </p>
  </li>
)

export const TreasureRules = ({ block }) => (
  <div className="tr-groups">
    {block.groups.map((group) => (
      <div className="tr-group" key={group.title}>
        <p className="tr-group-title">{group.title}</p>
        {group.text ? (
          <p className="tr-group-text">
            <Inline text={group.text} />
          </p>
        ) : null}
        <ul className="tr-cards">
          {group.rules.map((rule) => (
            <RuleCard key={rule.title} rule={rule} />
          ))}
        </ul>
      </div>
    ))}
  </div>
)
