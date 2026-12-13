import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import PatientSidebar from './PatientSidebar'
import TopNavbar from './TopNavbar'

const PatientLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className='patient-dashboard min-h-screen bg-[#f1f3f5] text-slate-900'>
      {sidebarOpen && <button type='button' aria-label='Close navigation' onClick={() => setSidebarOpen(false)} className='fixed inset-x-0 bottom-0 top-[4.5rem] z-40 bg-slate-950/40 lg:hidden' />}
      <TopNavbar onOpenSidebar={() => setSidebarOpen(true)} />
      <PatientSidebar
        isOpen={sidebarOpen}
        isCollapsed={sidebarCollapsed}
        onClose={() => setSidebarOpen(false)}
        onToggleCollapsed={() => setSidebarCollapsed((collapsed) => !collapsed)}
      />
      <div className={`min-h-[calc(100vh-4.5rem)] transition-[padding] duration-200 ${sidebarCollapsed ? 'lg:pl-[5.5rem]' : 'lg:pl-60'}`}>
        <main className='mx-auto w-full max-w-[1800px] px-3 py-3 sm:px-5 sm:py-5'>
          <div className='min-h-[calc(100vh-7rem)] rounded-lg border border-[#e6eaed] bg-white px-4 py-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:px-6 lg:px-8 lg:py-7'>
          <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default PatientLayout
