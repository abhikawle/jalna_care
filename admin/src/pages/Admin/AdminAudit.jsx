import { useCallback, useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { AdminContext } from '../../context/AdminContextContext'
import { AppContext } from '../../context/AppContextContext'

const AdminAudit = () => {
  const { aToken } = useContext(AdminContext)
  const { backendUrl } = useContext(AppContext)
  const [logs, setLogs] = useState([])

  const loadLogs = useCallback(async () => {
    const { data } = await axios.get(`${backendUrl}/api/audit/logs?limit=500`, { headers: { aToken } })
    if (data.success) setLogs(data.logs || [])
  }, [aToken, backendUrl])

  useEffect(() => {
    if (aToken) loadLogs().catch(() => setLogs([]))
  }, [aToken, loadLogs])

  return (
    <main className='m-5 max-w-6xl'>
      <h1 className='text-2xl font-bold text-gray-800'>Security Audit Logs</h1>
      <div className='mt-5 space-y-2'>
        {logs.map((log) => (
          <article key={log._id} className='rounded-lg border bg-white p-3 text-sm'>
            <p className='font-semibold text-gray-800'>{log.action}</p>
            <p className='text-gray-600'>{log.actorRole} · {log.actorId} · {log.targetType} · {log.targetId}</p>
            <time className='text-xs text-gray-400'>{new Date(log.createdAt).toLocaleString()}</time>
          </article>
        ))}
        {logs.length === 0 && <p className='text-sm text-gray-600'>No audit events.</p>}
      </div>
    </main>
  )
}

export default AdminAudit
