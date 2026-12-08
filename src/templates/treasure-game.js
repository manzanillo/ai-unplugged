import React from "react"
import { Link } from "gatsby"

import Layout from "../components/layout"
import SEO from "../components/seo"
import Triangles from "../components/triangles"
import TreasureGame from "../components/treasure-game"
import { TreasureLegend, TreasureRules } from "../components/treasure"
import { Inline } from "../components/i18n"

const pad = (n) => String(n).padStart(2, "0")

const TreasureGameTemplate = ({ pageContext }) => {
  const { lang, site, activity, game, rules } = pageContext

  return (
    <Layout lang={lang} site={site} pagePath={`${activity.slug}/spiel/`}>
      <SEO lang={lang} title={game.title} description={game.lead} />
      <div className="chapter game" style={{ "--accent": activity.color }}>
        <section className="chapter-hero game-hero">
          <Triangles
            items={[
              {
                color: activity.color,
                size: 48,
                style: { top: "18%", right: "6%", transform: "rotate(16deg)" },
              },
              {
                color: "#ffffff",
                size: 18,
                style: {
                  bottom: "18%",
                  right: "22%",
                  transform: "rotate(30deg)",
                  opacity: 0.25,
                },
              },
            ]}
          />
          <div className="container">
            <Link to={`/${lang}/${activity.slug}/`} className="back-link">
              ← {game.back}
            </Link>
            <p className="chapter-kicker">
              {site.ui.activity} {pad(activity.number)} · {game.kicker}
            </p>
            <h1 className="chapter-title">{activity.title}</h1>
            <p className="chapter-subtitle game-lead">{game.lead}</p>
          </div>
        </section>

        <div className="container">
          <TreasureGame game={game} />

          <section className="game-rules prose" aria-labelledby="game-rules">
            <div className="game-rules-head">
              <div>
                <h2 id="game-rules" className="section-title">
                  {game.rules.title}
                </h2>
                <p className="section-intro">
                  <Inline text={game.rules.intro} />
                </p>
                <ol className="game-howto">
                  {game.howto.map((step) => (
                    <li key={step}>
                      <Inline text={step} />
                    </li>
                  ))}
                </ol>
              </div>
              <div className="fig-paper tb-paper">
                <TreasureLegend />
              </div>
            </div>
            {rules ? <TreasureRules block={rules} /> : null}
          </section>
        </div>
      </div>
    </Layout>
  )
}

export default TreasureGameTemplate
