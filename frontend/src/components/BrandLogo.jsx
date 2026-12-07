import { Link } from 'react-router-dom'
import logo from '../assets/AllianzTravelLogo.png'

export default function BrandLogo({ className = '', compact = false, collapsed = false }) {
  return (
    <Link to="/dashboard" aria-label="ClaimTrack home" className={`inline-flex flex-col items-center ${className}`}>
      {collapsed
        ? <span className="relative size-10 overflow-hidden"><img src={logo} alt="Sanlam Allianz" className="absolute left-0 top-0 h-10 w-auto max-w-none"/></span>
        : <>
          {compact && <span className="relative hidden size-10 overflow-hidden max-lg:block"><img src={logo} alt="" className="absolute left-0 top-0 h-10 w-auto max-w-none"/></span>}
          <img src={logo} alt="Sanlam Allianz" className={`block h-auto w-full object-contain ${compact ? 'max-lg:hidden' : ''}`}/>
          <span className={`mt-1 text-[10px] font-semibold uppercase tracking-[.2em] text-[#003781] ${compact ? 'max-lg:hidden' : ''}`}>ClaimTrack Portal</span>
        </>}
    </Link>
  )
}
