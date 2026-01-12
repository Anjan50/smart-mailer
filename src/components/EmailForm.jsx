import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Send, FileText, ArrowDown } from 'lucide-react'
import { generateEmail } from '../services/claudeApi'
import { parseFormData } from '../utils/formParser'
import { saveFormData, loadFormData } from '../utils/storage'

function EmailForm({ apiKey, onEmailGenerated, onError, onLoading }) {
  const [formData, setFormData] = useState({
    jobDescription: '',
    linkedinProfile: '',
    additionalPrompt: '',
    resume: '',
    resumeLink: '',
    receiverEmail: '',
  })

  const [combinedInput, setCombinedInput] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Load saved form data on mount
  useEffect(() => {
    const savedData = loadFormData()
    if (savedData) {
      setFormData(savedData)
      // Reconstruct combined input from saved data
      const combined = [
        savedData.jobDescription,
        savedData.linkedinProfile ? `LinkedIn: ${savedData.linkedinProfile}` : '',
        savedData.receiverEmail ? `Email: ${savedData.receiverEmail}` : '',
        savedData.resume ? `Resume: ${savedData.resume}` : '',
        savedData.additionalPrompt ? `Instructions: ${savedData.additionalPrompt}` : '',
      ].filter(Boolean).join('\n\n')
      setCombinedInput(combined)
    }
  }, [])

  // Save form data whenever it changes
  useEffect(() => {
    if (formData.jobDescription || formData.receiverEmail) {
      saveFormData(formData)
    }
  }, [formData])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleCombinedInputChange = (e) => {
    setCombinedInput(e.target.value)
  }

  const handlePopulate = () => {
    if (!combinedInput.trim()) {
      return
    }
    
    const parsed = parseFormData(combinedInput)
    // Only update fields that have content in the parsed data
    setFormData(prev => ({
      ...prev,
      jobDescription: parsed.jobDescription || prev.jobDescription,
      linkedinProfile: parsed.linkedinProfile || prev.linkedinProfile,
      receiverEmail: parsed.receiverEmail || prev.receiverEmail,
      resume: parsed.resume || prev.resume,
      resumeLink: parsed.resumeLink || prev.resumeLink,
      additionalPrompt: parsed.additionalPrompt || prev.additionalPrompt,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.receiverEmail.trim()) {
      onError('Please provide the receiver\'s email address')
      return
    }

    setIsSubmitting(true)
    onLoading(true)
    onError(null)

    try {
      const email = await generateEmail(apiKey, formData)
      onEmailGenerated(email)
    } catch (error) {
      onError(error.message || 'Failed to generate email. Please check your API key and try again.')
    } finally {
      setIsSubmitting(false)
      onLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-white rounded-xl shadow-lg p-6"
    >
      <h2 className="text-2xl font-bold text-slate-800 mb-6">
        Email Details
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-slate-700">
              <FileText size={16} className="inline mr-1" />
              Paste All Details Here
            </label>
            <motion.button
              type="button"
              onClick={handlePopulate}
              disabled={!combinedInput.trim()}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-4 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <ArrowDown size={16} />
              Populate
            </motion.button>
          </div>
          <textarea
            value={combinedInput}
            onChange={handleCombinedInputChange}
            placeholder="Paste everything in one paragraph: job description, LinkedIn profile, email, resume, and any instructions. Click 'Populate' to format and extract the information into the fields below..."
            rows={6}
            className="w-full px-4 py-3 border-2 border-primary-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none bg-primary-50/50"
          />
          <p className="text-xs text-slate-500 mt-1">
            Click the "Populate" button to extract and format the information into the fields below. You can also edit them individually.
          </p>
        </div>

        <div className="border-t border-slate-200 pt-5">
          <h3 className="text-lg font-semibold text-slate-700 mb-4">Individual Fields</h3>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Job Description
          </label>
          <textarea
            name="jobDescription"
            value={formData.jobDescription}
            onChange={handleChange}
            placeholder="Paste the full job description here (optional)..."
            rows={6}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Hiring Manager's LinkedIn Profile Content
          </label>
          <textarea
            name="linkedinProfile"
            value={formData.linkedinProfile}
            onChange={handleChange}
            placeholder="Copy and paste the raw content from the hiring manager's LinkedIn profile page (their name, title, experience, education, skills, etc.)..."
            rows={5}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
          />
          <p className="text-xs text-slate-500 mt-1">
            Paste the visible content from their LinkedIn profile page to help personalize the email.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Receiver's Email Address *
          </label>
          <input
            type="email"
            name="receiverEmail"
            value={formData.receiverEmail}
            onChange={handleChange}
            placeholder="hiring.manager@company.com"
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Your Resume / Skills
          </label>
          <textarea
            name="resume"
            value={formData.resume}
            onChange={handleChange}
            placeholder="Paste your resume or list your key skills and experiences..."
            rows={5}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Resume Link (Optional)
          </label>
          <input
            type="url"
            name="resumeLink"
            value={formData.resumeLink}
            onChange={handleChange}
            placeholder="https://drive.google.com/... or https://your-resume-link.com"
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          <p className="text-xs text-slate-500 mt-1">
            If you provide a resume link, it will be included in the email for easy access.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Additional Instructions (Optional)
          </label>
          <textarea
            name="additionalPrompt"
            value={formData.additionalPrompt}
            onChange={handleChange}
            placeholder="Any specific tone, points to emphasize, or additional context..."
            rows={3}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
          />
        </div>

        <motion.button
          type="submit"
          disabled={isSubmitting}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-primary-600 text-white py-3 px-6 rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium"
        >
          {isSubmitting ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
              Generating...
            </>
          ) : (
            <>
              <Send size={20} />
              Generate Email
            </>
          )}
        </motion.button>
      </form>
    </motion.div>
  )
}

export default EmailForm

