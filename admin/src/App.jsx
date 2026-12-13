import { useContext } from 'react'
import { DoctorContext } from './context/DoctorContextContext';
import { AdminContext } from './context/AdminContextContext';
import { Route, Routes } from 'react-router-dom'
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Admin/Dashboard';
import AllAppointments from './pages/Admin/AllAppointments';
import AddDoctor from './pages/Admin/AddDoctor';
import DoctorsList from './pages/Admin/DoctorsList';
import VerifyProviders from './pages/Admin/VerifyProviders';
import AdminModeration from './pages/Admin/AdminModeration';
import Login from './pages/Login';
import DoctorAppointments from './pages/Doctor/DoctorAppointments';
import DoctorDashboard from './pages/Doctor/DoctorDashboard';
import DoctorProfile from './pages/Doctor/DoctorProfile';
import DoctorSlots from './pages/Doctor/DoctorSlots';
import DoctorPatients from './pages/Doctor/DoctorPatients';
import DoctorDocuments from './pages/Doctor/DoctorDocuments';
import AdminSafety from './pages/Admin/AdminSafety';
import DoctorNotifications from './pages/Doctor/DoctorNotifications';
import AdminSupport from './pages/Admin/AdminSupport';
import AdminAudit from './pages/Admin/AdminAudit';
import DoctorP1 from './pages/Doctor/DoctorP1';

const App = () => {

  const { dToken } = useContext(DoctorContext)
  const { aToken } = useContext(AdminContext)

  return dToken || aToken ? (
    <div className='min-h-screen bg-[#F5F7FA] text-slate-900'>
      <ToastContainer />
      <Navbar />
      <div className='flex items-start'>
        <Sidebar />
        <main className='min-w-0 flex-1 overflow-x-hidden'>
        <Routes>
          <Route path='/' element={<></>} />
          <Route path='/admin-dashboard' element={<Dashboard />} />
          <Route path='/all-appointments' element={<AllAppointments />} />
          <Route path='/add-doctor' element={<AddDoctor />} />
          <Route path='/doctor-list' element={<DoctorsList />} />
          <Route path='/verify-providers' element={<VerifyProviders />} />
          <Route path='/admin-moderation' element={<AdminModeration />} />
          <Route path='/doctor-dashboard' element={<DoctorDashboard />} />
          <Route path='/doctor-appointments' element={<DoctorAppointments />} />
          <Route path='/doctor-slots' element={<DoctorSlots />} />
          <Route path='/doctor-patients' element={<DoctorPatients />} />
          <Route path='/doctor-profile' element={<DoctorProfile />} />
          <Route path='/doctor-documents' element={<DoctorDocuments />} />
          <Route path='/doctor-notifications' element={<DoctorNotifications />} />
          <Route path='/doctor-care-management' element={<DoctorP1 />} />
          <Route path='/admin-safety' element={<AdminSafety />} />
          <Route path='/admin-support' element={<AdminSupport />} />
          <Route path='/admin-audit' element={<AdminAudit />} />
        </Routes>
        </main>
      </div>
    </div>
  ) : (
    <>
      <ToastContainer />
      <Login />
    </>
  )
}

export default App