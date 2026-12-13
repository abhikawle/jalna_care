import PropTypes from 'prop-types'

const StatCard = ({ label, value, description, icon: Icon, accent = 'blue' }) => {
  const accents = {
    blue: { border: '#4385f5', icon: '#4385f5' },
    green: { border: '#ef5350', icon: '#ef5350' },
    amber: { border: '#efa900', icon: '#efa900' },
    violet: { border: '#a855f7', icon: '#a855f7' },
  }
  const color = accents[accent] || accents.blue

  return (
    <article className='rounded-md border bg-white p-4 sm:min-h-[7.8rem] sm:p-4' style={{ borderColor: color.border }}>
      <div className='flex items-start justify-between gap-3'>
        <div>
          <p className='text-sm font-medium text-slate-600'>{label}</p>
          <p className='mt-1 text-2xl font-bold tracking-tight text-slate-900'>{value}</p>
        </div>
        <span className='mt-2 flex h-9 w-9 items-center justify-center' style={{ color: color.icon }}><Icon size={27} strokeWidth={2.3} aria-hidden='true' /></span>
      </div>
      {description && <p className='mt-2 text-xs leading-4 text-slate-500'>{description}</p>}
    </article>
  )
}

StatCard.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  description: PropTypes.string,
  icon: PropTypes.elementType.isRequired,
  accent: PropTypes.string,
}

export default StatCard
