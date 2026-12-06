// Product pictures drawn as inline SVG (no image files needed).
// The picture is chosen from keywords in the item name; unknown items get a cardboard box.
const ARTS = {
  rice: (
    <>
<defs>
<radialGradient id="rs-b" cx=".42" cy=".4" r=".75"><stop offset="0" stopColor="#fdf5da"/><stop offset=".55" stopColor="#ead9a6"/><stop offset="1" stopColor="#b79d62"/></radialGradient>
<linearGradient id="rs-edge" x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".38"/><stop offset=".16" stopColor="#000" stopOpacity="0"/><stop offset=".8" stopColor="#000" stopOpacity="0"/><stop offset="1" stopColor="#000" stopOpacity=".42"/></linearGradient>
<linearGradient id="rs-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a88f55"/><stop offset="1" stopColor="#d6c185"/></linearGradient>
<linearGradient id="rs-lab" x1="0" x2="1"><stop offset="0" stopColor="#d9d9d4"/><stop offset=".25" stopColor="#fff"/><stop offset=".75" stopColor="#fff"/><stop offset="1" stopColor="#cfcfca"/></linearGradient>
<linearGradient id="rs-band" x1="0" x2="1"><stop offset="0" stopColor="#1f6a45"/><stop offset=".5" stopColor="#3a9a6b"/><stop offset="1" stopColor="#1f6a45"/></linearGradient>
<pattern id="rs-w" width="3.2" height="3.2" patternUnits="userSpaceOnUse"><path d="M0 .8H3.2M0 2.4H3.2" stroke="#000" strokeOpacity=".09" strokeWidth=".7"/><path d="M.8 0V3.2M2.4 0V3.2" stroke="#fff" strokeOpacity=".16" strokeWidth=".7"/></pattern>
<filter id="rs-bl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.4"/></filter>
<filter id="rs-sh" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="3.5"/></filter>
</defs>
<ellipse cx="60" cy="134" rx="42" ry="5.5" fill="#000" opacity=".4" filter="url(#rs-sh)"/>
<path d="M23 43 C13 64 12 99 18 119 C21 131 31 134 43 134 L77 134 C89 134 99 131 102 119 C108 99 107 64 97 43 Z" fill="url(#rs-b)"/>
<path d="M23 43 C13 64 12 99 18 119 C21 131 31 134 43 134 L77 134 C89 134 99 131 102 119 C108 99 107 64 97 43 Z" fill="url(#rs-w)"/>
<path d="M23 43 C13 64 12 99 18 119 C21 131 31 134 43 134 L77 134 C89 134 99 131 102 119 C108 99 107 64 97 43 Z" fill="url(#rs-edge)"/>
<path d="M21 31 L16 22 L30 27 Z M99 31 L104 22 L90 27 Z" fill="#b69d62"/>
<path d="M20 31 C40 24 80 24 100 31 L99 47 C80 41 40 41 21 47 Z" fill="url(#rs-top)"/>
<path d="M20 31 C40 24 80 24 100 31 L99 47 C80 41 40 41 21 47 Z" fill="url(#rs-w)"/>
<path d="M22 38 C42 32 78 32 98 38" fill="none" stroke="#5f4f26" strokeWidth="1.4" strokeDasharray="2.6 2.4"/>
<path d="M22 41 C42 35 78 35 98 41" fill="none" stroke="#000" strokeOpacity=".15" strokeWidth="1"/>
<path d="M30 54 C35 70 31 86 37 102" fill="none" stroke="#fff" strokeWidth="4" opacity=".4" strokeLinecap="round" filter="url(#rs-bl)"/>
<path d="M88 52 C83 68 87 84 81 100" fill="none" stroke="#7a6733" strokeWidth="3" opacity=".25" strokeLinecap="round" filter="url(#rs-bl)"/>
<path d="M60 47 C57 60 63 72 59 88" fill="none" stroke="#7a6733" strokeWidth="2.5" opacity=".22" strokeLinecap="round" filter="url(#rs-bl)"/>
<rect x="31" y="62" width="58" height="50" rx="6" fill="url(#rs-lab)"/>
<path d="M31 68 a6 6 0 0 1 6 -6 h46 a6 6 0 0 1 6 6 v8 h-58 z" fill="url(#rs-band)"/>
<text x="60" y="73.5" textAnchor="middle" fontFamily="Arial,Helvetica,sans-serif" fontWeight="700" fontSize="7.6" letterSpacing=".8" fill="#fff">PREMIUM</text>
<text x="60" y="95" textAnchor="middle" fontFamily="Arial,Helvetica,sans-serif" fontWeight="900" fontSize="19" fill="#22362c">RICE</text>
<path d="M60 108 V99 M60 105 q-5 -2 -6 -6 M60 105 q5 -2 6 -6 M60 101 q-4 -2 -5 -5 M60 101 q4 -2 5 -5" fill="none" stroke="#c19a2e" strokeWidth="1.4" strokeLinecap="round"/>
<rect x="31" y="62" width="58" height="50" rx="6" fill="url(#rs-edge)" opacity=".55"/>
<ellipse cx="38" cy="50" rx="6" ry="14" fill="#fff" opacity=".28" filter="url(#rs-bl)"/>
    </>
  ),
  oil: (
    <>
<defs>
<linearGradient id="ol-b" x1="0" x2="1"><stop offset="0" stopColor="#8f5804"/><stop offset=".1" stopColor="#d99a0e"/><stop offset=".28" stopColor="#ffe784"/><stop offset=".5" stopColor="#f8c93c"/><stop offset=".78" stopColor="#d28c0a"/><stop offset="1" stopColor="#7d4c03"/></linearGradient>
<linearGradient id="ol-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".18"/><stop offset=".35" stopColor="#fff" stopOpacity="0"/><stop offset="1" stopColor="#5a3500" stopOpacity=".38"/></linearGradient>
<linearGradient id="ol-cap" x1="0" x2="1"><stop offset="0" stopColor="#6c1710"/><stop offset=".28" stopColor="#e65a4d"/><stop offset=".55" stopColor="#bb372b"/><stop offset="1" stopColor="#5f130d"/></linearGradient>
<linearGradient id="ol-lab" x1="0" x2="1"><stop offset="0" stopColor="#bdbdb7"/><stop offset=".22" stopColor="#fff"/><stop offset=".78" stopColor="#fbfbf8"/><stop offset="1" stopColor="#b3b3ad"/></linearGradient>
<linearGradient id="ol-red" x1="0" x2="1"><stop offset="0" stopColor="#8d2219"/><stop offset=".3" stopColor="#d9463a"/><stop offset="1" stopColor="#8d2219"/></linearGradient>
<filter id="ol-bl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation=".8"/></filter>
<filter id="ol-sh" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="3.5"/></filter>
</defs>
<ellipse cx="60" cy="134" rx="36" ry="5" fill="#000" opacity=".4" filter="url(#ol-sh)"/>
<path d="M46 33 L74 33 C79 43 91 48 94 61 L94 121 C94 130 89 134 80 134 L40 134 C31 134 26 130 26 121 L26 61 C29 48 41 43 46 33 Z" fill="url(#ol-b)"/>
<path d="M46 33 L74 33 C79 43 91 48 94 61 L94 121 C94 130 89 134 80 134 L40 134 C31 134 26 130 26 121 L26 61 C29 48 41 43 46 33 Z" fill="url(#ol-v)"/>
<rect x="50" y="20" width="20" height="14" fill="url(#ol-b)"/>
<rect x="47" y="27" width="26" height="3.5" rx="1.7" fill="#f4dc8c" opacity=".85"/>
<rect x="45.5" y="4" width="29" height="15" rx="3" fill="url(#ol-cap)"/>
<path d="M49 6 V17 M52 6 V17 M55 6 V17 M58 6 V17 M61 6 V17 M64 6 V17 M67 6 V17 M70 6 V17" stroke="#000" strokeOpacity=".22" strokeWidth=".9"/>
<rect x="47.5" y="18" width="25" height="4" rx="1.5" fill="#9c2a20"/>
<rect x="27" y="71" width="66" height="48" rx="3" fill="url(#ol-lab)"/>
<path d="M27 74 a3 3 0 0 1 3 -3 h60 a3 3 0 0 1 3 3 v11 h-66 z" fill="url(#ol-red)"/>
<text x="60" y="82.5" textAnchor="middle" fontFamily="Arial,Helvetica,sans-serif" fontWeight="700" fontSize="7.6" letterSpacing=".8" fill="#fff">COOKING</text>
<text x="60" y="104" textAnchor="middle" fontFamily="Arial,Helvetica,sans-serif" fontWeight="900" fontSize="18" fill="#7a4d00">OIL</text>
<path d="M60 107 q-4 5 0 8 q4 -3 0 -8 z" fill="#f2b11b"/>
<path d="M33 52 C31 80 31 106 34 126" fill="none" stroke="#fff" strokeWidth="5" opacity=".55" strokeLinecap="round" filter="url(#ol-bl)"/>
<path d="M88 64 L88 120" fill="none" stroke="#fff" strokeWidth="1.6" opacity=".45" strokeLinecap="round"/>
<path d="M30 127 Q60 133 90 127" fill="none" stroke="#000" strokeOpacity=".2" strokeWidth="1.4"/>
    </>
  ),
  can: (
    <>
<defs>
<linearGradient id="sd-m" x1="0" x2="1"><stop offset="0" stopColor="#626d75"/><stop offset=".08" stopColor="#b9c2c9"/><stop offset=".22" stopColor="#fff"/><stop offset=".38" stopColor="#d8dee2"/><stop offset=".68" stopColor="#a3adb4"/><stop offset=".88" stopColor="#e6eaed"/><stop offset="1" stopColor="#5c666d"/></linearGradient>
<linearGradient id="sd-edge" x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".45"/><stop offset=".14" stopColor="#000" stopOpacity="0"/><stop offset=".72" stopColor="#000" stopOpacity="0"/><stop offset="1" stopColor="#000" stopOpacity=".5"/></linearGradient>
<linearGradient id="sd-lab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f78c6"/><stop offset="1" stopColor="#143f74"/></linearGradient>
<radialGradient id="sd-top" cx=".4" cy=".35" r=".8"><stop offset="0" stopColor="#fbfcfd"/><stop offset="1" stopColor="#aab4bb"/></radialGradient>
<linearGradient id="sd-fish" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9f3fb"/><stop offset=".5" stopColor="#b9d3e8"/><stop offset="1" stopColor="#7ea1bf"/></linearGradient>
<filter id="sd-bl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation=".8"/></filter>
<filter id="sd-sh" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="3.5"/></filter>
</defs>
<ellipse cx="60" cy="132" rx="44" ry="6" fill="#000" opacity=".42" filter="url(#sd-sh)"/>
<path d="M19 52 L101 52 L101 120 A41 10.5 0 0 1 19 120 Z" fill="url(#sd-m)"/>
<path d="M19 110 A41 10.5 0 0 0 101 110 L101 120 A41 10.5 0 0 1 19 120 Z" fill="#000" opacity=".12"/>
<path d="M19 63 A41 10.5 0 0 0 101 63 L101 110 A41 10.5 0 0 1 19 110 Z" fill="url(#sd-lab)"/>
<path d="M19 63 A41 10.5 0 0 0 101 63 L101 110 A41 10.5 0 0 1 19 110 Z" fill="url(#sd-edge)"/>
<path d="M19 63 A41 10.5 0 0 0 101 63" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1"/>
<text x="60" y="86" textAnchor="middle" fontFamily="Arial,Helvetica,sans-serif" fontWeight="900" fontSize="10.5" letterSpacing=".6" fill="#fff" stroke="#0e2f58" strokeWidth=".8" paintOrder="stroke">SARDINES</text>
<path d="M36 98 C42 89 60 88 72 96 L84 90 L82 99 L84 108 L72 101 C60 109 42 108 36 98 Z" fill="url(#sd-fish)"/>
<path d="M44 94 C52 91 62 91 70 96 M44 102 C52 105 62 105 70 101" fill="none" stroke="#6e92b3" strokeWidth=".9" opacity=".7"/>
<circle cx="42" cy="96.5" r="1.7" fill="#143f74"/>
<ellipse cx="60" cy="52" rx="41" ry="10.5" fill="#c8d0d6" stroke="#8f9aa2" strokeWidth="1.2"/>
<ellipse cx="60" cy="52" rx="35" ry="8.5" fill="url(#sd-top)" stroke="#a1abb2" strokeWidth=".8"/>
<ellipse cx="60" cy="52" rx="27" ry="6" fill="none" stroke="#b1bac1" strokeWidth="1"/>
<ellipse cx="60" cy="50.5" rx="12" ry="4.2" fill="none" stroke="#7d8890" strokeWidth="2.4"/>
<ellipse cx="60" cy="50" rx="12" ry="4.2" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth=".8"/>
<rect x="55" y="52" width="10" height="6" rx="3" fill="#aeb8bf" stroke="#7d8890" strokeWidth=".8"/>
<path d="M26 55 A36 8.5 0 0 1 56 44" fill="none" stroke="#fff" strokeWidth="1.6" opacity=".7" strokeLinecap="round"/>
<path d="M26 64 L26 112" stroke="#fff" strokeWidth="3" opacity=".3" strokeLinecap="round" filter="url(#sd-bl)"/>
    </>
  ),
  noodles: (
    <>
<defs>
<linearGradient id="nd-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffbd3a"/><stop offset=".5" stopColor="#f5601f"/><stop offset="1" stopColor="#a81a1a"/></linearGradient>
<linearGradient id="nd-edge" x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".4"/><stop offset=".15" stopColor="#000" stopOpacity="0"/><stop offset=".82" stopColor="#000" stopOpacity="0"/><stop offset="1" stopColor="#000" stopOpacity=".45"/></linearGradient>
<linearGradient id="nd-gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".6"/><stop offset=".5" stopColor="#fff" stopOpacity="0"/></linearGradient>
<linearGradient id="nd-bowl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff"/><stop offset="1" stopColor="#d7dde2"/></linearGradient>
<pattern id="nd-cr" width="2.2" height="4" patternUnits="userSpaceOnUse"><path d="M1.1 0V4" stroke="#000" strokeOpacity=".28" strokeWidth=".9"/><path d="M0 0V4" stroke="#fff" strokeOpacity=".25" strokeWidth=".5"/></pattern>
<clipPath id="nd-clip"><path d="M16 25 L22 30 L28 25 L34 30 L40 25 L46 30 L52 25 L58 30 L64 25 L70 30 L76 25 L82 30 L88 25 L94 30 L100 25 L103 113 L102 114 L96 119 L90 114 L84 119 L78 114 L72 119 L66 114 L60 119 L54 114 L48 119 L42 114 L36 119 L30 114 L24 119 L18 114 Z"/></clipPath>
<filter id="nd-bl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.2"/></filter>
<filter id="nd-sh" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="3.5"/></filter>
</defs>
<ellipse cx="60" cy="135" rx="44" ry="5" fill="#000" opacity=".4" filter="url(#nd-sh)"/>
<path d="M16 25 L22 30 L28 25 L34 30 L40 25 L46 30 L52 25 L58 30 L64 25 L70 30 L76 25 L82 30 L88 25 L94 30 L100 25 L103 113 L102 114 L96 119 L90 114 L84 119 L78 114 L72 119 L66 114 L60 119 L54 114 L48 119 L42 114 L36 119 L30 114 L24 119 L18 114 Z" fill="url(#nd-b)"/>
<g clipPath="url(#nd-clip)">
<rect x="10" y="22" width="100" height="14" fill="url(#nd-cr)"/><rect x="10" y="106" width="100" height="16" fill="url(#nd-cr)"/>
<rect x="10" y="36" width="100" height="1.4" fill="#000" opacity=".25"/><rect x="10" y="106" width="100" height="1.4" fill="#000" opacity=".25"/>
<rect x="10" y="22" width="100" height="100" fill="url(#nd-edge)"/>
<path d="M22 44 L40 40 L26 80 Z" fill="url(#nd-gl)" opacity=".7"/>
<path d="M82 46 C88 62 86 82 90 100" fill="none" stroke="#fff" strokeWidth="3" opacity=".18" strokeLinecap="round" filter="url(#nd-bl)"/>
</g>
<text x="60" y="53" textAnchor="middle" fontFamily="Arial Black,Arial,sans-serif" fontWeight="900" fontSize="13" fill="#fff" stroke="#8a1010" strokeWidth="2.4" paintOrder="stroke" letterSpacing=".4">NOODLES</text>
<text x="60" y="63" textAnchor="middle" fontFamily="Arial,sans-serif" fontWeight="700" fontSize="6.2" fill="#fff" opacity=".95" letterSpacing="1.2">INSTANT PACK</text>
<path d="M32 82 Q32 104 60 104 Q88 104 88 82 Z" fill="url(#nd-bowl)"/>
<path d="M32 82 Q32 104 60 104 Q88 104 88 82" fill="none" stroke="#000" strokeOpacity=".15" strokeWidth="1"/>
<ellipse cx="60" cy="82" rx="28" ry="5" fill="#f0c23a"/>
<path d="M36 82 Q42 72 48 82 T60 82 T72 82 T84 82" fill="none" stroke="#ffe590" strokeWidth="4.4" strokeLinecap="round"/>
<path d="M40 80 Q46 71 52 80 T64 80 T76 80" fill="none" stroke="#f3c64d" strokeWidth="2" strokeLinecap="round" opacity=".8"/>
<circle cx="70" cy="78" r="4.4" fill="#fff"/><circle cx="70" cy="78" r="2" fill="#f2a516"/>
<path d="M47 70 q-3 -5 0 -9 M60 69 q-3 -5 0 -9 M73 70 q-3 -5 0 -9" fill="none" stroke="#fff" strokeWidth="2" opacity=".65" strokeLinecap="round"/>
    </>
  ),
  detergent: (
    <>
<defs>
<linearGradient id="dt-f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#52bdf3"/><stop offset=".55" stopColor="#1c82d1"/><stop offset="1" stopColor="#0a529c"/></linearGradient>
<linearGradient id="dt-s" x1="0" x2="1"><stop offset="0" stopColor="#0b5199"/><stop offset="1" stopColor="#052f5b"/></linearGradient>
<linearGradient id="dt-t" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#7fcdf6"/><stop offset="1" stopColor="#d4effc"/></linearGradient>
<linearGradient id="dt-gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".45"/><stop offset=".45" stopColor="#fff" stopOpacity="0"/></linearGradient>
<linearGradient id="dt-bt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0"/><stop offset="1" stopColor="#000" stopOpacity=".3"/></linearGradient>
<radialGradient id="dt-bub" cx=".35" cy=".3" r=".75"><stop offset="0" stopColor="#fff" stopOpacity=".95"/><stop offset=".5" stopColor="#bfe6fb" stopOpacity=".35"/><stop offset="1" stopColor="#fff" stopOpacity=".12"/></radialGradient>
<filter id="dt-sh" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="3.5"/></filter>
</defs>
<ellipse cx="62" cy="134" rx="44" ry="5.5" fill="#000" opacity=".4" filter="url(#dt-sh)"/>
<polygon points="22,35 78,35 99,22 43,22" fill="url(#dt-t)"/>
<polygon points="78,35 99,22 99,117 78,131" fill="url(#dt-s)"/>
<rect x="22" y="35" width="56" height="96" fill="url(#dt-f)"/>
<rect x="22" y="35" width="56" height="96" fill="url(#dt-bt)"/>
<path d="M22 44 H78" stroke="#fff" strokeOpacity=".25" strokeWidth="1"/>
<path d="M22 35 H78 L99 22" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1"/>
<path d="M78 35 V131" stroke="#fff" strokeOpacity=".35" strokeWidth="1"/>
<text x="50" y="58" textAnchor="middle" fontFamily="Arial Black,Arial,sans-serif" fontWeight="900" fontSize="7.6" fill="#fff" stroke="#07427f" strokeWidth="1.3" paintOrder="stroke" letterSpacing="0">DETERGENT</text>
<text x="50" y="68" textAnchor="middle" fontFamily="Arial,sans-serif" fontWeight="700" fontSize="4.8" fill="#fff" opacity=".95" letterSpacing=".5">LAUNDRY POWDER</text>
<path d="M22 82 Q36 72 50 82 T78 82 L78 103 Q64 112 50 103 T22 103 Z" fill="#fff"/>
<path d="M22 82 Q36 72 50 82 T78 82" fill="none" stroke="#9fd6f5" strokeWidth="2.2"/>
<text x="50" y="98" textAnchor="middle" fontFamily="Arial Black,Arial,sans-serif" fontWeight="900" fontSize="14" fill="#0d5aa8">CLEAN</text>
<circle cx="33" cy="117" r="6.5" fill="url(#dt-bub)" stroke="#fff" strokeOpacity=".6" strokeWidth=".8"/><circle cx="48" cy="122" r="4.2" fill="url(#dt-bub)" stroke="#fff" strokeOpacity=".6" strokeWidth=".7"/><circle cx="62" cy="115" r="5.4" fill="url(#dt-bub)" stroke="#fff" strokeOpacity=".6" strokeWidth=".8"/><circle cx="69" cy="125" r="3" fill="url(#dt-bub)" stroke="#fff" strokeOpacity=".6" strokeWidth=".6"/>
<polygon points="22,35 78,35 22,131" fill="url(#dt-gl)"/>
    </>
  ),
  box: (
    <>
<defs>
<linearGradient id="bx-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d9ac6a"/><stop offset="1" stopColor="#bb8a4b"/></linearGradient>
<linearGradient id="bx-s" x1="0" x2="1"><stop offset="0" stopColor="#a87c43"/><stop offset="1" stopColor="#8a622f"/></linearGradient>
<linearGradient id="bx-t" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#e7c387"/><stop offset="1" stopColor="#f2d8a6"/></linearGradient>
<linearGradient id="bx-tape" x1="0" x2="1"><stop offset="0" stopColor="#e6d3a6"/><stop offset=".5" stopColor="#f6e8c3"/><stop offset="1" stopColor="#d9c48f"/></linearGradient>
<pattern id="bx-c" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 1.5H3" stroke="#000" strokeOpacity=".07" strokeWidth=".7"/></pattern>
<filter id="bx-sh" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="3.5"/></filter>
</defs>
<ellipse cx="62" cy="134" rx="44" ry="5.5" fill="#000" opacity=".4" filter="url(#bx-sh)"/>
<polygon points="22,50 84,50 101,37 39,37" fill="url(#bx-t)"/>
<polygon points="84,50 101,37 101,115 84,130" fill="url(#bx-s)"/>
<rect x="22" y="50" width="62" height="80" fill="url(#bx-f)"/>
<polygon points="22,50 84,50 101,37 39,37" fill="url(#bx-c)"/><polygon points="84,50 101,37 101,115 84,130" fill="url(#bx-c)"/>
<polygon points="47,50 60,50 77,37 64,37" fill="url(#bx-tape)"/>
<rect x="47" y="50" width="13" height="80" fill="url(#bx-tape)"/>
<path d="M47 50 V130 M60 50 V130" stroke="#000" strokeOpacity=".1" strokeWidth=".8"/>
<rect x="26" y="88" width="19" height="30" rx="1.5" fill="#fff"/>
<path d="M29 94 h13 M29 99 h13 M29 104 h9" stroke="#8aa0b0" strokeWidth="1.5" strokeLinecap="round"/>
<path d="M29 111 v5 M31 111 v5 M33 111 v5 M36 111 v5 M38 111 v5 M40 111 v5" stroke="#222" strokeWidth="1"/>
<path d="M22 50 H84 L101 37" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1"/>
<polygon points="22,50 84,50 22,130" fill="#fff" opacity=".07"/>
    </>
  ),
};

const kindOf = (name = '') => {
  const n = name.toLowerCase();
  if (/rice|bigas/.test(n)) return 'rice';
  if (/\boil\b/.test(n)) return 'oil';
  if (/sardine|tuna|canned|can\b/.test(n)) return 'can';
  if (/noodle|pancit|pasta/.test(n)) return 'noodles';
  if (/detergent|soap|laundry|bleach/.test(n)) return 'detergent';
  return 'box';
};

export default function ProductArt({ name = '', size = 120, className = '' }) {
  return (
    <svg viewBox="0 0 120 140" width={size} height={(size * 140) / 120} className={className} role="img" aria-label={name}>
      {ARTS[kindOf(name)]}
    </svg>
  );
}