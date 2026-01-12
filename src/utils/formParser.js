/**
 * Parses a single paragraph of text into structured form data
 * Attempts to extract: job description, LinkedIn URL, email, resume, and additional instructions
 */
export function parseFormData(text) {
  const data = {
    jobDescription: '',
    linkedinProfile: '',
    receiverEmail: '',
    resume: '',
    resumeLink: '',
    additionalPrompt: '',
  }

  if (!text || !text.trim()) {
    return data
  }

  // Extract LinkedIn profile URL or content
  const linkedinRegex = /(https?:\/\/)?(www\.)?linkedin\.com\/in\/[\w-]+/gi
  const linkedinMatch = text.match(linkedinRegex)
  
  // Look for LinkedIn-related content indicators
  const linkedinContentKeywords = ['linkedin', 'hiring manager', 'recruiter', 'head of', 'director', 'manager at']
  const hasLinkedInContent = linkedinContentKeywords.some(keyword => 
    lowerText.includes(keyword) && (lowerText.indexOf(keyword) < text.length * 0.3)
  )
  
  if (linkedinMatch) {
    // If URL found, extract it
    data.linkedinProfile = linkedinMatch[0].startsWith('http') 
      ? linkedinMatch[0] 
      : `https://${linkedinMatch[0]}`
    text = text.replace(linkedinRegex, '').trim()
  } else if (hasLinkedInContent) {
    // If LinkedIn-related content detected near the start, try to extract it
    // This is a heuristic - user can manually adjust if needed
    const linkedinSectionEnd = Math.min(
      text.indexOf('\n\n', text.indexOf(linkedinContentKeywords.find(k => lowerText.includes(k)))),
      text.length
    )
    if (linkedinSectionEnd > 0 && linkedinSectionEnd < text.length * 0.4) {
      const linkedinStart = Math.max(0, lowerText.indexOf(linkedinContentKeywords.find(k => lowerText.includes(k))) - 50)
      data.linkedinProfile = text.substring(linkedinStart, linkedinSectionEnd).trim()
      text = text.substring(linkedinSectionEnd).trim()
    }
  }

  // Extract resume links (Google Drive, Dropbox, personal websites, etc.)
  const resumeLinkRegex = /(https?:\/\/)?(www\.)?(drive\.google\.com|dropbox\.com|docs\.google\.com|onedrive\.live\.com|github\.com|linkedin\.com\/in|[\w-]+\.(com|net|org))\/[\w\/\-?=%.]+/gi
  const resumeLinkMatches = text.match(resumeLinkRegex)
  if (resumeLinkMatches && resumeLinkMatches.length > 0) {
    // Look for resume-related keywords near the link
    const resumeKeywords = ['resume', 'cv', 'portfolio', 'profile']
    let foundResumeLink = false
    for (const link of resumeLinkMatches) {
      const linkIndex = lowerText.indexOf(link.toLowerCase())
      const beforeLink = lowerText.substring(Math.max(0, linkIndex - 50), linkIndex)
      const afterLink = lowerText.substring(linkIndex + link.length, Math.min(text.length, linkIndex + link.length + 50))
      const context = beforeLink + ' ' + afterLink
      if (resumeKeywords.some(keyword => context.includes(keyword))) {
        data.resumeLink = link.startsWith('http') ? link : `https://${link}`
        foundResumeLink = true
        text = text.replace(new RegExp(link.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '').trim()
        break
      }
    }
    // If no resume keyword found but there's a link, use the first one
    if (!foundResumeLink && resumeLinkMatches.length > 0) {
      data.resumeLink = resumeLinkMatches[0].startsWith('http') 
        ? resumeLinkMatches[0] 
        : `https://${resumeLinkMatches[0]}`
      text = text.replace(new RegExp(resumeLinkMatches[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '').trim()
    }
  }

  // Extract email addresses
  const emailRegex = /[\w.-]+@[\w.-]+\.\w+/gi
  const emailMatches = text.match(emailRegex)
  if (emailMatches && emailMatches.length > 0) {
    // Use the first email found as receiver email
    data.receiverEmail = emailMatches[0]
    // Remove all emails from text for further processing
    text = text.replace(emailRegex, '').trim()
  }

  // Try to identify sections by common keywords
  const lowerText = text.toLowerCase()
  
  // Look for job description indicators
  const jobDescKeywords = ['job description', 'position', 'role', 'opening', 'opportunity', 'looking for', 'seeking']
  const jobDescIndex = jobDescKeywords.reduce((minIndex, keyword) => {
    const index = lowerText.indexOf(keyword)
    return index !== -1 && (minIndex === -1 || index < minIndex) ? index : minIndex
  }, -1)

  // Look for resume/skills indicators
  const resumeKeywords = ['resume', 'cv', 'skills', 'experience', 'background', 'qualifications', 'expertise']
  const resumeIndex = resumeKeywords.reduce((minIndex, keyword) => {
    const index = lowerText.indexOf(keyword)
    return index !== -1 && (minIndex === -1 || index < minIndex) ? index : minIndex
  }, -1)

  // Look for instructions indicators
  const instructionKeywords = ['instructions', 'note', 'please', 'tone', 'emphasize', 'additional']
  const instructionIndex = instructionKeywords.reduce((minIndex, keyword) => {
    const index = lowerText.indexOf(keyword)
    return index !== -1 && (minIndex === -1 || index < minIndex) ? index : minIndex
  }, -1)

  // Split text into sentences for better parsing
  const sentences = text.split(/[.!?]\s+/).filter(s => s.trim().length > 0)

  // If we found clear section markers, use them
  if (jobDescIndex !== -1 || resumeIndex !== -1 || instructionIndex !== -1) {
    const indices = [jobDescIndex, resumeIndex, instructionIndex].filter(i => i !== -1).sort((a, b) => a - b)
    
    if (indices.length > 0) {
      // Extract job description (usually first)
      if (jobDescIndex !== -1) {
        const start = jobDescIndex
        const end = indices.find(i => i > start) || text.length
        data.jobDescription = text.substring(start, end).trim()
      }

      // Extract resume (usually middle)
      if (resumeIndex !== -1) {
        const start = resumeIndex
        const end = indices.find(i => i > start) || text.length
        data.resume = text.substring(start, end).trim()
      }

      // Extract instructions (usually last)
      if (instructionIndex !== -1) {
        const start = instructionIndex
        data.additionalPrompt = text.substring(start).trim()
      }
    }
  } else {
    // No clear markers, use heuristics
    // Assume first 40% is job description, middle 40% is resume, last 20% might be instructions
    const textLength = text.length
    const jobDescEnd = Math.floor(textLength * 0.4)
    const resumeEnd = Math.floor(textLength * 0.8)

    data.jobDescription = text.substring(0, jobDescEnd).trim()
    data.resume = text.substring(jobDescEnd, resumeEnd).trim()
    data.additionalPrompt = text.substring(resumeEnd).trim()
  }

  // Clean up extracted fields
  data.jobDescription = cleanText(data.jobDescription)
  data.resume = cleanText(data.resume)
  data.additionalPrompt = cleanText(data.additionalPrompt)

  // If job description is still empty, use the whole text
  if (!data.jobDescription && text.trim()) {
    data.jobDescription = text.trim()
  }

  return data
}

function cleanText(text) {
  if (!text) return ''
  return text
    .replace(/\s+/g, ' ')
    .replace(/^\s+|\s+$/g, '')
    .trim()
}
