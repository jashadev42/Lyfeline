import { useEffect, useState } from 'react'
import { apiGet, apiPost, apiDelete } from '../lib/api'

export default function Home() {
  const [presets, setPresets]       = useState([])
  const [custom, setCustom]         = useState([])
  const [loading, setLoading]       = useState(true)
  const [selected, setSelected]     = useState(null)
  const [confirming, setConfirming] = useState(false)
  const [sending, setSending]       = useState(false)
  const [result, setResult]         = useState(null)
  const [showAdd, setShowAdd]       = useState(false)
  const [newTitle, setNewTitle]     = useState('')
  const [newMessage, setNewMessage] = useState('')
  const [error, setError]           = useState('')

  useEffect(() => { fetchMessages() }, [])

  async function fetchMessages() {
    try {
      const data = await apiGet('/messages/')
      setPresets(data.presets)
      setCustom(data.custom)
    } catch (e) {
      setError('Failed to load messages.')
    } finally {
      setLoading(false)
    }
  }

  function selectMessage(msg) {
    setSelected(msg)
    setConfirming(true)
    setResult(null)
  }

  async function triggerAlert() {
    setSending(true)
    setError('')

    let latitude  = null
    let longitude = null

    try {
      const pos = await new Promise((res, rej) =>
        navigator.geolocation.getCurrentPosition(res, rej, { timeout: 5000 })
      )
      latitude  = pos.coords.latitude
      longitude = pos.coords.longitude
    } catch {
      // Location unavailable — still send without it
    }

    try {
      const data = await apiPost('/alerts/trigger', {
        message_id: selected.id,
        latitude,
        longitude,
      })
      setResult(data)
      setConfirming(false)
    } catch (e) {
      setError('Failed to send alert. Make sure you have emergency contacts set up.')
      setConfirming(false)
    } finally {
      setSending(false)
    }
  }

  async function addCustomMessage(e) {
    e.preventDefault()
    try {
      await apiPost('/messages/', { title: newTitle, message: newMessage })
      setNewTitle('')
      setNewMessage('')
      setShowAdd(false)
      fetchMessages()
    } catch {
      setError('Failed to add message.')
    }
  }

  async function deleteCustomMessage(id) {
    try {
      await apiDelete(`/messages/${id}`)
      fetchMessages()
    } catch {
      setError('Failed to delete message.')
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="py-4">

      {/* Result banner */}
      {result && (
        <div className="bg-green-900 border border-green-700 rounded-2xl p-4 mb-6 text-center">
          <p className="text-2xl mb-1">✅</p>
          <p className="text-green-300 font-semibold">Alert sent!</p>
          <p className="text-green-400 text-sm mt-1">
            {result.contacts_notified} contact{result.contacts_notified !== 1 ? 's' : ''} notified.
          </p>
          {result.errors?.length > 0 && (
            <p className="text-yellow-400 text-xs mt-1">{result.errors.length} failed to send.</p>
          )}
        </div>
      )}

      {error && (
        <div className="bg-red-900/50 border border-red-800 rounded-xl p-3 mb-4 text-red-300 text-sm">
          {error}
        </div>
      )}

      {/* Confirm overlay */}
      {confirming && selected && (
        <div className="fixed inset-0 bg-black/80 flex items-end justify-center z-50 px-4 pb-8">
          <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-md border border-gray-700">
            <p className="text-gray-400 text-xs uppercase tracking-widest mb-2">Confirm Emergency</p>
            <h2 className="text-xl font-bold text-white mb-2">{selected.title}</h2>
            <p className="text-gray-400 text-sm mb-6">{selected.message}</p>
            <p className="text-gray-500 text-xs mb-6">
              📍 Your current location will be included if available.
            </p>
            <button
              onClick={triggerAlert}
              disabled={sending}
              className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-4 rounded-2xl text-lg transition mb-3"
            >
              {sending ? 'Sending alerts...' : '🚨 SEND ALERT NOW'}
            </button>
            <button
              onClick={() => setConfirming(false)}
              className="w-full text-gray-500 text-sm hover:text-gray-300 transition py-2"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Preset messages */}
      <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
        Emergency Types
      </h2>
      <div className="grid grid-cols-2 gap-3 mb-8">
        {presets.map(msg => (
          <button
            key={msg.id}
            onClick={() => selectMessage(msg)}
            className="bg-gray-900 border border-gray-800 hover:border-red-600 rounded-2xl p-4 text-left transition active:scale-95"
          >
            <p className="text-2xl mb-2">
              {msg.title === 'Choking'           && '😮'}
              {msg.title === 'Medical Emergency' && '🏥'}
              {msg.title === 'Car Accident'      && '🚗'}
              {msg.title === 'Unsafe Situation'  && '⚠️'}
              {msg.title === 'Fire'              && '🔥'}
              {msg.title === 'Fall / Injury'     && '🤕'}
            </p>
            <p className="text-white text-sm font-semibold">{msg.title}</p>
          </button>
        ))}
      </div>

      {/* Custom messages */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
          Custom Alerts
        </h2>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="text-red-500 text-sm font-semibold hover:text-red-400 transition"
        >
          {showAdd ? 'Cancel' : '+ Add'}
        </button>
      </div>

      {/* Add custom form */}
      {showAdd && (
        <form onSubmit={addCustomMessage} className="bg-gray-900 border border-gray-800 rounded-2xl p-4 mb-4">
          <input
            type="text"
            placeholder="Alert title (e.g. Allergic Reaction)"
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
            required
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-red-500 mb-3"
          />
          <textarea
            placeholder="Message that will be sent to your contacts..."
            value={newMessage}
            onChange={e => setNewMessage(e.target.value)}
            required
            rows={3}
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-red-500 mb-3 resize-none"
          />
          <button
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-xl text-sm transition"
          >
            Save Alert
          </button>
        </form>
      )}

      {custom.length > 0 ? (
        <div className="space-y-3">
          {custom.map(msg => (
            <div
              key={msg.id}
              className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex items-center justify-between gap-3"
            >
              <button
                onClick={() => selectMessage(msg)}
                className="flex-1 text-left"
              >
                <p className="text-white font-semibold text-sm">{msg.title}</p>
                <p className="text-gray-500 text-xs mt-0.5 line-clamp-1">{msg.message}</p>
              </button>
              <button
                onClick={() => deleteCustomMessage(msg.id)}
                className="text-gray-600 hover:text-red-500 transition text-lg"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      ) : (
        !showAdd && (
          <p className="text-gray-600 text-sm text-center py-4">
            No custom alerts yet. Add one above.
          </p>
        )
      )}
    </div>
  )
}
