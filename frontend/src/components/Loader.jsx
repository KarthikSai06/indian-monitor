import { useEffect } from 'react'
import { Wordmark } from '../site/chrome'

export default function Loader({ onComplete }) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 420)
    return () => clearTimeout(timer)
  }, [onComplete])

  return (
    <div className="bm-welcome relative overflow-hidden" role="status" aria-label="Opening Bharat Monitor">
      <div className="edition-opening"><Wordmark /></div>
    </div>
  )
}
