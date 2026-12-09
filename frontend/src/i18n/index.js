import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

i18n.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  resources: {
    en: {
      translation: {
        onboarding: {
          title: 'Customize your intelligence feed.',
          subtitle:
            'Choose the desks and regional signals you want highlighted across your workspace.',
          cta: 'Enter Bharat Monitor',
          skip: 'Skip for now',
        },
        sections: {
          incidentMap: 'India Telemetry Map',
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
