import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import css from '../styles.css?url'

const title = 'How to Hunt | A co-op safari for 1–8 players'
const description = 'Hunt, tame wild companions and take on the guardians of ten oases. Download the free Windows playtest for solo or LAN co-op.'
const home = 'https://howtohunt.cadenscharpf.com/'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title },
      { name: 'description', content: description },
      { name: 'theme-color', content: '#122e28' },
      { property: 'og:title', content: title },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: home },
      { property: 'og:description', content: description },
      { property: 'og:image', content: home + 'safari.png' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [
      { rel: 'stylesheet', href: css },
      { rel: 'icon', type: 'image/svg+xml', href: '/paw.svg' },
      { rel: 'preload', href: '/fonts/LilitaOne-Regular.ttf', as: 'font', type: 'font/ttf', crossOrigin: 'anonymous' },
    ],
  }),
  shellComponent: Shell,
  component: Outlet,
  notFoundComponent: () => <main className="lost"><h1>Off the trail</h1><a href="/">Return to camp</a></main>,
})

function Shell({ children }: { children: React.ReactNode }) {
  return <html lang="en"><head><HeadContent/></head><body>
    <a className="skip" href="#content">Skip to game</a>
    {children}
    <Scripts/>
  </body></html>
}
