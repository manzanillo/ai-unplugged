import React from "react"
import { Link, withPrefix } from "gatsby"

import { useI18n } from "./i18n"

const pad = (n) => String(n).padStart(2, "0")

const ActivityCard = ({ activity }) => {
  const { lang, site } = useI18n()

  return (
    <Link
      to={`/${lang}/${activity.slug}/`}
      className="activity-card"
      style={{ "--accent": activity.color }}
    >
      <div className={`activity-cover fit-${activity.cover.fit}`}>
        <img src={withPrefix(activity.cover.src)} alt="" loading="lazy" />
        <span className="activity-number">{pad(activity.number)}</span>
      </div>
      <div className="activity-body">
        <h3>{activity.title}</h3>
        <p className="activity-subtitle">{activity.subtitle}</p>
        <p className="activity-teaser">{activity.teaser}</p>
        <div className="chips">
          {activity.audience.map((a) => (
            <span className="chip" key={a}>
              {a}
            </span>
          ))}
        </div>
        <span className="activity-arrow" aria-hidden="true">
          {site.ui.openActivity} →
        </span>
      </div>
    </Link>
  )
}

export default ActivityCard
