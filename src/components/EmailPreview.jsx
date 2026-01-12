import { motion } from 'framer-motion'
import { Mail, Copy, Check, ExternalLink, Edit2, Save } from 'lucide-react'
import { useState, useEffect } from 'react'

function EmailPreview({ email: initialEmail, onEmailUpdate }) {
  const [email, setEmail] = useState(initialEmail)
  const [copied, setCopied] = useState(false)
  const [mailtoCopied, setMailtoCopied] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  // Update local state when prop changes
  useEffect(() => {
    setEmail(initialEmail)
  }, [initialEmail])

  const handleEmailChange = (field, value) => {
    const updatedEmail = { ...email, [field]: value }
    setEmail(updatedEmail)
    if (onEmailUpdate) {
      onEmailUpdate(updatedEmail)
    }
  }

  // Strip markdown formatting for plain text email (mailto only supports plain text)
  const stripMarkdownForEmail = (text) => {
    if (!text) return ''
    // Remove **bold** markers
    return text.replace(/\*\*(.+?)\*\*/g, '$1')
  }

  const handleSendViaGmail = (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!email || !email.to) {
      console.error('Email data is missing:', email)
      alert('Email data is missing. Please generate the email again.')
      return
    }

    const subject = encodeURIComponent(stripMarkdownForEmail(email.subject || ''))
    const body = encodeURIComponent(stripMarkdownForEmail(email.body || ''))
    const to = encodeURIComponent(email.to || '')
    
    const mailtoLink = `mailto:${to}?subject=${subject}&body=${body}`
    
    console.log('Attempting to open mailto link:', mailtoLink.substring(0, 100) + '...')
    
    // Open in new tab/window
    try {
      const newWindow = window.open(mailtoLink, '_blank')
      if (!newWindow) {
        // Fallback if popup blocked
        const link = document.createElement('a')
        link.href = mailtoLink
        link.target = '_blank'
        link.style.display = 'none'
        document.body.appendChild(link)
        link.click()
        setTimeout(() => {
          if (document.body.contains(link)) {
            document.body.removeChild(link)
          }
        }, 100)
      }
    } catch (error) {
      console.error('Failed to open mailto:', error)
      // Last resort - direct location
      window.location.href = mailtoLink
    }
  }

  const handleCopyMailto = () => {
    const subject = encodeURIComponent(stripMarkdownForEmail(email.subject || ''))
    const body = encodeURIComponent(stripMarkdownForEmail(email.body || ''))
    const to = encodeURIComponent(email.to || '')
    const mailtoLink = `mailto:${to}?subject=${subject}&body=${body}`
    
    navigator.clipboard.writeText(mailtoLink).then(() => {
      setMailtoCopied(true)
      setTimeout(() => setMailtoCopied(false), 2000)
    })
  }

  const handleCopy = () => {
    const emailText = `Subject: ${email.subject}\n\nTo: ${email.to}\n\n${email.body}`
    navigator.clipboard.writeText(emailText).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  // Convert formatting for display (handle both markdown and ALL CAPS emphasis)
  const formatBody = (text) => {
    if (!text) return ''
    let formatted = text
    // Convert **text** to <strong>text</strong> (if markdown is still present)
    formatted = formatted.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Convert ALL CAPS words/phrases (3+ consecutive capital letters) to bold for display
    // This handles emphasis that was created with ALL CAPS
    formatted = formatted.replace(/\b([A-Z]{3,}(?:\s+[A-Z]{3,})*)\b/g, '<strong>$1</strong>')
    return formatted
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-lg p-6"
    >
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-slate-800">
          Generated Email
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="p-2 text-slate-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
            title={isEditing ? "Done editing" : "Edit email"}
          >
            {isEditing ? (
              <Save size={20} />
            ) : (
              <Edit2 size={20} />
            )}
          </button>
          <button
            onClick={handleCopy}
            className="p-2 text-slate-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
            title="Copy email"
          >
            {copied ? (
              <Check size={20} className="text-green-600" />
            ) : (
              <Copy size={20} />
            )}
          </button>
        </div>
      </div>

      <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 mb-4">
        <div className="mb-3">
          <span className="text-sm font-semibold text-slate-600">To:</span>
          {isEditing ? (
            <input
              type="email"
              value={email.to}
              onChange={(e) => handleEmailChange('to', e.target.value)}
              className="ml-2 px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-500 flex-1"
            />
          ) : (
            <span className="ml-2 text-slate-800">{email.to}</span>
          )}
        </div>
        <div className="mb-3">
          <span className="text-sm font-semibold text-slate-600">Subject:</span>
          {isEditing ? (
            <input
              type="text"
              value={email.subject}
              onChange={(e) => handleEmailChange('subject', e.target.value)}
              className="ml-2 px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-500 flex-1"
            />
          ) : (
            <span className="ml-2 text-slate-800">{email.subject}</span>
          )}
        </div>
      </div>

      <div className="border border-slate-200 rounded-lg p-4 mb-4">
        {isEditing ? (
          <textarea
            value={email.body}
            onChange={(e) => handleEmailChange('body', e.target.value)}
            rows={12}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none font-sans text-sm"
            placeholder="Email body..."
          />
        ) : (
          <div className="prose prose-sm max-w-none">
            <div 
              className="whitespace-pre-wrap font-sans text-slate-800 text-sm leading-relaxed"
              dangerouslySetInnerHTML={{ __html: formatBody(email.body) }}
            />
          </div>
        )}
      </div>

      <div className="space-y-2">
        <motion.button
          type="button"
          onClick={handleSendViaGmail}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-primary-600 text-white py-3 px-6 rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center gap-2 font-medium"
        >
          <Mail size={20} />
          Send via Gmail
        </motion.button>
        
        <button
          type="button"
          onClick={handleCopyMailto}
          className="w-full text-sm text-slate-600 hover:text-primary-600 py-2 px-4 rounded-lg hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
        >
          {mailtoCopied ? (
            <>
              <Check size={16} className="text-green-600" />
              Mailto link copied!
            </>
          ) : (
            <>
              <ExternalLink size={16} />
              Copy mailto link (if button doesn't work)
            </>
          )}
        </button>
      </div>
    </motion.div>
  )
}

export default EmailPreview
