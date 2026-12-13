import { useCallback, useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { AdminContext } from '../../context/AdminContextContext'
import { AppContext } from '../../context/AppContextContext'

const AdminSafety = () => {
  const { aToken } = useContext(AdminContext)
  const { backendUrl } = useContext(AppContext)
  const [reports, setReports] = useState([])

  const loadReports = useCallback(async () => {
    const { data } = await axios.get(`${backendUrl}/api/safety/admin`, { headers: { aToken } })
    if (data.success) setReports(data.reports || [])
  }, [aToken, backendUrl])

  useEffect(() => {
    if (aToken) loadReports().catch(() => setReports([]))
  }, [aToken, loadReports])

  const review = async (reportId, status) => {
    try {
      const resolution = window.prompt('Resolution or review note') || ''
      const { data } = await axios.post(`${backendUrl}/api/safety/admin/review`, { reportId, status, resolution }, { headers: { aToken } })
      if (data.success) {
        toast.success('Safety report reviewed.')
        loadReports()
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }

  return (
    <main className='m-5 max-w-6xl'>
      <h1 className='text-2xl font-bold text-gray-800'>Safety Reports</h1>
      <div className='mt-5 space-y-3'>
        {reports.map((report) => (
          <article key={report._id} className='rounded-lg border bg-white p-4'>
            <p className='font-semibold text-gray-800'>{report.category.replaceAll('-', ' ')}</p>
            <p className='mt-1 text-sm text-gray-600'>{report.description}</p>
            <p className='mt-2 text-xs text-gray-500'>Status: {report.status} · {new Date(report.createdAt).toLocaleString()}</p>
            {report.status === 'open' && <div className='mt-3 flex gap-2'><button onClick={() => review(report._id, 'under-review')} className='rounded border px-3 py-1 text-sm'>Review</button><button onClick={() => review(report._id, 'resolved')} className='rounded border border-green-600 px-3 py-1 text-sm text-green-700'>Resolve</button><button onClick={() => review(report._id, 'dismissed')} className='rounded border border-red-600 px-3 py-1 text-sm text-red-700'>Dismiss</button></div>}
          </article>
        ))}
        {reports.length === 0 && <p className='text-sm text-gray-600'>No safety reports.</p>}
      </div>
    </main>
  )
}

export default AdminSafety
