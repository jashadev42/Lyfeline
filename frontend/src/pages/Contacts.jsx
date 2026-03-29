import { useEffect, useState } from 'react'
import { apiGet, apiPost, apiDelete } from '../lib/api'

export default function Contacts() {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading]   = useState(true)
  const [showAdd, setShowAdd]   = useState(false)
  const [name, setName]         = useState('')
  const [phone, setPhone]       = useState('')
  const [error, setError]       = useState('')

  useEffect(() => { fetchContacts() }, [])

  async function fetchContacts() {
    try {
      const data = await apiGet('/contacts/')
      setContacts(data)
    } catch {
      setError('Failed to load contacts.')
    } finally {
      setLoading(false)
    }
  }

  async function addContact(e) {
    e.preventDefault()
    setError('')
    try {
      await apiPost('/contacts/', { name, phone })
      setName('')
      setPhone('')
      setShowAdd(false)
      fetchContacts()
    } catch {
      setError('Failed to add contact. Make sure the phone number is valid.')
    }
  }

  async function deleteContact(id) {
    try {
      await apiDelete(`/contacts/${id}`)
      fetchContacts()
    } catch {
      setError('Failed to remove contact.')
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="py-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-white">Emergency Contacts</h2>
          <p className="text-gray-500 text-xs mt-0.5">
            These people will be alerted in an emergency.
          </p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="text-red-500 text-sm font-semibold hover:text-red-400 transition"
        >
          {showAdd ? 'Cancel' : '+ Add'}
        </button>
      </div>

      {error && (
        <div className="bg-red-900/50 border border-red-800 rounded-xl p-3 mb-4 text-red-300 text-sm">
          {error}
        </div>
      )}

      {/* Add contact form */}
      {showAdd && (
        <form onSubmit={addContact} className="bg-gray-900 border border-gray-800 rounded-2xl p-4 mb-5">
          <p className="text-white font-semibold text-sm mb-3">New Contact</p>
          <input
            type="text"
            placeholder="Name (e.g. Mom)"
            value={name}
            onChange={e => setName(e.target.value)}
            required
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-red-500 mb-3"
          />
          <input
            type="tel"
            placeholder="+1 (555) 000-0000"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            required
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-red-500 mb-3"
          />
          <button
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-xl text-sm transition"
          >
            Add Contact
          </button>
        </form>
      )}

      {/* Contacts list */}
      {contacts.length > 0 ? (
        <div className="space-y-3">
          {contacts.map(contact => (
            <div
              key={contact.id}
              className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-900 flex items-center justify-center text-red-400 font-bold text-sm">
                  {contact.name[0].toUpperCase()}
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{contact.name}</p>
                  <p className="text-gray-500 text-xs">{contact.phone}</p>
                </div>
              </div>
              <button
                onClick={() => deleteContact(contact.id)}
                className="text-gray-600 hover:text-red-500 transition text-xl leading-none"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      ) : (
        !showAdd && (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">👥</p>
            <p className="text-gray-400 font-medium">No contacts yet.</p>
            <p className="text-gray-600 text-sm mt-1">
              Add people who should be alerted in an emergency.
            </p>
          </div>
        )
      )}

      {/* Warning if no contacts */}
      {contacts.length === 0 && !showAdd && (
        <div className="mt-6 bg-yellow-900/30 border border-yellow-800 rounded-2xl p-4 text-center">
          <p className="text-yellow-400 text-sm font-medium">⚠️ No contacts added</p>
          <p className="text-yellow-600 text-xs mt-1">
            You need at least one contact to send emergency alerts.
          </p>
        </div>
      )}
    </div>
  )
}
