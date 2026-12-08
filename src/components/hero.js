import React from "react"
import { withPrefix } from "gatsby"

import Triangles from "./triangles"
import languages from "../data/languages.json"
import { useI18n } from "./i18n"

const Hero = () => {
  const { lang, site } = useI18n()
  const t = site.home
  const brochure = languages.find((l) => l.code === lang).brochure

  return (
    <section className="hero">
      <Triangles />
      <div className="container">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1 className="brand">AI Unplugged</h1>
        <p className="tagline">{t.tagline}</p>
        <p className="lead">{t.lead}</p>
        <div className="hero-actions">
          <a className="button" href="#aktivitaeten">
            {t.ctaActivities}
          </a>
          <a
            className="button button-ghost"
            href={withPrefix(`/${brochure}`)}
            download
          >
            {t.ctaBrochure}
          </a>
        </div>
      </div>
    </section>
  )
}

export default Hero
