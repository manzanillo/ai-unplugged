import React, { useEffect, useState } from "react"
import { Link, withPrefix } from "gatsby"

import Layout from "../components/layout"
import SEO from "../components/seo"
import {
  DEFAULT_LANG,
  detectLanguage,
  languageFromPath,
} from "../components/i18n"
import de from "../content/de/site.json"
import en from "../content/en/site.json"

const sites = { de, en }

const NotFoundPage = ({ location }) => {
  const [lang, setLang] = useState(DEFAULT_LANG)

  // Prefer the language from the requested URL, otherwise the browser language.
  useEffect(() => {
    const base = withPrefix("/")
    const path = location.pathname.startsWith(base)
      ? location.pathname.slice(base.length)
      : location.pathname
    setLang(languageFromPath(path) || detectLanguage())
  }, [location.pathname])

  const site = sites[lang]

  return (
    <Layout lang={lang} site={site}>
      <SEO lang={lang} title={site.ui.notFoundTitle} />
      <section className="section">
        <div className="container">
          <h1 className="section-title">{site.ui.notFoundTitle}</h1>
          <p className="section-intro">{site.ui.notFoundText}</p>
          <Link className="button" to={`/${lang}/`}>
            {site.ui.backHome}
          </Link>
        </div>
      </section>
    </Layout>
  )
}

export default NotFoundPage
