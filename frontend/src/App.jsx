import Navbar from './components/Navbar'
import { Navigate, Routes, Route, useLocation } from 'react-router-dom'
import { useContext } from 'react'
import PropTypes from 'prop-types'
import Home from './pages/Home'
import Doctors from './pages/Doctors'
import Login from './pages/Login'
import About from './pages/About'
import Contact from './pages/Contact'
import Appointment from './pages/Appointment'
import MyAppointments from './pages/MyAppointments'
import MyProfile from './pages/MyProfile'
import Footer from './components/Footer'
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Verify from './pages/Verify'
import DoctorRegister from './pages/DoctorRegister'
import { AppContext } from './context/AppContextContext'
import PatientLayout from './components/PatientLayout'
import Notifications from './pages/Notifications'
import Settings from './pages/Settings'
import SafetyReport from './pages/SafetyReport'
import PatientData from './pages/PatientData'
import Support from './pages/Support'
import Privacy from './pages/Privacy'
import CarePlan from './pages/CarePlan'
import HealthcareServices from './pages/HealthcareServices'

const RegisteredPatientRoute = ({ token, children }) => {
  const location = useLocation()
  return token ? children : <Navigate to='/login' replace state={{ from: location }} />
}

RegisteredPatientRoute.propTypes = {
  token: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
}

const App = () => {
  const { token } = useContext(AppContext)

  return (
    <div className={token ? 'min-h-screen bg-slate-50' : 'mx-4 min-h-screen bg-background sm:mx-[10%]'}>
      <ToastContainer />
      {!token && <Navbar />}
      {token ? <Routes>
        <Route element={<PatientLayout />}>
          <Route path='/' element={<Home />} />
          <Route path='/dashboard' element={<Navigate to='/' replace />} />
          <Route path='/doctors' element={<Doctors />} />
          <Route path='/doctors/:speciality' element={<Doctors />} />
          <Route path='/nearby' element={<Doctors />} />
          <Route path='/home-visit' element={<Doctors />} />
          <Route path='/book-appointment' element={<Doctors />} />
          <Route path='/appointment/:docId' element={<Appointment />} />
          <Route path='/my-appointments' element={<MyAppointments />} />
          <Route path='/my-history' element={<MyAppointments />} />
          <Route path='/my-profile' element={<MyProfile />} />
          <Route path='/notifications' element={<Notifications />} />
          <Route path='/safety-report' element={<SafetyReport />} />
          <Route path='/patient-data' element={<PatientData />} />
          <Route path='/support' element={<Support />} />
          <Route path='/privacy' element={<Privacy />} />
          <Route path='/care-plan' element={<CarePlan />} />
          <Route path='/healthcare-services' element={<HealthcareServices />} />
          <Route path='/settings' element={<Settings />} />
          <Route path='/verify' element={<Verify />} />
          <Route path='/about' element={<About />} />
          <Route path='/contact' element={<Contact />} />
          <Route path='*' element={<Navigate to='/' replace />} />
        </Route>
      </Routes> : <main className='min-w-0'>
          <Routes>
            <Route path='/' element={<Home />} />
            <Route path='/doctors' element={<RegisteredPatientRoute token={token}><Doctors /></RegisteredPatientRoute>} />
            <Route path='/doctors/:speciality' element={<RegisteredPatientRoute token={token}><Doctors /></RegisteredPatientRoute>} />
            <Route path='/nearby' element={<RegisteredPatientRoute token={token}><Doctors /></RegisteredPatientRoute>} />
            <Route path='/home-visit' element={<RegisteredPatientRoute token={token}><Doctors /></RegisteredPatientRoute>} />
            <Route path='/book-appointment' element={<RegisteredPatientRoute token={token}><Doctors /></RegisteredPatientRoute>} />
            <Route path='/appointment/:docId' element={<RegisteredPatientRoute token={token}><Appointment /></RegisteredPatientRoute>} />
            <Route path='/my-appointments' element={<RegisteredPatientRoute token={token}><MyAppointments /></RegisteredPatientRoute>} />
            <Route path='/my-history' element={<RegisteredPatientRoute token={token}><MyAppointments /></RegisteredPatientRoute>} />
            <Route path='/my-profile' element={<RegisteredPatientRoute token={token}><MyProfile /></RegisteredPatientRoute>} />
            <Route path='/notifications' element={<RegisteredPatientRoute token={token}><Notifications /></RegisteredPatientRoute>} />
            <Route path='/safety-report' element={<RegisteredPatientRoute token={token}><SafetyReport /></RegisteredPatientRoute>} />
            <Route path='/patient-data' element={<RegisteredPatientRoute token={token}><PatientData /></RegisteredPatientRoute>} />
            <Route path='/support' element={<RegisteredPatientRoute token={token}><Support /></RegisteredPatientRoute>} />
            <Route path='/care-plan' element={<RegisteredPatientRoute token={token}><CarePlan /></RegisteredPatientRoute>} />
            <Route path='/privacy' element={<Privacy />} />
            <Route path='/settings' element={<RegisteredPatientRoute token={token}><Settings /></RegisteredPatientRoute>} />
            <Route path='/verify' element={<RegisteredPatientRoute token={token}><Verify /></RegisteredPatientRoute>} />
            <Route path='/login' element={<Login />} />
            <Route path='/register-doctor' element={<DoctorRegister />} />
            <Route path='/about' element={<About />} />
            <Route path='/contact' element={<Contact />} />
            <Route path='*' element={<Navigate to='/' replace />} />
          </Routes>
          <Footer />
        </main>}
    </div>
  )
}

export default App