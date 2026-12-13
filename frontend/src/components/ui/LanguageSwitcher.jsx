import { useEffect } from 'react'
import { GlassSelect } from '../liquid-glass/glass-select'
import useStore from '../../store/useStore'

const LANGUAGES = [
  { code: 'en', gtCode: 'en', name: 'English', native: 'English' },
  { code: 'hi', gtCode: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'ta', gtCode: 'ta', name: 'Tamil', native: 'தமிழ்' },
  { code: 'te', gtCode: 'te', name: 'Telugu', native: 'తెలుగు' },
  { code: 'kn', gtCode: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'bn', gtCode: 'bn', name: 'Bengali', native: 'বাংলা' },
  { code: 'gu', gtCode: 'gu', name: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'mr', gtCode: 'mr', name: 'Marathi', native: 'मराठी' },
  { code: 'ml', gtCode: 'ml', name: 'Malayalam', native: 'മലയാളം' },
  { code: 'pa', gtCode: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { code: 'or', gtCode: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ' },
  { code: 'as', gtCode: 'as', name: 'Assamese', native: 'অসমীয়া' },
  { code: 'ur', gtCode: 'ur', name: 'Urdu', native: 'اردو' },
  { code: 'sa', gtCode: 'sa', name: 'Sanskrit', native: 'संस्कृत' },
  { code: 'ne', gtCode: 'ne', name: 'Nepali', native: 'नेपाली' },
  { code: 'mai', gtCode: 'mai', name: 'Maithili', native: 'मैथिली' },
]

function setGoogleTranslateCookie(langCode) {
  const value = langCode === 'en' ? '/en/en' : `/en/${langCode}`
  document.cookie = `googtrans=${value}; path=/`
  document.cookie = `googtrans=${value}; path=/; domain=${window.location.hostname}`
}

export default function LanguageSwitcher({ className = '!w-28', triggerClassName = '!h-9 !pl-3.5 !pr-2.5 !text-[13px] !leading-none' }) {
  const { language, setLanguage } = useStore()
  const current = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0]

  useEffect(() => {
    if (!language || language === 'en') return
    if (typeof window.__loadGoogleTranslate === 'function') {
      window.__loadGoogleTranslate()
    }
    let tries = 0
    const iv = setInterval(() => {
      const combo = document.querySelector('.goog-te-combo')
      if (combo) {
        combo.value = language
        combo.dispatchEvent(new Event('change', { bubbles: true }))
        clearInterval(iv)
      } else if (++tries >= 100) {
        clearInterval(iv)
      }
    }, 100)
    return () => clearInterval(iv)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const select = (lang) => {
    setLanguage(lang.code)
    if (lang.code === 'en') {
      document.cookie = 'googtrans=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
      document.cookie = `googtrans=; path=/; domain=${window.location.hostname}; expires=Thu, 01 Jan 1970 00:00:00 GMT`
    } else {
      setGoogleTranslateCookie(lang.gtCode)
    }
    window.location.reload()
  }

  return (
    <div className="bm-language flex items-center">
      <GlassSelect
        tempo="quick"
        hideLabel
        ariaLabel="Select language"
        label={null}
        className={className}
        triggerClassName={triggerClassName}
        value={current.code}
        options={LANGUAGES.map((lang) => ({ value: lang.code, label: lang.native }))}
        onValueChange={(value) => {
          const lang = LANGUAGES.find((item) => item.code === value)
          if (lang) select(lang)
        }}
      />
    </div>
  )
}
