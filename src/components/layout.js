import React from "react"
import PropTypes from "prop-types"
import Helmet from "react-helmet"

import SiteHeader from "./site-header"
import Footer from "./footer"
import { I18nProvider } from "./i18n"
import "../styles/global.css"

const Layout = ({ lang, site, pagePath, children }) => (
  <I18nProvider lang={lang} site={site}>
    <Helmet
      link={[
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossOrigin: "anonymous",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Gochi+Hand&family=Inter:wght@400;500;600;700;800&display=swap",
        },
      ]}
    />
    <a className="skip-link" href="#main">
      {site.ui.skipToContent}
    </a>
    <SiteHeader pagePath={pagePath} />
    <main id="main">{children}</main>
    <Footer />
  </I18nProvider>
)

Layout.propTypes = {
  lang: PropTypes.string.isRequired,
  site: PropTypes.object.isRequired,
  pagePath: PropTypes.string,
  children: PropTypes.node.isRequired,
}

export default Layout
