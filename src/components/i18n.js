import React, { createContext, useContext } from "react"
import { Link } from "gatsby"

import languages from "../data/languages.json"

export const siteLanguages = languages.filter((l) => l.site)
export const DEFAULT_LANG = "en"

const isSiteLanguage = (code) => siteLanguages.some((l) => l.code === code)

// Uses the browser's primary language; anything without a site falls back to English.
export const detectLanguage = () => {
  if (typeof navigator === "undefined") return DEFAULT_LANG
  const primary =
    (navigator.languages && navigator.languages[0]) || navigator.language || ""
  const code = primary.slice(0, 2).toLowerCase()
  return isSiteLanguage(code) ? code : DEFAULT_LANG
}

export const languageFromPath = (pathname) => {
  const code = (pathname || "").split("/").filter(Boolean)[0]
  return isSiteLanguage(code) ? code : null
}

const I18nContext = createContext({ lang: "de", site: { ui: {} } })

export const I18nProvider = ({ lang, site, children }) => (
  <I18nContext.Provider value={{ lang, site }}>{children}</I18nContext.Provider>
)

export const useI18n = () => useContext(I18nContext)

const renderLink = (label, href, lang, key) => {
  if (href.startsWith("activity:")) {
    return (
      <Link key={key} to={`/${lang}/${href.slice("activity:".length)}/`}>
        {label}
      </Link>
    )
  }
  if (href.startsWith("http")) {
    return (
      <a key={key} href={href} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    )
  }
  return (
    <a key={key} href={href}>
      {label}
    </a>
  )
}

// Supports [label](href), **bold** and *italic*; href may be "activity:<slug>".
export const Inline = ({ text }) => {
  const { lang } = useI18n()
  const pattern = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g
  const parts = []
  let last = 0
  let match
  while ((match = pattern.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index))
    const key = parts.length
    if (match[1]) parts.push(renderLink(match[1], match[2], lang, key))
    else if (match[3]) parts.push(<strong key={key}>{match[3]}</strong>)
    else parts.push(<em key={key}>{match[4]}</em>)
    last = pattern.lastIndex
  }
  if (last < text.length) parts.push(text.slice(last))
  return <>{parts}</>
}
