import React, { useEffect, useReducer, useRef, useState } from "react"

import { Icon, Marker, TreasureBoard, parseMarker } from "./treasure"
import {
  START,
  analyse,
  buildCells,
  isPlayable,
  neighbours,
  randomBoard,
  safeMoves,
} from "./treasure-logic"

const RANDOM = "random"

// A: memorise everything, B: "?" cards appear automatically next to hints,
// C: like B, but a field can only be uncovered once both dangers have been
// ruled out on it with exclusion cards.
const MODES = {
  a: { tray: [] },
  b: { tray: ["K", "S", "K-", "S-"], auto: true },
  c: { tray: ["K", "S", "K-", "S-"], auto: true, needsExclusion: true },
}
const MODE_KEYS = Object.keys(MODES)
const DEFAULT_MODE = "b"

const fmt = (text, vars) =>
  text.replace(/\{(\w+)\}/g, (_, key) => (key in vars ? vars[key] : ""))

const freshGame = (planId, objects) => ({
  planId,
  objects,
  cells: buildCells(objects),
  uncovered: [START],
  markers: {},
  moves: [],
  status: "playing",
  fatal: null,
  dangerKnown: false,
  notice: null,
})

const withMarker = (list = [], marker) => {
  const { code } = parseMarker(marker)
  return [...list.filter((m) => parseMarker(m).code !== code), marker].sort()
}

const setMarkers = (markers, coord, list) => {
  const next = { ...markers }
  if (list.length) next[coord] = list
  else delete next[coord]
  return next
}

const reducer = (state, action) => {
  const editable = (coord) =>
    state.status === "playing" && !state.uncovered.includes(coord)

  switch (action.type) {
    case "new":
      return freshGame(action.planId, action.objects)
    case "reset":
      return freshGame(state.planId, state.objects)
    case "notice":
      return { ...state, notice: action.notice }
    case "place": {
      if (!editable(action.coord)) return state
      const list = withMarker(state.markers[action.coord], action.marker)
      return {
        ...state,
        markers: setMarkers(state.markers, action.coord, list),
        notice: null,
      }
    }
    case "remove": {
      const list = (state.markers[action.coord] || []).filter(
        (m) => m !== action.marker
      )
      return {
        ...state,
        markers: setMarkers(state.markers, action.coord, list),
        notice: null,
      }
    }
    case "toggle": {
      const current = state.markers[action.coord] || []
      return reducer(state, {
        ...action,
        type: current.includes(action.marker) ? "remove" : "place",
      })
    }
    case "move": {
      if (!editable(action.to)) return state
      const removed = reducer(state, {
        ...action,
        type: "remove",
        coord: action.from,
      })
      return reducer(removed, { ...action, type: "place", coord: action.to })
    }
    case "open": {
      const coord = action.coord
      if (state.status !== "playing" || !isPlayable(coord, state.uncovered))
        return state
      const before = analyse(state.objects, state.uncovered)
      const content = state.cells[coord] || []
      const deducible = before.safe.includes(coord)
      const next = {
        ...state,
        uncovered: [...state.uncovered, coord],
        markers: setMarkers(state.markers, coord, []),
        moves: [...state.moves, { coord, content, deducible }],
        notice: { kind: deducible ? "safe" : "open", coord },
      }
      if (content.includes("K") || content.includes("S")) {
        return {
          ...next,
          status: "lost",
          fatal: coord,
          dangerKnown: before.danger.includes(coord),
          notice: null,
        }
      }
      if (content.includes("T")) return { ...next, status: "won", notice: null }
      return next
    }
    default:
      return state
  }
}

// "?" cards next to every uncovered hint, unless a sure card lies there.
const autoMarkers = (state) => {
  const result = {}
  state.uncovered.forEach((open) => {
    const hints = (state.cells[open] || []).filter((c) => c === c.toLowerCase())
    neighbours(open).forEach((coord) => {
      if (state.uncovered.includes(coord)) return
      hints.forEach((hint) => {
        const code = hint.toUpperCase()
        const placed = state.markers[coord] || []
        const list = result[coord] || []
        const decided = placed.includes(code) || placed.includes(`${code}-`)
        if (!decided && !list.includes(`${code}?`))
          result[coord] = [...list, `${code}?`].sort()
      })
    })
  })
  return result
}

