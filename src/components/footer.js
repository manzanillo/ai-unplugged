import React from "react"

import { useI18n } from "./i18n"

const Footer = () => {
  const { site } = useI18n()
  const t = site.footer

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <span className="footer-brand">AI Unplugged</span>
          <a href="mailto:hi@aiunplugged.org">{t.contact}</a>
        </div>
        <p>{t.madeBy}</p>
        <p className="footer-small">{t.credits}</p>
        <p className="footer-small">{t.license}</p>
        <img
          src="https://vg08.met.vgwort.de/na/6f46d9aa700441e99585aac5902baee2"
          width="1"
          height="1"
          alt=""
        />
      </div>
    </footer>
  )
}

export default Footer
