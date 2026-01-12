import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ApiKeyModal from './components/ApiKeyModal'
import EmailForm from './components/EmailForm'
import EmailPreview from './components/EmailPreview'
import { loadApiKey, saveApiKey } from './utils/storage'

function App() {
  const [apiKey, setApiKey] = useState('')
  const [showApiKeyModal, setShowApiKeyModal] = useState(true)

  // Load API key from storage on mount
  useEffect(() => {
    const savedApiKey = loadApiKey()
    if (savedApiKey) {
      setApiKey(savedApiKey)
      setShowApiKeyModal(false)
    }
  }, [])
  const [generatedEmail, setGeneratedEmail] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleApiKeySubmit = (key) => {
    setApiKey(key)
    saveApiKey(key)
    setShowApiKeyModal(false)
  }

  const handleEmailGenerated = (email) => {
    setGeneratedEmail(email)
    setError(null)
  }

  const handleEmailUpdate = (updatedEmail) => {
    setGeneratedEmail(updatedEmail)
  }

  const handleError = (errorMessage) => {
    setError(errorMessage)
    setGeneratedEmail(null)
  }

  const handleLoading = (loading) => {
    setIsLoading(loading)
  }

  return (
    <div className="min-h-screen">
      <AnimatePresence>
        {showApiKeyModal && (
          <ApiKeyModal
            onSubmit={handleApiKeySubmit}
            onClose={() => setShowApiKeyModal(false)}
          />
        )}
      </AnimatePresence>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-2">
            Smart Mailer
          </h1>
          <p className="text-slate-600 text-lg">
            AI-Powered Job Application Email Personalizer
          </p>
        </motion.div>

        {!apiKey && !showApiKeyModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-lg shadow-lg p-6 max-w-md mx-auto"
          >
            <p className="text-slate-600 mb-4">
              Please enter your Claude API key to get started.
            </p>
            <button
              onClick={() => setShowApiKeyModal(true)}
              className="w-full bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition-colors"
            >
              Enter API Key
            </button>
          </motion.div>
        )}

        {apiKey && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <EmailForm
                apiKey={apiKey}
                onEmailGenerated={handleEmailGenerated}
                onError={handleError}
                onLoading={handleLoading}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4 mb-4"
                >
                  <p className="font-semibold">Error</p>
                  <p className="text-sm">{error}</p>
                </motion.div>
              )}

              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white rounded-lg shadow-lg p-8 text-center"
                >
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mb-4"></div>
                  <p className="text-slate-600">Generating your personalized email...</p>
                </motion.div>
              )}

              {generatedEmail && !isLoading && (
                <EmailPreview email={generatedEmail} onEmailUpdate={handleEmailUpdate} />
              )}

              {!generatedEmail && !isLoading && !error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white rounded-lg shadow-lg p-8 text-center border-2 border-dashed border-slate-300"
                >
                  <p className="text-slate-500">
                    Your generated email will appear here
                  </p>
                </motion.div>
              )}
            </motion.div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App

