import { useCallback, useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { DoctorContext } from '../../context/DoctorContextContext'
import { AppContext } from '../../context/AppContextContext'

const DoctorDocuments = () => {
  const { dToken, profileData, getProfileData } = useContext(DoctorContext)
  const { backendUrl } = useContext(AppContext)
  const [files, setFiles] = useState([])
  const [documentType, setDocumentType] = useState('degree')
  const [documents, setDocuments] = useState([])

  const loadDocuments = useCallback(async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/documents/doctor/list`, { headers: { dToken } })
      if (data.success) setDocuments(data.documents || [])
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }, [backendUrl, dToken])

  useEffect(() => {
    if (dToken) {
      getProfileData()
      loadDocuments()
    }
  }, [dToken, getProfileData, loadDocuments])

  return (
    <main className='m-5 max-w-5xl'>
      <h1 className='text-2xl font-bold text-gray-800'>Professional Verification Documents</h1>
      <p className='mt-2 text-sm text-gray-600'>Status: {profileData?.verificationStatus || 'Pending Verification'}</p>
      <form className='mt-5 rounded-lg border bg-white p-5'>
        <label className='block text-sm font-medium'>Document type
          <select value={documentType} onChange={(event) => setDocumentType(event.target.value)} className='mt-1 block w-full max-w-sm border rounded p-2'>
            <option value='degree'>Degree</option>
            <option value='diploma'>Diploma</option>
            <option value='registration'>Professional registration</option>
            <option value='other'>Other</option>
          </select>
        </label>
        <input type='file' accept='.pdf,.jpg,.jpeg,.png,.webp' multiple onChange={(event) => setFiles(Array.from(event.target.files || []))} className='mt-4 block' />
        <button type='button' onClick={async () => {
          if (!files.length) return toast.error('Select at least one document.')
          const formData = new FormData()
          formData.append('documentType', documentType)
          files.forEach((file) => formData.append('documents', file))
          try {
            const { data } = await axios.post(`${backendUrl}/api/documents/doctor/upload`, formData, { headers: { dToken } })
            if (!data.success) throw new Error(data.message)
            toast.success(data.message)
            setFiles([])
            loadDocuments()
            getProfileData()
          } catch (error) {
            toast.error(error.response?.data?.message || error.message)
          }
        }} className='mt-4 rounded bg-primary px-4 py-2 text-sm font-semibold text-white'>Upload securely</button>
      </form>
      <section className='mt-5'>
        <h2 className='font-semibold text-gray-800'>Uploaded documents</h2>
        <div className='mt-3 space-y-2'>{documents.map((document) => <article key={document._id} className='rounded border bg-white p-3 text-sm'><p className='font-medium'>{document.originalName}</p><p className='text-gray-500'>{document.documentType} · {document.status}</p></article>)}</div>
      </section>
    </main>
  )
}

export default DoctorDocuments
