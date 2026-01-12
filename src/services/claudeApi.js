import Anthropic from '@anthropic-ai/sdk'

/**
 * Validates API key format
 */
export function validateApiKeyFormat(apiKey) {
  const claudeKeyPattern = /^sk-ant-[a-zA-Z0-9_-]{50,}$/
  
  if (!apiKey || !apiKey.trim()) {
    return { valid: false, message: 'API key cannot be empty' }
  }
  
  if (!claudeKeyPattern.test(apiKey.trim())) {
    return { 
      valid: false, 
      message: 'Claude keys should start with "sk-ant-" followed by 50+ characters' 
    }
  }
  
  return { valid: true, message: 'Format looks correct' }
}

/**
 * Validates an API key by making a test request to Claude API
 */
export async function validateApiKey(apiKey) {
  // First validate format
  const formatCheck = validateApiKeyFormat(apiKey)
  if (!formatCheck.valid) {
    return { valid: false, error: formatCheck.message }
  }

  const testPrompt = "Hello, please respond with just 'API connection successful' to confirm this key works."
  
  try {
    const anthropic = new Anthropic({ 
      apiKey: apiKey.trim(),
      dangerouslyAllowBrowser: true // Required for browser environments
    })
    
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 50,
      messages: [{ role: 'user', content: testPrompt }]
    })
    
    const response = message.content[0].text
    
    // Check if response contains success indicator
    if (response && response.toLowerCase().includes('successful')) {
      return { valid: true, message: 'API key is valid and working!' }
    } else {
      return { valid: true, message: 'API key is valid (response received)' }
    }
  } catch (error) {
    console.error('API test error:', error)
    
    // Provide specific error messages based on common issues
    if (error.status === 401 || error.message?.includes('unauthorized')) {
      return { valid: false, error: 'Invalid API key. Please check your key and try again.' }
    } else if (error.status === 429 || error.message?.includes('quota')) {
      return { valid: false, error: 'API quota exceeded. Please check your account credits.' }
    } else if (error.status === 403 || error.message?.includes('forbidden')) {
      return { valid: false, error: 'API access forbidden. Please check your account permissions.' }
    } else if (error.status === 402) {
      return { valid: false, error: 'Insufficient credits. Please check your account balance.' }
    } else if (error.message?.includes('network') || error.message?.includes('fetch')) {
      return { valid: false, error: 'Network error. Please check your internet connection.' }
    } else if (error.message?.includes('model access')) {
      return { valid: false, error: 'Model access denied or unavailable. Check your API key permissions or regional restrictions.' }
    } else {
      return { valid: false, error: `API test failed: ${error.message || 'Unknown error'}` }
    }
  }
}

/**
 * Calls Claude API to generate email content
 */
export async function callClaude(apiKey, prompt) {
  try {
    const anthropic = new Anthropic({ 
      apiKey: apiKey.trim(),
      dangerouslyAllowBrowser: true // Required for browser environments
    })
    
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }]
    })
    
    return message.content[0].text
  } catch (error) {
    console.error('Claude API error:', error)
    if (error.status === 401) {
      throw new Error('Invalid API key')
    } else if (error.status === 429) {
      throw new Error('Rate limit exceeded')
    } else if (error.status === 402) {
      throw new Error('Insufficient credits')
    } else if (error.message?.includes('model access')) {
      throw new Error('Model access denied or unavailable. Check your API key permissions or regional restrictions.')
    } else {
      throw new Error(error.message || 'Claude API request failed')
    }
  }
}

export async function generateEmail(apiKey, formData) {
  const prompt = constructPrompt(formData)

  try {
    const generatedText = await callClaude(apiKey, prompt)
    
    // Parse the response to extract subject and body
    const parsedEmail = parseEmailResponse(generatedText, formData.receiverEmail)
    
    return parsedEmail
  } catch (error) {
    // Re-throw with user-friendly messages
    if (error.message.includes('Invalid API key')) {
      throw new Error('Invalid API key. Please check your API key and try again.')
    } else if (error.message.includes('Rate limit')) {
      throw new Error('Rate limit exceeded. Please try again later.')
    } else if (error.message.includes('Insufficient credits')) {
      throw new Error('Insufficient credits. Please check your account balance.')
    } else {
      throw new Error(error.message || 'Failed to generate email.')
    }
  }
}

