import { useState } from 'react'

export default function ShareButton() {
  const [message, setMessage] = useState('')
  const url = window.location.origin + import.meta.env.BASE_URL

  async function handleShare() {
    setMessage('')
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Taboo Game',
          text: 'Play this Taboo word guessing game with your family!',
          url,
        })
        return
      } catch (err) {
        if (err.name === 'AbortError') return // closed the share menu
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setMessage('Link copied! Paste it in a message to share.')
    } catch {
      setMessage(`Share this link: ${url}`)
    }
  }

  return (
    <div>
      <button className="share-btn" onClick={handleShare}>
        📤 Share this game
      </button>
      <p className="share-msg" role="status">{message}</p>
    </div>
  )
}
