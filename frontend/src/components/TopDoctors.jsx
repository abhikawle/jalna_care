import { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContextContext'

const TopDoctors = () => {

    const navigate = useNavigate()

    const { doctors } = useContext(AppContext)

    return (
        <section className='my-8 md:my-12' aria-labelledby='featured-physiotherapists'>
            <div className='mb-5 flex flex-wrap items-end justify-between gap-3'>
                <div>
                    <p className='text-sm font-semibold text-primary'>                    Verified RehabSphere network</p>
                    <h2 id='featured-physiotherapists' className='mt-1 text-2xl font-bold text-textPrimary sm:text-3xl'>Meet verified physiotherapists</h2>
                    <p className='mt-1 text-sm text-textMuted'>Browse clinician profiles freely. Sign in only when you are ready to book.</p>
                </div>
                <button onClick={() => { navigate('/doctors'); scrollTo(0, 0) }} className='rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-textPrimary transition hover:border-primary hover:text-primary'>View all providers</button>
            </div>
            {doctors.length === 0 ? (
                <div className='rounded-2xl border border-dashed border-border bg-background px-5 py-8 text-center'>
                    <h3 className='text-lg font-semibold text-textPrimary'>No verified physiotherapists are listed yet</h3>
                    <p className='mx-auto mt-2 max-w-xl text-sm leading-6 text-textMuted'>Approved clinician profiles will appear here as soon as they are available. You can still browse the provider directory without creating an account.</p>
                    <button onClick={() => { navigate('/doctors'); scrollTo(0, 0) }} className='mt-4 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white'>Open provider directory</button>
                </div>
            ) : (
            <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5'>
                {doctors.slice(0, 10).map((item) => (
                    <button type='button' onClick={() => { navigate(`/appointment/${item._id}`); scrollTo(0, 0) }} className='overflow-hidden rounded-xl border border-border bg-white text-left transition hover:-translate-y-1 hover:border-primary hover:shadow-lg' key={item._id}>
                        <img className='aspect-[4/3] w-full bg-slate-100 object-cover' src={item.image} alt={item.name} loading='lazy' />
                        <div className='p-4'>
                            <div className={`mb-2 flex items-center gap-2 text-xs ${item.available ? 'text-emerald-700' : 'text-slate-500'}`}>
                                <span className={`h-2 w-2 rounded-full ${item.available ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                                {item.available ? 'Available' : 'Currently unavailable'}
                            </div>
                            <p className='truncate text-base font-semibold text-slate-900'>{item.name}</p>
                            <p className='mt-1 line-clamp-2 min-h-10 text-sm text-slate-600'>{item.speciality}</p>
                            <p className='mt-3 text-xs font-medium text-emerald-800'>{item.degree}</p>
                            <div className='mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600'>
                                <span>{item.experience}</span>
                                {item.isVerified && <span className='font-semibold text-emerald-700'>Verified</span>}
                            </div>
                        </div>
                    </button>
                ))}
            </div>
            )}
        </section>

    )
}

export default TopDoctors