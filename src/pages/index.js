import React, { useEffect } from "react"
import { navigate, withPrefix } from "gatsby"
import Helmet from "react-helmet"

import {
  DEFAULT_LANG,
  detectLanguage,
  siteLanguages,
} from "../components/i18n"
import "../styles/global.css"

// Sends visitors to their browser language (German or English); the list is a no-JS fallback.
const IndexPage = () => {
  useEffect(() => {
    navigate(`/${detectLanguage()}/`, { replace: true })
  }, [])

  return (
    <main className="lang-gate">
      <Helmet title="AI Unplugged" htmlAttributes={{ lang: DEFAULT_LANG }} />
      <h1 className="brand">AI Unplugged</h1>
      <ul>
        {siteLanguages.map((l) => (
          <li key={l.code}>
            <a href={withPrefix(`/${l.code}/`)} hrefLang={l.code}>
              <img src={withPrefix(`/flags/${l.flag}.svg`)} alt="" width="32" />
              <span lang={l.code}>{l.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default IndexPage
