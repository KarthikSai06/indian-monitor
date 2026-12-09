import { useEffect } from 'react'
import { Wordmark } from '../site/chrome'

export default function Loader({ onComplete }) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 350)
    return () => clearTimeout(timer)
  }, [onComplete])

  return (
    <div className="bm-welcome" role="status" aria-label="Opening Bharat Monitor">
      <div className="flex flex-col items-center gap-3 text-center">
        <Wordmark />
        <p className="font-mono text-caption text-muted-foreground">India, in perspective.</p>
      </div>
    </div>
  )
}
