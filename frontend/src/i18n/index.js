import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

i18n.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  resources: {
    en: {
      translation: {
        onboarding: {
          title: 'What interests you?',
          subtitle:
            'Choose which shortcuts appear first on your home page. You can still explore every topic.',
          cta: 'Continue',
          skip: 'Skip for now',
        },
        sections: {
          incidentMap: 'Incident & weather map',
          viewAll: 'View All',
          news: 'News',
          markets: 'Markets',
          weather: 'Weather',
          festivals: 'Festivals',
        },
        common: {
          alert: 'ALERT',
          warning: 'WARNING',
          safe: 'SAFE',
          alerts: 'alerts',
          warnings: 'warnings',
          loading: 'Loading…',
          error: 'Error',
        },
      },
    },
  },
  interpolation: { escapeValue: false },
})

export default i18n
