export function cover(i: number){
const figures=[
`<rect x="138" y="40" width="82" height="76" rx="7"/>
<path d="M139 55h80M149 48h1m7 0h1"/>
<path stroke="#83b5de" d="M153 78v6m0 12v5m16-33v7m0 15v7m16-34v6m0 11v6"/>
<path stroke="#83b5de" fill="#244662" d="M149 84h8v12h-8zM165 75h8v15h-8zM181 69h8v11h-8z"/>
<circle cx="218" cy="102" r="25" fill="#152c40"/>
<path d="M218 89l12 7v13l-12 7-12-7V96zM206 96l12 7 12-7m-12 7v13" stroke="#8cc0e8"/>`,
`<path d="M135 64l55-29 55 29zM141 71h98M141 112h98M134 120h112"/>
<path d="M150 79v25m9-25v25m10-25v25m42-25v25m10-25v25m9-25v25" stroke="#83b5de"/>
<path d="M195 60l-12 23h14l-13 27" stroke="#101e2b" stroke-width="10"/>
<path d="M195 60l-12 23h14l-13 27" stroke="#90c4ed" stroke-width="3"/>`,
`<circle cx="179" cy="73" r="39"/>
<path d="M207 101l26 26" stroke-width="5"/>
<path d="M151 86l18-19 14 11 21-22m-14 0h14v14" stroke="#90c4ed" stroke-width="3"/>`
];
return '<svg viewBox="0 0 380 160" aria-hidden="true"><rect width="380" height="160" fill="#101e2b"/><g stroke="#b5d4eb" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none">'+figures[i]+'</g></svg>'}
