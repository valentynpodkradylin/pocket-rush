const paths={
 jump:'<path d="M2 20H22M5 11L12 4L19 11M12 4V16"/>',
 magnet:'<path d="M4 4V14a8 8 0 1 0 16 0V4h-5v10a3 3 0 1 1-6 0V4ZM4 8H9M15 8H20"/>',
 route:'<path d="M2 10 7 4h10l5 6v7c0 5-7 5-7 0V12a3 3 0 0 0-6 0v5c0 5-7 5-7 0ZM14 3V6"/>',
 flag:'<path d="m4 22 3-19M7 4c5-4 9 4 16 0l-2 12c-6 3-10-4-16 0"/><path fill="currentColor" stroke="none" d="M7 4l5-.2-.7 5 4.7 1 .7-5 5.4.1-1 5.6-5.1-.7-.8 5-4.7-1 .8-5-5-.2Z"/>',
 car:'<path fill="currentColor" fill-rule="evenodd" stroke-width="1" d="M2 11 4 9 6 5Q7 4 9 4H15Q17 4 18 5L20 9 22 11 23 13V19Q23 20 22 20H19Q18 20 18 18H6Q6 20 5 20H2Q1 20 1 19V13ZM5.8 10H18.2L16 6H8ZM3 12.5V15H8L7 13.4ZM21 12.5 17 13.4 16 15H21Z"/>',
 cup:'<path d="M7 5H2V7C2 11 5 13 8 13M17 5H22V7C22 11 19 13 16 13M12 14V20M7 21H17"/><path fill="currentColor" d="M6 3H18L17 10Q16 15 12 15T7 10Z"/>',
 go:'<path stroke-width="3.5" d="m3 5 6 7-6 7m10-14 6 7-6 7"/>',
 right:'<path stroke-width="3.5" d="m9 5 6 7-6 7"/>',left:'<path stroke-width="3.5" d="m15 5-6 7 6 7"/>',
 sound:'<path fill="currentColor" d="M3 9H6L11 5V19L6 15H3Z"/><path d="M15 8q4 4 0 8M18 4q8 8 0 16"/>',
 mute:'<path fill="currentColor" d="M3 9H6L11 5V19L6 15H3Z"/><path d="m16 9 6 6m0-6-6 6"/>',
 gear:'<path stroke-width="1" fill="currentColor" fill-rule="evenodd" d="M9.9 2h4.2l.7 2.7 2 .9 2.5-1.2 2.4 3.8-2 2 .1 2.6 2 2-2.1 4-2.9-.9-2 1.1-.8 3H10l-.8-3-2-1.1-2.9.9-2.1-4 2-2 .1-2.6-2-2 2.4-3.8L7.2 5.6l2-.9ZM8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0Z"/>',
 full:'<path stroke-width="2.7" d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/>',
 pad:'<path d="M8 5H16Q20 5 21 10L23 17Q22 22 18 18L15 15H9L6 18Q2 22 1 17L3 10Q4 5 8 5Z"/><path d="M6 10H10M8 8V12M15 11h.1M18 9h.1"/>',
 close:'<path d="M5 5 19 19M19 5 5 19"/>',pause:'<path stroke-width="5" d="M8 5V19M16 5V19"/>',
 reset:'<path d="M3 4V10H9M3 10a9 9 0 1 1 .6 6"/>',
 nitro:'<path fill="currentColor" d="M14 2 4 14H11L9 22 20 10H13Z"/>',
 pulse:'<circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M7 7Q2 12 7 17M17 7Q22 12 17 17M4 4Q-3 12 4 20M20 4Q27 12 20 20"/>',
 oil:'<path d="M12 2Q-2 20 12 22Q26 20 12 2ZM8 14Q8 17 11 18"/>',
 shield:'<path d="M12 2 3 6 4 14Q6 19 12 22 18 19 20 14L21 6ZM8 12l3 3 5-6"/>',
 gas:'<path d="M7 21V4L17 2V21ZM10 7l4-1m-4 5 4-1m-4 5 4-1"/>',
 brake:'<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M8 10V14M12 10V14M16 10V14"/>'
}
export const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>'
