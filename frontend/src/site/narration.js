import { useEffect, useRef, useState } from 'react'

export function useNarration() {
  const current = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState('')
  const available = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
  useEffect(() => () => {
    if (current.current) {
      current.current = null
      window.speechSynthesis.cancel()
    }
  }, [])

  function play(text, lang = 'en-IN') {
    if (!available || !text) return
    window.speechSynthesis.cancel()
    setError('')
    if (playing) {
      current.current = null
      setPlaying(false)
      return
    }
    const speech = new SpeechSynthesisUtterance(text)
    current.current = speech
    speech.lang = lang
    speech.rate = 1
    speech.onend = speech.onerror = event => {
      if (current.current !== speech) return
      current.current = null
      setPlaying(false)
      if (event.error && !['canceled','interrupted'].includes(event.error)) setError('Audio unavailable. You can read the text here.')
    }
    setPlaying(true)
    window.speechSynthesis.speak(speech)
  }
  return { available, playing, error, play }
}
