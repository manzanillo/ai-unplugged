import React from "react"

import Layout from "../components/layout"
import SEO from "../components/seo"
import Hero from "../components/hero"
import ActivityCard from "../components/activity-card"
import Blocks from "../components/blocks"
import { Inline } from "../components/i18n"

const HomeTemplate = ({ pageContext }) => {
  const { lang, site, activities } = pageContext
  const { home, foreword, further, translators } = site

  return (
    <Layout lang={lang} site={site} pagePath="">
      <SEO
        lang={lang}
        title={site.meta.title}
        description={site.meta.description}
        plainTitle
      />
      <Hero />

      <section className="section" id="aktivitaeten">
        <div className="container">
          <p className="eyebrow">{home.activitiesEyebrow}</p>
          <h2 className="section-title">{home.activitiesTitle}</h2>
          <p className="section-intro">{home.activitiesIntro}</p>
          <div className="tile-grid">
            {activities.map((activity) => (
              <ActivityCard key={activity.slug} activity={activity} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container foreword">
          <div>
            <p className="eyebrow">{foreword.eyebrow}</p>
            <h2 className="section-title">{foreword.title}</h2>
          </div>
          <div className="prose">
            <Blocks blocks={foreword.blocks} />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <p className="eyebrow">{further.eyebrow}</p>
          <h2 className="section-title">{further.title}</h2>
          <div className="further-grid">
            {further.items.map((item) => (
              <article className="further-card" key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                {item.url ? (
                  <a href={item.url} target="_blank" rel="noopener noreferrer">
                    {further.more} ↗
                  </a>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container credits">
          <p className="eyebrow">{translators.eyebrow}</p>
          <h2 className="section-title">{translators.title}</h2>
          {translators.lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <p className="credits-cta">
            <Inline text={translators.cta} />
          </p>
        </div>
      </section>
    </Layout>
  )
}

export default HomeTemplate
