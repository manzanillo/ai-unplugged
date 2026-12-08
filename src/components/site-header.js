import React from "react"
import { Link, withPrefix } from "gatsby"

import languages from "../data/languages.json"
import { useI18n } from "./i18n"

const LanguageSwitcher = ({ pagePath }) => {
  const { lang, site } = useI18n()

  return (
    <nav className="lang-switch" aria-label={site.ui.languageLabel}>
      <ul>
        {languages.map((l) => {
          const flag = (
            <img
              src={withPrefix(`/flags/${l.flag}.svg`)}
              alt=""
              width="28"
              height="21"
            />
          )
          if (l.site) {
            return (
              <li key={l.code}>
                <Link
                  to={`/${l.code}/${pagePath}`}
                  className={`lang-flag${l.code === lang ? " is-active" : ""}`}
                  aria-current={l.code === lang ? "true" : undefined}
                  hrefLang={l.code}
                  title={l.label}
                >
                  {flag}
                  <span className="sr-only" lang={l.code}>
                    {l.label}
                  </span>
                </Link>
              </li>
            )
          }
          return (
            <li key={l.code}>
              <a
                href={withPrefix(`/${l.brochure}`)}
                className="lang-flag is-pdf"
                hrefLang={l.code}
                target="_blank"
                rel="noopener noreferrer"
                title={`${l.label} – ${site.ui.languagePdfOnly}`}
              >
                {flag}
                <span className="sr-only">
                  <span lang={l.code}>{l.label}</span>:{" "}
                  {site.ui.languagePdfOnly}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

const SiteHeader = ({ pagePath = "" }) => {
  const { lang } = useI18n()
  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <Link to={`/${lang}/`} className="site-logo">
          AI Unplugged
        </Link>
        <LanguageSwitcher pagePath={pagePath} />
      </div>
    </header>
  )
}

export default SiteHeader
