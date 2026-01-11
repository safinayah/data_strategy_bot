import { useState, useEffect } from 'react'

const API_BASE_URL = 'http://localhost:8000'

export const useApi = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const createRecommendation = async (organizationalInput) => {
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`${API_BASE_URL}/recommendations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          organizational_input: organizationalInput,
          output_format: 'markdown',
          ai_model: 'huggingface',
          include_enhanced: true
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const getRecommendationStatus = async (sessionId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/recommendations/${sessionId}/status`)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  const getRecommendation = async (sessionId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/recommendations/${sessionId}`)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  const downloadRecommendation = async (sessionId, format = 'markdown') => {
    try {
      const response = await fetch(`${API_BASE_URL}/recommendations/${sessionId}/download?format=${format}`)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.style.display = 'none'
      a.href = url
      a.download = `data-strategy-report-${sessionId}.${format === 'pdf' ? 'pdf' : 'md'}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  const checkHealth = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/health`)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  return {
    isLoading,
    error,
    createRecommendation,
    getRecommendationStatus,
    getRecommendation,
    downloadRecommendation,
    checkHealth
  }
}