function constructPrompt(formData) {
  let prompt = `You are an expert at crafting personalized, professional job application emails that don't sound AI-generated. 

Create a professional email for a job application with the following details:

JOB DESCRIPTION:
${formData.jobDescription}

${formData.linkedinProfile ? `HIRING MANAGER'S LINKEDIN PROFILE CONTENT:
${formData.linkedinProfile}
(Extract relevant information from this LinkedIn profile content - their name, current role, past experience, education, skills, interests, or achievements. Use this information to personalize the email naturally. Mention specific details that show you've researched them, such as shared experiences, similar career paths, or mutual interests. However, don't force connections if they don't exist naturally.)` : ''}

${formData.resume ? `APPLICANT'S RESUME/SKILLS:
${formData.resume}
(Highlight relevant skills and experiences that match the job description. Use smart software engineering terminology where relevant - e.g., references to algorithms, scalable systems, tech stacks, etc.)` : ''}

${formData.resumeLink ? `RESUME LINK:
${formData.resumeLink}
(Include this resume link in the email so the hiring manager can easily access the resume.)` : ''}

${formData.additionalPrompt ? `ADDITIONAL INSTRUCTIONS:
${formData.additionalPrompt}` : ''}

REQUIREMENTS:
1. Write a subject line that is professional and attention-grabbing
2. Write a personalized greeting (use the hiring manager's name if available from LinkedIn, otherwise use a professional greeting)
3. Write a body that:
   - Is concise but warm and professional
   - References specific points from the job description (if provided)
   - Highlights relevant skills/experiences from the resume
   - Mentions something from the LinkedIn profile if relevant (naturally, not forced)
   - Uses appropriate software engineering terminology where relevant
   - Doesn't sound AI-generated - be conversational but professional
   - Includes a polite closing
   - Uses professional emojis sparingly and tastefully (e.g., ✨ for achievements, 🚀 for growth, 💼 for professional context, 📧 for communication, but keep it minimal - maximum 2-3 emojis total)
   - Emphasizes important points like key skills, achievements, or call-to-action phrases using ALL CAPS for emphasis (e.g., "I have extensive experience in DISTRIBUTED SYSTEMS" or "My resume is available at: [link]")
   - If a resume link is provided, include it in a clear, professional way (e.g., "You can view my resume here: [link]" or "My resume is available at: [link]")
4. Keep the email length appropriate (not too long, not too short)

FORMAT YOUR RESPONSE AS FOLLOWS (this is critical):
SUBJECT: [subject line here]

BODY:
[email body here with ALL CAPS for emphasis on important points and minimal professional emojis]

IMPORTANT FORMATTING NOTES:
- Use ALL CAPS (capital letters) for emphasis on important points like key skills, achievements, technologies, or the resume link
- DO NOT use markdown formatting like **bold** or *italic* as these don't work in plain text emails
- Use emojis sparingly (2-3 maximum, only where they add value)
- Make sure important points like key skills, achievements, or the resume link are emphasized with ALL CAPS
- Keep the email professional and polished
- The email will be sent as plain text, so formatting must work in plain text format

Make sure the email is well-mannered, professional, and ready to send. The tone should be confident but not arrogant, and it should demonstrate genuine interest in the role.`

  return prompt
}

function parseEmailResponse(responseText, receiverEmail) {
  // Try to extract subject and body from the response
  const subjectMatch = responseText.match(/SUBJECT:\s*(.+?)(?:\n|$)/i)
  const bodyMatch = responseText.match(/BODY:\s*([\s\S]+?)(?:\n\nSUBJECT:|$)/i) || 
                    responseText.match(/BODY:\s*([\s\S]+)/i)

  let subject = subjectMatch ? subjectMatch[1].trim() : 'Job Application Inquiry'
  let body = bodyMatch ? bodyMatch[1].trim() : responseText.trim()

  // If no clear separation, try to find subject in the first line
  if (!subjectMatch && responseText.includes('Subject:')) {
    const altSubjectMatch = responseText.match(/Subject:\s*(.+?)(?:\n|$)/i)
    if (altSubjectMatch) {
      subject = altSubjectMatch[1].trim()
      body = responseText.replace(/Subject:\s*.+?\n/i, '').trim()
    }
  }

  // Clean up the body - remove any remaining markers
  body = body.replace(/^(SUBJECT:|BODY:)\s*/gmi, '').trim()

  return {
    to: receiverEmail,
    subject: subject,
    body: body,
  }
}
