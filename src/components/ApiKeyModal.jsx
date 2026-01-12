import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Loader2 } from 'lucide-react'
import { validateApiKey, validateApiKeyFormat } from '../services/claudeApi'

function ApiKeyModal({ onSubmit, onClose }) {
  const [apiKey, setApiKey] = useState('')
  const [error, setError] = useState('')
  const [formatHint, setFormatHint] = useState('')
  const [isValidating, setIsValidating] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!apiKey.trim()) {
      setError('Please enter your API key')
      return
    }

    setIsValidating(true)
    setError('')

    try {
      const validation = await validateApiKey(apiKey.trim())
      if (validation.valid) {
        onSubmit(apiKey.trim())
      } else {
        setError(validation.error || 'Invalid API key')
      }
    } catch (err) {
      setError('Failed to validate API key. Please try again.')
    } finally {
      setIsValidating(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6"
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-slate-800">
            Enter Claude API Key
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <p className="text-slate-600 text-sm mb-4">
          Your API key is stored locally in your browser and never sent to our servers.
          You can get your API key from{' '}
          <a
            href="https://console.anthropic.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-600 hover:text-primary-700 underline"
          >
            Anthropic Console
          </a>
          .
        </p>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <input
              type="password"
              value={apiKey}
              onChange={(e) => {
                const value = e.target.value
                setApiKey(value)
                setError('')
                
                // Check format as user types
                if (value.trim()) {
                  const formatCheck = validateApiKeyFormat(value)
                  if (!formatCheck.valid) {
                    setFormatHint(formatCheck.message)
                  } else {
                    setFormatHint('')
                  }
                } else {
                  setFormatHint('')
                }
              }}
              placeholder="sk-ant-..."
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              autoFocus
            />
            {formatHint && (
              <p className="text-amber-600 text-xs mt-1">{formatHint}</p>
            )}
            {error && (
              <p className="text-red-600 text-sm mt-1">{error}</p>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isValidating}
              className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isValidating ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Validating...
                </>
              ) : (
                'Continue'
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

export default ApiKeyModal