const Content = ({ content, empty }) =>
  content.length ? (
    <span className="game-log-icons">
      {content.map((c) => (
        <span className="tb-legend-tile" key={c}>
          <Icon code={c} />
        </span>
      ))}
    </span>
  ) : (
    <span className="game-log-empty">{empty}</span>
  )

const ModePicker = ({ g, mode, onChange }) => (
  <div className="game-panel">
    <h2 className="game-panel-title">{g.mode.title}</h2>
    <div className="game-modes" role="radiogroup" aria-label={g.mode.title}>
      {MODE_KEYS.map((key) => (
        <button
          key={key}
          type="button"
          role="radio"
          aria-checked={mode === key}
          className={`game-mode${mode === key ? " is-selected" : ""}`}
          onClick={() => onChange(key)}
        >
          <span className="game-mode-letter">{key.toUpperCase()}</span>
          <span className="game-mode-title">{g.modes[key].title}</span>
        </button>
      ))}
    </div>
    <p className="game-mode-text">{g.modes[mode].text}</p>
  </div>
)

const Tray = ({ g, markers, tool, setTool, pointerProps, suppressClick }) => (
  <div className="game-panel game-tray">
    <h2 className="game-panel-title">{g.tray.title}</h2>
    <div className="game-tray-cards">
      {markers.map((marker) => (
        <div
          key={marker}
          role="button"
          tabIndex={0}
          className={`game-card${tool === marker ? " is-selected" : ""}`}
          aria-pressed={tool === marker}
          onClick={() =>
            !suppressClick.current && setTool(tool === marker ? null : marker)
          }
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              setTool(tool === marker ? null : marker)
            }
          }}
          {...pointerProps(marker)}
        >
          <Marker marker={marker} />
          <span className="game-card-label">{g.tray.labels[marker]}</span>
        </div>
      ))}
    </div>
    <p className="game-panel-hint">
      <span className="only-pointer">{g.tray.hintPointer}</span>
      <span className="only-touch">{g.tray.hintTouch}</span>
    </p>
  </div>
)

const Result = ({ g, state, onReset, onNew }) => {
  const open = state.moves.filter((m) => !m.deducible).length
  const won = state.status === "won"
  const killer = (state.fatal ? state.cells[state.fatal] : []).includes("K")
    ? "K"
    : "S"

  let text = state.dangerKnown ? g.lost.derivable : g.lost.risk
  if (won) {
    const extra = open
      ? fmt(open === 1 ? g.won.openOne : g.won.open, { n: open })
      : g.won.perfect
    text = `${fmt(g.won.text, { n: state.moves.length })} ${extra}`
  }

  return (
    <div className={`game-result is-${state.status}`} role="status">
      <span className="game-result-icon" aria-hidden="true">
        <Icon code={won ? "T" : killer} />
      </span>
      <div>
        <p className="game-result-title">
          {won ? g.won.title : fmt(g.lost[killer], { coord: state.fatal })}
        </p>
        <p className="game-result-text">{text}</p>
        <div className="game-result-actions">
          <button type="button" className="button" onClick={onNew}>
            {g.actions.new}
          </button>
          <button
            type="button"
            className="button button-ghost"
            onClick={onReset}
          >
            {g.actions.again}
          </button>
        </div>
      </div>
    </div>
  )
}

