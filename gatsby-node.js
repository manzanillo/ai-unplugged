const path = require("path")
const fs = require("fs")
const sharp = require("sharp")
const languages = require("./src/data/languages.json")
const activities = require("./src/data/activities.json")

sharp.cache(false)
sharp.simd(false)

const readJson = (file) =>
  JSON.parse(fs.readFileSync(path.resolve(__dirname, file), "utf8"))

const mergeChapter = (activity, content) => ({
  ...content,
  number: activity.number,
  slug: activity.slug,
  color: activity.color,
  cover: content.cover || activity.cover,
  materials: activity.materials.map((m) => ({
    ...m,
    ...(content.materials[m.id] || { label: m.id }),
  })),
  links: activity.links.map((l) => ({
    ...l,
    label: content.links[l.id] || l.url,
  })),
})

const toSummary = (c) => ({
  number: c.number,
  slug: c.slug,
  color: c.color,
  cover: c.cover,
  title: c.title,
  subtitle: c.subtitle,
  teaser: c.teaser,
  audience: c.audience,
})

exports.createPages = ({ actions }) => {
  const { createPage } = actions
  const homeTemplate = path.resolve("./src/templates/home.js")
  const activityTemplate = path.resolve("./src/templates/activity.js")
  const gameTemplate = path.resolve("./src/templates/treasure-game.js")

  languages
    .filter((lang) => lang.site)
    .forEach((lang) => {
      const site = readJson(`src/content/${lang.code}/site.json`)
      const chapters = activities.map((activity) =>
        mergeChapter(
          activity,
          readJson(`src/content/${lang.code}/activities/${activity.slug}.json`)
        )
      )
      const summaries = chapters.map(toSummary)

      createPage({
        path: `/${lang.code}/`,
        component: homeTemplate,
        context: { lang: lang.code, site, activities: summaries },
      })

      chapters.forEach((activity, i) => {
        createPage({
          path: `/${lang.code}/${activity.slug}/`,
          component: activityTemplate,
          context: {
            lang: lang.code,
            site,
            activity,
            prev: summaries[i - 1] || null,
            next: summaries[i + 1] || null,
          },
        })

        if (activity.game) {
          const rules = activity.sections
            .flatMap((s) => s.blocks)
            .find((b) => b.type === "treasure-rules")
          createPage({
            path: `/${lang.code}/${activity.slug}/spiel/`,
            component: gameTemplate,
            context: {
              lang: lang.code,
              site,
              activity: toSummary(activity),
              game: activity.game,
              rules: rules || null,
            },
          })
        }
      })
    })
}
