import { useId } from 'react';

// Decorative portfolio artwork, independent of holdings or performance data.
export default function SipIllustration() {
  const id = useId().replaceAll(':', '');
  return <div className="sip-sculpture sip-folio-art" aria-hidden="true">
    <svg viewBox="0 0 340 280" fill="none" focusable="false">
      <defs>
        <linearGradient id={`${id}-sheet`} x1="70" y1="100" x2="270" y2="240" gradientUnits="userSpaceOnUse"><stop className="sip-art-blue-light"/><stop offset="1" className="sip-art-blue"/></linearGradient>
        <linearGradient id={`${id}-coin`} x1="178" y1="56" x2="235" y2="158" gradientUnits="userSpaceOnUse"><stop className="sip-art-lime-light"/><stop offset="1" className="sip-art-lime"/></linearGradient>
        <radialGradient id={`${id}-halo`}><stop className="sip-art-blue" stopOpacity=".13"/><stop offset="1" className="sip-art-blue" stopOpacity="0"/></radialGradient>
      </defs>
      <circle cx="174" cy="147" r="128" fill={`url(#${id}-halo)`}/>
      <ellipse className="sip-art-orbit" cx="173" cy="174" rx="146" ry="70" transform="rotate(-18 173 174)"/>
      <ellipse cx="168" cy="231" rx="101" ry="13" className="sip-art-shadow"/>
      <g className="sip-art-sheets">
        <path d="M73 159 181 123Q188 120 196 124L285 165Q296 171 284 178L178 225Q170 229 162 225L69 182Q55 175 73 168Z" className="sip-art-sheet-back"/>
        <path d="M70 147 180 111Q188 108 196 112L286 153Q297 159 285 166L178 213Q170 217 162 213L68 170Q55 163 70 157Z" className="sip-art-sheet-middle"/>
        <path d="m66 134 112-39q9-3 18 1l91 43q14 7 0 14l-108 48q-9 4-18 0l-95-44q-15-7 0-14Z" fill={`url(#${id}-sheet)`}/>
        <path d="m66 143 101 46q7 3 15 0l108-47" className="sip-art-sheet-edge"/>
        <path d="m87 140 46-16m-29 28 23-8" className="sip-art-paper-lines"/>
        <path d="m204 169 21-9m-8 16 21-9" className="sip-art-paper-lines"/>
      </g>
      <g className="sip-art-medallion">
        <ellipse cx="206" cy="144" rx="44" ry="11" className="sip-art-coin-shadow"/>
        <path d="M245 91v18c0 28-19 51-43 51s-43-23-43-51V91Z" className="sip-art-coin-rim"/>
        <ellipse cx="202" cy="94" rx="43" ry="51" fill={`url(#${id}-coin)`}/>
        <ellipse cx="202" cy="94" rx="35" ry="42" className="sip-art-coin-line"/>
        <path d="M187 74h29m-29 9h29m-25-9c17 0 22 20-2 20l22 23" className="sip-art-rupee"/>
        <path d="M174 62c7-7 13-10 20-11" className="sip-art-glint"/>
      </g>
      <circle cx="67" cy="95" r="15" className="sip-art-token"/>
      <path d="M62 95h10m-5-5v10" className="sip-art-plus"/>
      <circle cx="278" cy="206" r="5" className="sip-art-dot"/>
      <path d="m277 69 2-9 2 9 9 2-9 2-2 9-2-9-9-2Z" className="sip-art-spark"/>
    </svg>
    <span className="sip-folio-caption">SMALL STEPS. A LASTING HABIT.</span>
  </div>;
}
