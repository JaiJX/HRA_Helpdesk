import { Route, Routes } from 'react-router-dom'
import AfterSignIn from './auth/AfterSignIn'
import RequireAdmin from './auth/RequireAdmin'
import Layout from './components/Layout'
import AdminPage from './Pages/AdminPage'
import ArticlePage from './Pages/ArticlePage'
import ArticlesPage from './Pages/ArticlesPage'
import HomePage from './Pages/HomePage'
import LoginPage from './Pages/LoginPage'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="articles" element={<ArticlesPage />} />
        <Route path="articles/:slug" element={<ArticlePage />} />
        <Route path="login/*" element={<LoginPage />} />
        <Route path="signed-in" element={<AfterSignIn />} />
        <Route path="admin" element={<RequireAdmin><AdminPage /></RequireAdmin>} />
        <Route path="*" element={<ArticlesPage />} />
      </Route>
    </Routes>
  )
}

export default App
