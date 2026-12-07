import React from "react"
import { Link, withPrefix } from "gatsby"

import Layout from "../components/layout"
import SEO from "../components/seo"
import Blocks from "../components/blocks"
import Triangles from "../components/triangles"
import { Inline, useI18n } from "../components/i18n"
import languages from "../data/languages.json"

const pad = (n) => String(n).padStart(2, "0")

const fileHref = (file) =>
  file.startsWith("http") ? file : withPrefix(`/${file}`)

const MaterialFiles = ({ files }) => {
  const { lang, site } = useI18n()

  if (files.neutral) {
    return (
      <a
        className="button button-small"
        href={fileHref(files.neutral)}
        download
      >
        {site.ui.download}
      </a>
    )
  }

  // Current language first, then the brochure order.
  const available = languages
    .filter((l) => files[l.code])
    .sort((a, b) => (b.code === lang) - (a.code === lang))

  return (
    <div className="material-flags">
      {available.map((l) => {
        const href = files[l.code]
        const external = href.startsWith("http")
        return (
          <a
            key={l.code}
            className={`flag-link${l.code === lang ? " is-current" : ""}`}
            href={fileHref(href)}
            hrefLang={l.code}
            title={l.label}
            {...(external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : { download: true })}
          >
            <img src={withPrefix(`/flags/${l.flag}.svg`)} alt={l.label} />
          </a>
        )
      })}
    </div>
  )
}

const ChapterHero = ({ activity }) => {
  const { lang, site } = useI18n()
  const accentTriangles = [
    {
      color: activity.color,
      size: 56,
      style: { top: "14%", right: "6%", transform: "rotate(16deg)" },
    },
    {
      color: activity.color,
      size: 26,
      style: {
        bottom: "16%",
        left: "4%",
        transform: "rotate(-24deg)",
        opacity: 0.6,
      },
    },
    {
      color: "#ffffff",
      size: 18,
      style: {
        top: "30%",
        left: "46%",
        transform: "rotate(30deg)",
        opacity: 0.25,
      },
    },
  ]

  return (
    <section className="chapter-hero">
      <Triangles items={accentTriangles} />
      <div className="container chapter-hero-grid">
        <div>
          <Link to={`/${lang}/`} className="back-link">
            ← {site.ui.allActivities}
          </Link>
          <p className="chapter-kicker">
            {site.ui.activity} {pad(activity.number)}
          </p>
          <h1 className="chapter-title">{activity.title}</h1>
          <p className="chapter-subtitle">{activity.subtitle}</p>
          <div className="chips">
            {activity.audience.map((a) => (
              <span className="chip" key={a}>
                {a}
              </span>
            ))}
          </div>
          {activity.game ? (
            <Link
              to={`/${lang}/${activity.slug}/spiel/`}
              className="button chapter-cta"
            >
              ▶ {activity.game.cta}
            </Link>
          ) : null}
        </div>
        <div className={`chapter-cover fit-${activity.cover.fit}`}>
          <img src={withPrefix(activity.cover.src)} alt="" />
        </div>
      </div>
    </section>
  )
}

const Profile = ({ activity }) => {
  const { site } = useI18n()
  const t = site.profile

  return (
    <section
      className="profile"
      id="steckbrief"
      aria-labelledby="steckbrief-title"
    >
      <h2 id="steckbrief-title" className="profile-title">
        {t.title}
      </h2>
      <dl className="profile-list">
        <div>
          <dt>{t.audience}</dt>
          <dd>{activity.audience.join(", ")}</dd>
        </div>
        <div>
          <dt>{t.about}</dt>
          <dd>{activity.about}</dd>
        </div>
        <div>
          <dt>{t.ideas}</dt>
          <dd>
            <ul className="bullets">
              {activity.ideas.map((idea) => (
                <li key={idea}>{idea}</li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt>{t.needs}</dt>
          <dd>
            <ul className="bullets">
              {activity.needs.map((need) => (
                <li key={need}>{need}</li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt>{t.howto}</dt>
          <dd>{activity.howto}</dd>
        </div>
      </dl>
      {activity.attribution ? (
        <p className="profile-attribution">
          <Inline text={activity.attribution} />
        </p>
      ) : null}
    </section>
  )
}

const Downloads = ({ activity }) => {
  const { lang, site } = useI18n()
  const t = site.downloads

  return (
    <section className="chapter-section" id="material">
      <h2>{t.title}</h2>
      <p className="muted">{t.intro}</p>
      <div className="panel">
        {activity.materials.map((m) => (
          <div className="material-row" key={m.id}>
            <div>
              <p className="material-label">{m.label}</p>
              {m.note ? <p className="muted material-note">{m.note}</p> : null}
            </div>
            <MaterialFiles files={m.files} />
          </div>
        ))}
      </div>
      {activity.links.length > 0 ? (
        <>
          <h3>{t.links}</h3>
          <ul className="link-list">
            {activity.links.map((l) => (
              <li key={l.id}>
                {l.page ? (
                  <Link to={`/${lang}/${activity.slug}/${l.page}`}>
                    {l.label} →
                  </Link>
                ) : (
                  <a href={l.url} target="_blank" rel="noopener noreferrer">
                    {l.label} ↗
                  </a>
                )}
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  )
}

const Pager = ({ prev, next }) => {
  const { lang, site } = useI18n()
  const item = (a, label, dir) =>
    a ? (
      <Link
        to={`/${lang}/${a.slug}/`}
        className={`pager-link pager-${dir}`}
        style={{ "--accent": a.color }}
      >
        <span className="pager-label">
          {dir === "prev" ? "← " : ""}
          {label}
          {dir === "next" ? " →" : ""}
        </span>
        <span className="pager-title">
          {pad(a.number)} · {a.title}
        </span>
      </Link>
    ) : (
      <span />
    )

  return (
    <nav className="pager" aria-label={site.ui.allActivities}>
      {item(prev, site.ui.previous, "prev")}
      {item(next, site.ui.next, "next")}
    </nav>
  )
}

const ActivityTemplate = ({ pageContext }) => {
  const { lang, site, activity, prev, next } = pageContext
  const toc = [
    { id: "steckbrief", title: site.profile.title },
    ...activity.sections.map((s) => ({ id: s.id, title: s.title })),
    { id: "material", title: site.downloads.title },
  ]

  return (
    <Layout lang={lang} site={site} pagePath={`${activity.slug}/`}>
      <SEO lang={lang} title={activity.title} description={activity.teaser} />
      <div className="chapter" style={{ "--accent": activity.color }}>
        <ChapterHero activity={activity} />

        <div className="container chapter-layout">
          <aside className="toc" aria-label={site.ui.onThisPage}>
            <p className="toc-title">{site.ui.onThisPage}</p>
            <ol>
              {toc.map((entry) => (
                <li key={entry.id}>
                  <a href={`#${entry.id}`}>{entry.title}</a>
                </li>
              ))}
            </ol>
          </aside>

          <div className="chapter-content">
            <Profile activity={activity} />

            {activity.sections.map((section) => (
              <section
                className="chapter-section prose"
                id={section.id}
                key={section.id}
              >
                <h2>{section.title}</h2>
                <Blocks blocks={section.blocks} />
              </section>
            ))}

            <Downloads activity={activity} />
            <Pager prev={prev} next={next} />
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default ActivityTemplate
