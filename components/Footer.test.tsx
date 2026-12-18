import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'

import Footer from '@/components/Footer'
import { interpolate } from '@/lib/i18n/interpolate'
import { messages } from '@/lib/i18n/messages'
import { I18nContext } from '@/lib/i18n/useI18n'

const noop = () => {}

function render(locale: 'vi' | 'en', showDisclaimer = false) {
  const dict = messages[locale]
  return renderToStaticMarkup(
    <I18nContext.Provider
      value={{
        locale,
        messages: dict,
        setLocale: noop,
        t: (key, values) => interpolate(dict[key], values)
      }}>
      <Footer showDisclaimer={showDisclaimer} />
    </I18nContext.Provider>
  )
}

describe('Footer', () => {
  test('links directly to the public privacy notice in both languages', () => {
    for (const locale of ['vi', 'en'] as const) {
      expect(render(locale)).toContain('href="/about#privacy"')
      expect(render(locale)).toContain(messages[locale].privacyTitle)
    }
  })

  test('keeps the family disclaimer and only links to the privacy notice', () => {
    for (const locale of ['vi', 'en'] as const) {
      const html = render(locale, true)
      expect(html).toContain(messages[locale].footerDisclaimer)
      expect(html.match(/href="[^"]+"/g)).toEqual(['href="/about#privacy"'])
      expect(html).not.toMatch(/homielab/i)
    }
  })
})
