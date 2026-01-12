const STORAGE_KEY = 'smar-mailer-form-data'
const API_KEY_STORAGE_KEY = 'smar-mailer-api-key'

export function saveFormData(formData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(formData))
  } catch (error) {
    console.error('Failed to save form data:', error)
  }
}

export function loadFormData() {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (data) {
      return JSON.parse(data)
    }
  } catch (error) {
    console.error('Failed to load form data:', error)
  }
  return null
}

export function clearFormData() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error('Failed to clear form data:', error)
  }
}

export function saveApiKey(apiKey) {
  try {
    localStorage.setItem(API_KEY_STORAGE_KEY, apiKey)
  } catch (error) {
    console.error('Failed to save API key:', error)
  }
}

export function loadApiKey() {
  try {
    return localStorage.getItem(API_KEY_STORAGE_KEY)
  } catch (error) {
    console.error('Failed to load API key:', error)
  }
  return null
}

export function clearApiKey() {
  try {
    localStorage.removeItem(API_KEY_STORAGE_KEY)
  } catch (error) {
    console.error('Failed to clear API key:', error)
  }
}
