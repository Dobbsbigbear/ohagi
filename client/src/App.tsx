import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { HomePage } from './pages/HomePage'
import { RecordFormPage } from './pages/RecordFormPage'
import { ProfilePage } from './pages/ProfilePage'
import { GraphPage } from './pages/GraphPage'
import { TimelinePage } from './pages/TimelinePage'
import { PhotoGalleryPage } from './pages/PhotoGalleryPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/record" element={<RecordFormPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/graph" element={<GraphPage />} />
          <Route path="/timeline" element={<TimelinePage />} />
          <Route path="/photos" element={<PhotoGalleryPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
