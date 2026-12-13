import PropTypes from 'prop-types'

const LoadingState = ({ label = 'Loading…' }) => (
  <div role='status' aria-live='polite' className='rounded-2xl border border-slate-200 bg-white p-6'>
    <span className='sr-only'>{label}</span>
    <div className='mb-3 h-4 w-36 animate-pulse rounded bg-slate-200' />
    <div className='h-3 w-full animate-pulse rounded bg-slate-100' />
    <div className='mt-2 h-3 w-3/4 animate-pulse rounded bg-slate-100' />
  </div>
)

LoadingState.propTypes = {
  label: PropTypes.string,
}

export default LoadingState
