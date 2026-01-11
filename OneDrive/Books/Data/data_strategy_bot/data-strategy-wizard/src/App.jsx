import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import LandingPage from './components/LandingPage'
import WizardFlow from './components/WizardFlow'
import './App.css'

function App() {
  return (
    <Router>
      <div className="wizard-container">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/wizard" element={<WizardFlow />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App

