import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { vi } from './locales/vi'
import { en } from './locales/en'
import { readPreference, writePreference } from '../lib/preferences'
function updateMetadata(language: string) {
  const locale = language === 'en' ? en : vi
  document.documentElement.lang = language
  document.title = locale.title
  document.querySelector('meta[name="description"]')?.setAttribute('content', locale.description)
}
void i18n.use(initReactI18next).init({
  resources: { vi: { translation: vi }, en: { translation: en } },
  lng: readPreference('hamos-language') === 'en' ? 'en' : 'vi',
  fallbackLng: 'vi',
  interpolation: { escapeValue: false },
})
updateMetadata(i18n.language)
i18n.on('languageChanged', (language) => {
  writePreference('hamos-language', language)
  updateMetadata(language)
})
export default i18n
