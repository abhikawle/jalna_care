import { useContext, useEffect, useState } from 'react'
import { KeyRound, Languages, Save, ShieldCheck } from 'lucide-react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { AppContext } from '../context/AppContextContext'
import PageHeader from '../components/PageHeader'
import LanguageSwitcher from '../components/LanguageSwitcher'

const Settings = () => {
  const { backendUrl, token, userData, loadUserProfileData } = useContext(AppContext)
  const [notificationsEnabled, setNotificationsEnabled] = useState(userData?.notificationsEnabled !== false)
  const [savingPreferences, setSavingPreferences] = useState(false)
  const [step, setStep] = useState('phone')
  const [otp, setOtp] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)

  useEffect(() => {
    setNotificationsEnabled(userData?.notificationsEnabled !== false)
  }, [userData?.notificationsEnabled])

  const savePreferences = async () => {
    if (!userData?.name || !userData?.phone || !userData?.dob || !userData?.gender) {
      toast.error('Complete your name, phone, date of birth, and gender in My Profile before saving preferences.')
      return
    }
    setSavingPreferences(true)
    try {
      const formData = new FormData()
      formData.append('name', userData.name)
      formData.append('phone', userData.phone)
      formData.append('address', JSON.stringify(userData.address || { line1: '', line2: '' }))
      formData.append('gender', userData.gender)
      formData.append('dob', userData.dob)
      formData.append('district', userData.district || '')
      formData.append('taluka', userData.taluka || '')
      formData.append('village', userData.village || '')
      formData.append('language', localStorage.getItem('jalnacare-language') || 'en')
      formData.append('notificationsEnabled', notificationsEnabled)
      const { data } = await axios.post(`${backendUrl}/api/user/update-profile`, formData, { headers: { token } })
      if (!data.success) throw new Error(data.message || 'Unable to save preferences.')
      await loadUserProfileData()
      toast.success('Preferences saved.')
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Unable to save preferences.')
    } finally {
      setSavingPreferences(false)
    }
  }

  const sendResetCode = async () => {
    if (!userData?.phone) {
      toast.error('Add a mobile number to your profile before changing your password.')
      return
    }
    setPasswordLoading(true)
    try {
      const { data } = await axios.post(`${backendUrl}/api/auth/send-otp`, { channel: 'phone', phone: userData.phone, purpose: 'forgot-password' })
      if (!data.success) throw new Error(data.message || 'Unable to send the verification code.')
      setStep('otp')
      toast.success(data.message || 'Verification code sent.')
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Unable to send the verification code.')
    } finally {
      setPasswordLoading(false)
    }
  }

  const verifyResetCode = async (event) => {
    event.preventDefault()
    setPasswordLoading(true)
    try {
      const { data } = await axios.post(`${backendUrl}/api/auth/verify-otp`, { channel: 'phone', phone: userData.phone, otp, purpose: 'forgot-password' })
      if (!data.success || !data.resetToken) throw new Error(data.message || 'Unable to verify this code.')
      setResetToken(data.resetToken)
      setStep('password')
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Unable to verify this code.')
    } finally {
      setPasswordLoading(false)
    }
  }

  const updatePassword = async (event) => {
    event.preventDefault()
    if (password !== confirmPassword) {
      toast.error('The new passwords do not match.')
      return
    }
    setPasswordLoading(true)
    try {
      const { data } = await axios.post(`${backendUrl}/api/auth/reset-password`, { resetToken, password })
      if (!data.success) throw new Error(data.message || 'Unable to update your password.')
      toast.success(data.message || 'Password updated.')
      setStep('phone')
      setOtp('')
      setResetToken('')
      setPassword('')
      setConfirmPassword('')
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Unable to update your password.')
    } finally {
      setPasswordLoading(false)
    }
  }

  const exportData = async () => {
    try {
      const { data } = await axios.post(`${backendUrl}/api/patient/export`, {}, { headers: { token } })
      if (!data.success) throw new Error(data.message)
      const blob = new Blob([JSON.stringify({ profile: data.profile, appointments: data.appointments, generatedAt: data.generatedAt }, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `rehabsphere-data-${data.exportId}.json`
      link.click()
      URL.revokeObjectURL(url)
      toast.success('Personal data export prepared.')
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }

  const requestDeletion = async () => {
    if (!window.confirm('Request account deletion review? Appointment and clinical records may be retained under applicable requirements.')) return
    try {
      const reason = window.prompt('Optional reason for deletion') || ''
      const { data } = await axios.post(`${backendUrl}/api/patient/deletion-request`, { reason }, { headers: { token } })
      if (data.success) toast.success(data.message)
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }

  return <div className='mx-auto max-w-4xl space-y-5'>
    <PageHeader title='Settings' description='Manage your account preferences and security.' />
    <section className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6'>
      <div className='flex items-center gap-3'><span className='flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-primary'><Languages size={20} /></span><div><h2 className='font-semibold text-slate-900'>Language and preferences</h2><p className='text-sm text-slate-500'>Choose your dashboard language and notification preference.</p></div></div>
      <div className='mt-5 grid gap-5 sm:grid-cols-2'>
        <div><p className='mb-2 text-sm font-medium text-slate-700'>Dashboard language</p><LanguageSwitcher /><p className='mt-2 text-xs text-slate-500'>Language choice is saved on this device; use Save preferences to sync it to your account.</p></div>
        <label className='flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4'><span><span className='block text-sm font-medium text-slate-800'>Notifications preference</span><span className='mt-1 block text-xs text-slate-500'>Your preference is saved to your account.</span></span><input type='checkbox' checked={notificationsEnabled} onChange={(event) => setNotificationsEnabled(event.target.checked)} className='h-5 w-5 accent-primary' /></label>
      </div>
      <button type='button' disabled={savingPreferences} onClick={savePreferences} className='mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white disabled:opacity-60'><Save size={16} />{savingPreferences ? 'Saving…' : 'Save preferences'}</button>
    </section>
    <section className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6'>
      <div className='flex items-center gap-3'><span className='flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700'><KeyRound size={20} /></span><div><h2 className='font-semibold text-slate-900'>Change password</h2><p className='text-sm text-slate-500'>Verify the mobile number on your account before setting a new password.</p></div></div>
      <div className='mt-5 max-w-xl'>
        {step === 'phone' && <div className='flex flex-col gap-3 sm:flex-row sm:items-end'><label className='flex-1 text-sm font-medium text-slate-700'>Account mobile number<input readOnly value={userData?.phone || ''} placeholder='Add a phone number in My Profile' className='mt-1 min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-normal text-slate-600' /></label><button type='button' onClick={sendResetCode} disabled={passwordLoading || !userData?.phone} className='min-h-11 rounded-xl border border-primary px-4 text-sm font-semibold text-primary disabled:opacity-60'>{passwordLoading ? 'Sending…' : 'Send verification code'}</button></div>}
        {step === 'otp' && <form onSubmit={verifyResetCode} className='flex flex-col gap-3 sm:flex-row sm:items-end'><label className='flex-1 text-sm font-medium text-slate-700'>6-digit verification code<input inputMode='numeric' autoComplete='one-time-code' pattern='[0-9]{6}' maxLength={6} required value={otp} onChange={(event) => setOtp(event.target.value)} className='mt-1 min-h-11 w-full rounded-xl border border-slate-200 px-3' /></label><button disabled={passwordLoading} className='min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-white disabled:opacity-60'>{passwordLoading ? 'Verifying…' : 'Verify code'}</button><button type='button' onClick={() => setStep('phone')} className='min-h-11 px-3 text-sm font-medium text-slate-500'>Cancel</button></form>}
        {step === 'password' && <form onSubmit={updatePassword} className='space-y-3'><label className='block text-sm font-medium text-slate-700'>New password<input type='password' autoComplete='new-password' minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} className='mt-1 min-h-11 w-full rounded-xl border border-slate-200 px-3' /></label><label className='block text-sm font-medium text-slate-700'>Confirm new password<input type='password' autoComplete='new-password' minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className='mt-1 min-h-11 w-full rounded-xl border border-slate-200 px-3' /></label><div className='flex gap-3'><button disabled={passwordLoading} className='min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-white disabled:opacity-60'>{passwordLoading ? 'Updating…' : 'Update password'}</button><button type='button' onClick={() => setStep('phone')} className='min-h-11 px-3 text-sm font-medium text-slate-500'>Cancel</button></div></form>}
      </div>
      <p className='mt-4 flex items-start gap-2 text-xs leading-5 text-slate-500'><ShieldCheck size={15} className='mt-0.5 shrink-0' />A one-time code is required on the mobile number associated with this patient account. OTP delivery depends on the backend SMS configuration.</p>
    </section>
    <section className='rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600'>
      <p className='font-medium text-slate-800'>Account details and privacy</p>
      <p className='mt-1'>Signed in as {userData?.email || userData?.phone || 'patient'}.</p>
      <div className='mt-4 flex flex-wrap gap-3'>
        <button type='button' onClick={exportData} className='min-h-10 rounded-xl border border-primary px-4 font-semibold text-primary'>Export personal data</button>
        <button type='button' onClick={requestDeletion} className='min-h-10 rounded-xl border border-red-600 px-4 font-semibold text-red-700'>Request account deletion</button>
      </div>
    </section>
  </div>
}

export default Settings
