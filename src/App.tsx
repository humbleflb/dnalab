import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import CheckIn from './pages/CheckIn'
import Workshop from './pages/Workshop'
import Facilitator from './pages/Facilitator'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CheckIn />} />
        <Route path="/sala/:code" element={<CheckIn />} />
        <Route path="/workshop" element={<Workshop />} />
        <Route path="/facilitador" element={<Facilitator />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