const TreasureGame = ({ game: g }) => {
  const [planId, setPlanId] = useState(RANDOM)
  const [mode, setMode] = useState(DEFAULT_MODE)
  const [tool, setTool] = useState(null)
  const [dropCoord, setDropCoord] = useState(null)
  // Server render uses the first print board; a random board follows on mount.
  const [state, dispatch] = useReducer(
    reducer,
    freshGame(g.plans[0].id, g.plans[0].objects)
  )
  const config = MODES[mode]

  const startGame = (id) => {
    const plan = g.plans.find((p) => p.id === id)
    dispatch({
      type: "new",
      planId: id,
      objects: plan ? plan.objects : randomBoard(),
    })
    setTool(null)
  }

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("modus")
    if (MODES[requested]) setMode(requested)
    startGame(RANDOM)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setTool(null)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const changeMode = (key) => {
    setMode(key)
    setTool(null)
    dispatch({ type: "reset" })
    const url = new URL(window.location.href)
    url.searchParams.set("modus", key)
    window.history.replaceState(null, "", url)
  }

  const playing = state.status === "playing"
  const markersOf = (coord) => state.markers[coord] || []
  const hasDangerCard = (coord) =>
    markersOf(coord).some((m) => m === "K" || m === "S")
  const hasExclusions = (coord) =>
    markersOf(coord).includes("K-") && markersOf(coord).includes("S-")

  const onCell = (coord) => {
    if (suppressClick.current) return
    if (tool) {
      dispatch({ type: "toggle", coord, marker: tool })
      return
    }
    if (hasDangerCard(coord)) {
      dispatch({ type: "notice", notice: { kind: "blocked", coord } })
    } else {
      dispatch({ type: "open", coord })
    }
  }

  // Drag & drop with pointer events: works with mouse, pen and touch in
  // every browser. A short tap without movement stays a normal click.
  const stateRef = useRef(state)
  stateRef.current = state
  const pending = useRef(null)
  const suppressClick = useRef(false)
  const [ghost, setGhost] = useState(null)

  const startPointer = (e, marker, from) => {
    if (stateRef.current.status !== "playing" || e.button > 0) return
    if (from) e.stopPropagation()
    pending.current = {
      marker,
      from,
      x: e.clientX,
      y: e.clientY,
      active: false,
    }
  }

  useEffect(() => {
    const coordAt = (x, y) => {
      const el = document.elementFromPoint(x, y)
      const cell = el && el.closest("[data-coord]")
      const coord = cell && cell.getAttribute("data-coord")
      const s = stateRef.current
      return coord && s.status === "playing" && !s.uncovered.includes(coord)
        ? coord
        : null
    }
    const finish = () => {
      pending.current = null
      setGhost(null)
      setDropCoord(null)
    }
    const onMove = (e) => {
      const p = pending.current
      if (!p) return
      if (!p.active && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 6) return
      p.active = true
      e.preventDefault()
      setGhost({ marker: p.marker, x: e.clientX, y: e.clientY })
      setDropCoord(coordAt(e.clientX, e.clientY))
    }
    const onUp = (e) => {
      const p = pending.current
      if (!p || !p.active) {
        pending.current = null
        return
      }
      suppressClick.current = true
      setTimeout(() => {
        suppressClick.current = false
      }, 0)
      const coord = coordAt(e.clientX, e.clientY)
      if (coord && p.from && p.from !== coord)
        dispatch({ type: "move", from: p.from, to: coord, marker: p.marker })
      else if (coord && !p.from)
        dispatch({ type: "place", coord, marker: p.marker })
      // Markers dragged off the board are taken away, like lifting a card.
      else if (!coord && p.from)
        dispatch({ type: "remove", coord: p.from, marker: p.marker })
      finish()
    }
    window.addEventListener("pointermove", onMove, { passive: false })
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", finish)
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", finish)
    }
  }, [])

  const trayPointer = (marker) =>
    playing ? { onPointerDown: (e) => startPointer(e, marker, null) } : {}

  const markerProps = (coord, marker) =>
    playing && config.tray.includes(marker)
      ? { onPointerDown: (e) => startPointer(e, marker, coord) }
      : {}

  const tipCoord =
    state.notice && state.notice.kind === "tip" ? state.notice.coord : null

  const cellState = (coord) => {
    const open = state.uncovered.includes(coord)
    if (!playing) {
      const classes = []
      if (!open) classes.push("is-revealed")
      if (coord === state.fatal) classes.push("is-fatal")
      if (state.status === "won" && coord === state.objects.T[0])
        classes.push("is-found")
      return { active: false, className: classes.join(" ") }
    }
    if (open) return { active: false }
    const playable = isPlayable(coord, state.uncovered)
    const locked = playable && config.needsExclusion && !hasExclusions(coord)
    const classes = []
    if (playable && !tool) {
      if (hasDangerCard(coord)) classes.push("is-flagged")
      else if (locked) classes.push("is-locked")
    }
    if (coord === tipCoord) classes.push("is-tip")
    if (coord === dropCoord) classes.push("is-drop")
    return {
      active: tool ? true : playable && !locked,
      className: classes.join(" "),
    }
  }

  const showTip = () => {
    const moves = safeMoves(state.objects, state.uncovered)
    const coord = moves.length
      ? moves[Math.floor(Math.random() * moves.length)]
      : null
    setTool(null)
    dispatch({
      type: "notice",
      notice: coord ? { kind: "tip", coord } : { kind: "tipNone" },
    })
  }

  const deduced = state.moves.filter((m) => m.deducible).length

  const notice = state.notice
  let message = tool ? g.status.place : g.modes[mode].status
  let messageType = "info"
  if (!playing) message = g.status.end
  else if (notice) {
    message = fmt(g.notice[notice.kind], { coord: notice.coord })
    messageType = notice.kind
  }

  return (
    <div className="game-layout">
      {ghost ? (
        <div
          className="game-ghost"
          style={{ left: ghost.x, top: ghost.y }}
          aria-hidden="true"
        >
          <Marker marker={ghost.marker} />
        </div>
      ) : null}
      <div className="game-main">
        <div
          className={`fig-paper tb-paper game-board-card${
            tool ? " is-marking" : ""
          } is-mode-${mode}`}
        >
          <p className={`game-message is-${messageType}`} aria-live="polite">
            {message}
          </p>
          <TreasureBoard
            cells={state.cells}
            uncovered={playing ? state.uncovered : "all"}
            markers={state.markers}
            autoMarkers={playing && config.auto ? autoMarkers(state) : {}}
            onCell={onCell}
            cellState={cellState}
            markerProps={markerProps}
          />
          {playing ? null : (
            <Result
              g={g}
              state={state}
              onReset={() => dispatch({ type: "reset" })}
              onNew={() => startGame(planId)}
            />
          )}
        </div>
      </div>

      <aside className="game-side">
        <ModePicker g={g} mode={mode} onChange={changeMode} />

        {config.tray.length ? (
          <Tray
            g={g}
            markers={config.tray}
            tool={tool}
            setTool={setTool}
            pointerProps={trayPointer}
            suppressClick={suppressClick}
          />
        ) : null}

        <div className="game-panel">
          <h2 className="game-panel-title">{g.stats.title}</h2>
          <dl className="game-stats">
            <div>
              <dt>{g.stats.moves}</dt>
              <dd>{state.moves.length}</dd>
            </div>
            <div className="is-safe">
              <dt>{g.stats.deduced}</dt>
              <dd>{deduced}</dd>
            </div>
          </dl>
          <div className="game-actions">
            <button
              type="button"
              className="button button-small"
              onClick={showTip}
              disabled={!playing}
            >
              {g.actions.tip}
            </button>
            <button
              type="button"
              className="button button-small button-ghost"
              onClick={() => dispatch({ type: "reset" })}
            >
              {g.actions.again}
            </button>
          </div>
          <label className="game-plan">
            <span>{g.plan.label}</span>
            <select
              value={planId}
              onChange={(e) => {
                setPlanId(e.target.value)
                startGame(e.target.value)
              }}
            >
              <option value={RANDOM}>{g.plan.random}</option>
              {g.plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="button button-small game-new"
            onClick={() => startGame(planId)}
          >
            {g.actions.new}
          </button>
        </div>

        <div className="game-panel">
          <h2 className="game-panel-title">{g.log.title}</h2>
          <ol className="game-log">
            <li>
              <span className="game-log-coord">{START}</span>
              <Content content={state.cells[START] || []} empty={g.log.empty} />
              <span className="game-log-tag">{g.log.start}</span>
            </li>
            {state.moves.map((m) => {
              const fatal = m.content.includes("K") || m.content.includes("S")
              const kind = fatal ? "fatal" : m.deducible ? "safe" : "open"
              return (
                <li key={m.coord}>
                  <span className="game-log-coord">{m.coord}</span>
                  <Content content={m.content} empty={g.log.empty} />
                  <span className={`game-log-tag is-${kind}`}>
                    {g.log[kind]}
                  </span>
                </li>
              )
            })}
          </ol>
        </div>
      </aside>
    </div>
  )
}

export default TreasureGame
