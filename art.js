import { STATUS_PLATES,ATTRIBUTE_ICONS,CHIP_PLATES } from './content.js';
const paths={
 efficiency:'M12 2C9 6 5 10 5 14a7 7 0 0 0 14 0c0-4-4-8-7-12ZM8 14h8',
 pierce:'M12 3 4 6v6c0 4 8 9 8 9s8-5 8-9V6l-8-3ZM3 19 20 4m-6 0h6v6',
 barrier:'M12 2 3 6v7c0 5 9 9 9 9s9-4 9-9V6l-9-4ZM12 8v8m-4-4h8',
 mark:'M12 2 20 6v10l-8 6-8-6V6l8-4ZM8 9l8 6m0-6-8 6',
 'broken-shield':'M10 3 3 6v7c0 3 3 6 6 8m5-18 7 3v7c0 3-3 6-6 8M13 4l-3 6 5 3-4 7',
 'electric-field':'M12 2a10 10 0 1 0 10 10M17 2l-7 9h5l-2 8 8-11h-5l1-6',
 rally:'m10 5 5 0 0 5-9 9-5-5L10 5Zm-6 7 5 5M2 21l4-4M18 13l3-4 3 4M21 9v12', 
 plus:'M12 5v14M5 12h14',
 leaf:'M5 19C1 5 9 2 21 3c1 12-2 20-16 16Zm0 0L16 8M9 15l-1-5m5 1 5 1',
 bag:'M6 8h12l2 13H4L6 8Zm3 0V6a3 3 0 0 1 6 0v2M8 13h8m-7 4h6',
 sword:'m15 3 6 0 0 6-12 12-6-6L15 3Zm-9 9 6 6M3 21l4-4',
 map:'m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16',
 pet:'M7 13c-4-6-8-8-4-10 3-1 5 5 6 7h6c1-2 3-8 6-7 4 2 0 4-4 10 5 9-15 12-10 0Zm2 2v1m6-1v1m-5 3h4',
 coin:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM14 8h-3a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4h-3m2-10v2m0 8v2',
 crystal:'m12 2 7 6-3 12-8 2-5-12 9-8Zm0 0-2 8 6 10m-6-10L3 10m7 0 9-2',
 gem:'m7 4-5 6 10 11 10-11-5-6H7Zm-5 6h20M7 4l5 17 5-17',
 chip:'M7 5h10l2 2v10l-2 2H7l-2-2V7l2-2Zm2 4h6v6H9V9ZM8 2v3m8-3v3M8 19v3m8-3v3M2 8h3m-3 8h3m14-8h3m-3 8h3',
 lock:'M6 10h12v11H6V10Zm3 0V6a3 3 0 0 1 6 0v4m-3 4v3',
 unlock:'M6 10h12v11H6V10Zm3 0V6a3 3 0 0 1 6 0m-3 8v3',
 arrow:'M4 12h16m-6-6 6 6-6 6',
 up:'m6 14 6-6 6 6M12 8v13',
 down:'m6 10 6 6 6-6M12 3v13',
 close:'m6 6 12 12M6 18 18 6',
 check:'m4 12 5 5L20 6',
 settings:'m9 3 6 0 1 4 4 2v6l-4 2-1 4H9l-1-4-4-2V9l4-2 1-4Zm6 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 recycle:'m7 7 4-5 4 5m-4-5v10m6-4 5 7-5 2m5-2h-9m-6-4-5 7 5 2m-5-2h9',
 star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6Z',
 heart:'M12 21S1 14 2 7c1-6 8-5 10 0 2-5 9-6 10 0 1 7-10 14-10 14Z',
 shield:'M12 2 3 6v7c0 5 9 9 9 9s9-4 9-9V6l-9-4ZM8 12l3 3 5-6',
 bolt:'m13 2-9 12h7l-1 8 10-13h-7l0-7Z',
 bow:'M5 3q18 0 16 16L5 3Zm0 0L4 20l17-1M3 21 19 5m-4 0h4v4',
 target:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-4 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v4m0 12v4M2 12h4m12 0h4',
 pause:'M8 4v16M16 4v16',
 play:'m7 3 13 9-13 9V3Z',
 sound:'M3 9h4l5-5v16l-5-5H3V9Zm13-1c3 2 3 6 0 8m3-11c5 4 5 10 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3V9Zm13 0 5 6m-5 0 5-6',
 search:'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-2 4 7 7',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v6m0-10v1',
 trophy:'M8 3h8v7a4 4 0 0 1-8 0V3Zm0 2H3v3c0 3 3 4 5 3m8-6h5v3c0 3-3 4-5 3m-4 3v7m-5 0h10',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 2',
 infinity:'M12 12C4 0-3 17 5 17c5 0 9-10 14-10 8 0 1 17-7 5Z',
 chevron:'m9 5 7 7-7 7',
 mail:'M3 5h18v14H3V5Zm0 0 9 8 9-8',
 flag:'M5 22V3m0 1c6-5 8 5 15 0v10c-7 5-9-5-15 0',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'
};
export const ICON_PATHS=paths;
export const ICON_NAMES=Object.keys(paths);
export function icon(name,cls=''){return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]||paths.star}"/></svg>`;}
export function gearArt(slot,rarity=1){
 const c=['#a3b7a7','#79bfa4','#b5a0e0'][rarity],dark=['#4e6459','#285b4a','#5d4e81'][rarity],gold='#dcc58b';
 const shapes={
 hat:`<path d="M17 46Q13 27 31 12Q48 20 48 46L39 52H24Z" fill="${dark}"/><path d="M22 43Q23 28 32 23Q42 29 42 44L35 49H28Z" fill="#283c36"/><path d="M17 46 12 50 28 54 39 53 53 48 48 44" fill="${c}"/><path d="m32 16-4 10 7-3 5-3" fill="${gold}"/><path d="M20 39q-2-12 9-21" fill="none" stroke="${c}" stroke-width="2"/>`,
 coat:`<path d="m24 13-13 7-5 15 12 5 4-8-3 23h27l-3-23 5 8 10-5-6-15-12-7-8 5Z" fill="${c}"/><path d="m24 13 8 10 8-10-2 19 6 23H21l6-23Z" fill="${dark}"/><path d="m24 13 8 10-8 6-4-13m20-3-8 10 9 6 4-13" fill="${gold}"/><path d="M20 43h25" stroke="#ad8254" stroke-width="5"/><rect x="29" y="40" width="8" height="6" rx="1" fill="${gold}"/>`,
 pants:`<path d="M20 11h25l2 42H34l-2-25-3 25H16Z" fill="${dark}"/><path d="M20 14h25v7H19Z" fill="${gold}"/><path d="m23 26-3 21h7m12-22 4 22h-8" stroke="${c}" stroke-width="3" fill="none"/><path d="M16 49h13v7H15Zm18 0h14v7H34Z" fill="${c}"/>`,
 boots:`<path d="m17 13 15 1-3 23 4 10-5 7H6V44l8-8Z" fill="${dark}"/><path d="m36 11 15 2-4 23 8 9v9H34l-3-8 4-12Z" fill="${c}"/><path d="m16 20 15 2m4-3 15 2m-15 8 13 2" stroke="${gold}" stroke-width="4"/><path d="M7 51h23m5 0h20" stroke="#28483e" stroke-width="4"/>`,
 ring:`<ellipse cx="32" cy="37" rx="16" ry="17" fill="none" stroke="${dark}" stroke-width="8"/><ellipse cx="31" cy="35" rx="16" ry="17" fill="none" stroke="${gold}" stroke-width="5"/><path d="m23 16 9-8 10 8-10 13Z" fill="${c}" stroke="${gold}" stroke-width="2"/><path d="m26 16 6-4 5 4-5 8Z" fill="${dark}"/><path d="m32 12 0 12-6-8Z" fill="${c}"/>`,
 necklace:`<path d="M17 10C4 37 21 45 32 45S61 36 48 10" fill="none" stroke="${gold}" stroke-width="3"/><path d="m32 31-11 12 11 14 12-14Z" fill="${dark}" stroke="${gold}" stroke-width="3"/><path d="m32 36-6 7 6 9 6-9Z" fill="${c}"/><circle cx="32" cy="30" r="4" fill="${gold}"/>`,
 bracelet:`<path d="M15 20Q32 8 49 20v27q-17 12-34 0Z" fill="${dark}"/><ellipse cx="32" cy="20" rx="17" ry="8" fill="#273e35" stroke="${gold}" stroke-width="3"/><path d="M15 41q17 12 34 0v7q-17 12-34 0Z" fill="${c}"/><path d="m32 26-9 10 9 11 9-11Z" fill="${gold}"/><path d="m32 30-5 6 5 7 5-7Z" fill="${c}"/>`
 };
 return `<svg viewBox="0 0 64 64" class="gear-art" aria-hidden="true"><ellipse cx="32" cy="56" rx="22" ry="4" fill="#142b2617"/>${shapes[slot.startsWith('ring')?'ring':slot]||shapes.necklace}</svg>`;
}
export function rangerArt(){return `<svg viewBox="0 0 320 370" class="ranger-art" role="img" aria-label="弓箭手岚与灵伴芽芽的立绘">
<defs><linearGradient id="cloak" x2="1" y2="1"><stop stop-color="#57836c"/><stop offset="1" stop-color="#163d35"/></linearGradient><linearGradient id="hair" x2="0" y2="1"><stop stop-color="#dfdfc5"/><stop offset="1" stop-color="#a1b8a6"/></linearGradient></defs>
<ellipse cx="162" cy="333" rx="88" ry="15" fill="#173c3425"/><path d="M101 143Q75 183 66 270l61-12 41 36 55-33-22-112Z" fill="url(#cloak)"/><path d="m109 162-35 101 47-24m76-75 16 88-44 32" fill="none" stroke="#8eab84" stroke-width="3"/>
<path d="m129 240-9 67-13 22h33l8-19 12-65m7-1 13 65-3 23h33l-7-25-12-72Z" fill="#263f38"/><path d="m120 283-6 22 29 5 4-28m29 1 4 29 27-3-6-28" fill="#a8b49a"/><path d="m117 309-10 20q13 9 34 1v-18m40 1-4 18q18 10 34-1l-5-21" fill="#453c32"/>
<path d="m127 139-16 32 13 66 34 14 37-17-5-64-17-32Z" fill="#bcc6a3"/><path d="m138 147 20 27 15-29 14 82-31 17-30-16Z" fill="#e1d9b7"/><path d="m128 138 29 22-23 33-26-23 9-25m55-8-15 23 20 33 21-24-13-22" fill="#355f4a"/>
<path d="m125 211 66-9 3 16-67 10Z" fill="#72573b"/><path d="m151 207 15-3 3 16-16 3Z" fill="#d2bb7b"/><path d="m131 227 12 2-4 33-16-4Z" fill="#5e6e4c"/><path d="m178 224 12-2 9 30-17 5Z" fill="#a29266"/>
<path d="m117 154-22 27-19 39 12 8 27-33 15-26m56-14 25 23 12 35-13 7-17-28-19-17Z" fill="#c6ccb2"/><path d="m83 205-11 17 15 10 13-19m110-13 4 20 16-6-6-20" fill="#4c6b50"/><path d="m76 221-7 13 6 9 12-13m133-17 7 16 11-4-6-18" fill="#e2bd93"/>
<path d="M122 110q-4-42 33-44 41-1 36 43l-8 24-25 15-25-15Z" fill="#e5c49f"/><path d="M118 107q-18-38 12-53 17-20 43-8 31 6 27 38l-11 34-3-32-22 10 8-18-26 25 1-19-15 22-2 17Z" fill="url(#hair)"/><path d="m125 74 17-15m7 0 16-7m6 21 14-11" stroke="#f0ebcf" stroke-width="3"/>
<path d="m136 111 9-1m21-1 9 1" stroke="#375044" stroke-width="3"/><path d="m151 128 11 0" stroke="#b38169" stroke-width="2"/><path d="m134 134 23 12 24-14-3 23-20 16-25-19Z" fill="#607f59"/>
<path d="M230 130q58 70 5 154" fill="none" stroke="#a18b53" stroke-width="8"/><path d="M230 130q38 65 5 154" fill="none" stroke="#dec889" stroke-width="3"/><path d="m230 130-10 82 15 72" fill="none" stroke="#e0d4b3" stroke-width="1.4"/><path d="m214 210 56-37m-5 0 5 0-3 6" fill="none" stroke="#e5dfbd" stroke-width="2"/>
<path d="m94 147-9-44 12-4 14 45" fill="#6e6244"/><path d="m90 108-4-25m10 23-3-29m7 26-1-24" stroke="#b7ad7c" stroke-width="2"/><path d="m86 83-6-9m17 3-4-9m8 11 4-9" stroke="#d4d4a9" stroke-width="4"/>
<g transform="translate(48 259)"><ellipse cx="15" cy="63" rx="28" ry="6" fill="#294e3b25"/><path d="M-3 39q-17-27-7-33 12 0 20 30m14 0Q31 4 40 8q11 11-9 34" fill="#9cbd83"/><path d="M-1 46q-8-27 17-27 28 1 23 30 0 20-22 18Q-4 66-1 46Z" fill="#e2dfbb"/><path d="M0 36q14-16 32-1l-4-10-24-1Z" fill="#a5bf83"/><circle cx="8" cy="44" r="3" fill="#324f40"/><circle cx="25" cy="44" r="3" fill="#324f40"/><path d="m14 51 3 3 4-3" fill="none" stroke="#789068" stroke-width="2"/><path d="M15 23Q5 5 24 0q10 13-9 23" fill="#608f5e"/><path d="m15 23 7-17" stroke="#d4daa0" fill="none"/></g>
<g fill="#c7c893"><path d="m58 128 5-9 4 9-4 9Zm196-63 4-8 4 8-4 8Zm12 241 3-6 3 6-3 6Z"/><circle cx="81" cy="66" r="2"/><circle cx="255" cy="133" r="2"/></g>
</svg>`;}
export function forestArt(){return `<svg viewBox="0 0 1200 350" preserveAspectRatio="xMidYMid slice" class="forest-art" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#a5beb0"/><stop offset="1" stop-color="#4a7967"/></linearGradient><radialGradient id="sun"><stop stop-color="#e9e9bf" stop-opacity=".8"/><stop offset="1" stop-color="#e9e9bf" stop-opacity="0"/></radialGradient></defs><path fill="url(#sky)" d="M0 0h1200v350H0z"/><circle cx="840" cy="105" r="220" fill="url(#sun)"/><path d="m700 350 125-350h100L820 350Z" fill="#e0ddb7" opacity=".12"/>
<g fill="#426e5c" opacity=".45"><path d="m550 290 40-250 25 1-3 245m80 4 33-290 33 0-21 290m169 0L925 0h25l4 290m110 0L1075 0h27l-9 290"/><path d="m540 90 100-60 68 20-14 31-80 41m240-58 92-50 105 32-34 39-109 2"/></g>
<path d="M0 297q186-66 321-4 166-71 332 4 186-63 339-5 118-46 208-5v63H0Z" fill="#537c5d"/><path d="M563 350q134-140 323-119-136 18-189 119Z" fill="#bdba8c" opacity=".55"/>
<g fill="#285242"><path d="M0 0h270l-66 63-75 12-32 57-97 9Zm71 0 25 160-8 142 42 35-75-2 14-35 9-155L35 0Zm266 0 4 220-15 63 58-8-22-54L371 0Z"/><path d="M195 0h291l-26 44-100 17-69-10-72 13Z"/><path d="m1057 0-1 230-33 91h81l-21-86 16-235Z"/><path d="M920 0h280v137l-58-17-23-62-93 19-61-30Z"/></g>
<g fill="#244b3d"><path d="m797 218 7-81 72 0 6 81h-18l-4-57h-37l-7 57Z"/><path d="M794 132h91v14h-91Z"/><path d="m824 126 32-14 22 13Z" fill="#6f9772"/></g><g fill="#8ea180"><path d="m934 274 10-38 41 5 18 39Z"/><path d="m610 303 11-24 26 3 13 25Z"/></g><g fill="#163e31"><path d="M0 303q92-45 180 24 115-43 199 23H0Zm926 47q77-53 126-16 90-82 148-18v34Z"/></g><g fill="#d5d6a5" opacity=".7"><circle cx="784" cy="186" r="2"/><circle cx="930" cy="170" r="2"/><circle cx="1034" cy="220" r="2"/><circle cx="715" cy="240" r="2"/><circle cx="874" cy="285" r="2"/></g></svg>`;}
export function petArt(){return `<svg viewBox="0 0 240 240" role="img" aria-label="灵伴芽芽"><ellipse cx="120" cy="210" rx="65" ry="12" fill="#213d3520"/><path d="M85 128Q33 28 63 24q29 0 39 94m42 2q13-103 43-94 28 17-25 105" fill="#9bb981"/><path d="M90 114Q62 43 66 43q17 6 31 72m53 0q19-69 27-72 6 9-20 75" fill="#d0d8aa"/><path d="M61 153q-6-75 59-75 70 0 59 78 7 62-60 59-67 4-58-62Z" fill="#e6e2c0"/><path d="M66 116q48-41 104 0l-7-26-33-13-43 10Z" fill="#a5bc87"/><ellipse cx="89" cy="148" rx="6" ry="9" fill="#344c3c"/><ellipse cx="149" cy="148" rx="6" ry="9" fill="#344c3c"/><circle cx="87" cy="144" r="2" fill="#fff"/><circle cx="147" cy="144" r="2" fill="#fff"/><path d="m110 165 9 7 10-7" fill="none" stroke="#8d9d71" stroke-width="4"/><ellipse cx="77" cy="164" rx="9" ry="4" fill="#d2bda1"/><ellipse cx="161" cy="164" rx="9" ry="4" fill="#d2bda1"/><path d="M118 89Q80 28 145 13q26 45-27 76Z" fill="#63945d"/><path d="m118 89 20-61m-14 45 20-7m-16-9-12-9" fill="none" stroke="#b9ce91" stroke-width="3"/><path d="m74 194-14 13 28 8m63-20 25 12-23 9" fill="#c3cda3"/></svg>`;}
export function heroArt(id='ranger'){
 if(id==='ranger'||!['mage','warrior'].includes(id))return rangerArt();
 const mage=id==='mage',main=mage?'#6f6792':'#75634f',light=mage?'#b8b3d8':'#cab992',accent=mage?'#d6c9ed':'#b78b60';
 return `<svg viewBox="0 0 320 370" class="ranger-art" role="img" aria-label="${mage?'法师澪':'战士铠'}立绘"><ellipse cx="162" cy="333" rx="78" ry="13" fill="#173c3425"/><path d="M113 141Q74 209 83 297l45-14 31 21 59-16-18-143Z" fill="${main}"/><path d="m123 247-8 61-11 24h37l10-83m16 0 8 59-3 24h35l-10-80Z" fill="#3f4449"/><path d="m113 308-10 24h39v-22m33-1-3 23h36l-9-25" fill="#514742"/><path d="m121 142-15 39 17 68 37 14 40-20-4-63-21-40Z" fill="${light}"/><path d="m142 144 17 27 16-27 14 93-30 20-29-20Z" fill="${main}"/><path d="m118 215 76-9 3 15-75 12Z" fill="#665440"/><path d="m150 211 16-2 1 14-15 2Z" fill="#dfca91"/><path d="m119 154-28 31-16 45 15 7 27-41 14-28m54-11 27 24 16 40-14 5-20-32-20-21" fill="${light}"/><path d="m76 225-7 18 12 4 11-16m122-14 6 20 12-4-6-20" fill="#d8b99a"/><ellipse cx="159" cy="113" rx="28" ry="34" fill="#e3c4a5"/><path d="M128 116q-18-44 14-60 37-12 50 22l-4 43-11-26-21 9 7-15-23 28 0-17-7 22Z" fill="${mage?'#ccc4d9':'#767774'}"/><path d="m139 114 9-1m20 0 9 1" stroke="#4d4e59" stroke-width="3"/><path d="m152 131 12 0" stroke="#ad8877" stroke-width="2"/><path d="m134 141 25 19 21-20-1 18-20 17-25-20Z" fill="${accent}"/>${mage?`<path d="m121 90 28-69 42 68Z" fill="${main}"/><path d="m115 88 82 0 14 12-106 0Z" fill="${light}"/><path d="m149 30 7 9-5 11-5-11Z" fill="#e7d9a3"/><path d="m227 113-3 198" stroke="#806b4d" stroke-width="8"/><path d="m226 73-20 28 20 31 21-31Z" fill="#bfb4e3" stroke="#d9ca96" stroke-width="4"/><path d="m225 80-9 22h12l-7 23 15-25h-13Z" fill="#f0e7ff"/><path d="M96 266q27 17 42 15m41 1 25-9" stroke="#b6a8ce" stroke-width="3" fill="none"/>`:`<path d="m108 143-15 27 32 15 17-26m34-2 17 26 28-13-13-26" fill="#938a72" stroke="#d5c49a" stroke-width="3"/><path d="m134 177 24 14 26-14-6 37-19 9-20-9Z" fill="#cbbd9b"/><path d="m234 133-18 127 11 20 17-16 9-128Z" fill="#d3d5c3" stroke="#686a60" stroke-width="3"/><path d="m211 131 47 6" stroke="#bb9b61" stroke-width="8"/><path d="m237 107-3 28" stroke="#6d5640" stroke-width="9"/><path d="m237 147-7 106" stroke="#f3eed4" stroke-width="2"/>`}<g fill="${accent}"><path d="m73 104 4-8 4 8-4 8Zm175 153 4-8 4 8-4 8Z"/><circle cx="98" cy="60" r="2"/></g></svg>`;
}
export function companionArt(id='sprout'){
 if(id==='sprout')return petArt();
 const palettes={owl:['#aaa4d5','#655e98'],turtle:['#b4b88a','#6e8258'],fox:['#d6aa86','#a56c50'],moth:['#d8c6dc','#9a7d9d'],raven:['#8da6b0','#4a6775']};const [c,d]=palettes[id]||palettes.owl;
 const eyes=`<ellipse cx="96" cy="131" rx="5" ry="7" fill="#354344"/><ellipse cx="145" cy="131" rx="5" ry="7" fill="#354344"/><circle cx="94" cy="129" r="1.5" fill="#fff"/><circle cx="143" cy="129" r="1.5" fill="#fff"/>`;
 const shapes={
 owl:`<path d="m68 102 0-57 34 33h37l34-34-2 59Z" fill="${d}"/><ellipse cx="121" cy="139" rx="62" ry="70" fill="${c}"/><ellipse cx="121" cy="145" rx="40" ry="49" fill="#e3dfd0"/><circle cx="96" cy="126" r="23" fill="#efecd9"/><circle cx="145" cy="126" r="23" fill="#efecd9"/>${eyes}<path d="m113 144 8 12 8-12Z" fill="#c19f6b"/><path d="M65 126q-25 34-6 62l20-38m96-24q25 34 6 62l-20-38" fill="${d}"/><path d="m85 204 21-2m34 0 21 2" stroke="#a98c61" stroke-width="8"/>`,
 turtle:`<ellipse cx="120" cy="153" rx="74" ry="53" fill="${d}"/><path d="M59 151q-3-89 62-87 66 0 61 88Z" fill="${c}"/><path d="m120 70-27 35 10 37h36l13-38Z" fill="${d}" stroke="#d2d3a4" stroke-width="3"/><path d="m62 110 31-5m46 37 34 13m-70-13-35 15m84-53 29 7" stroke="#d2d3a4" stroke-width="3"/><ellipse cx="121" cy="159" rx="34" ry="33" fill="#d8d6aa"/><ellipse cx="64" cy="194" rx="18" ry="12" fill="${c}"/><ellipse cx="175" cy="194" rx="18" ry="12" fill="${c}"/><circle cx="108" cy="159" r="4" fill="#465b3b"/><circle cx="135" cy="159" r="4" fill="#465b3b"/><path d="m113 174 8 4 7-4" stroke="#7d8f55" stroke-width="3" fill="none"/>`,
 fox:`<path d="M161 183q84 2 36-93 9 41-41 48Z" fill="${d}"/><path d="M196 91q24 37 14 57l-15-20Z" fill="#e5dfc5"/><path d="m74 112-7-71 39 48 37 0 35-48-3 72Z" fill="${c}"/><path d="m80 87-5-29 21 26m58 0 17-26-4 33" fill="${d}"/><ellipse cx="122" cy="157" rx="46" ry="53" fill="${c}"/><path d="M76 109q43-35 92 0l-17 45-30 17-33-19Z" fill="${c}"/><path d="m82 132 39 22 41-23-18 33-23 8-23-13Z" fill="#f0dfc3"/>${eyes}<path d="m115 154 7 7 8-7Z" fill="${d}"/><path d="m98 186-10 25 23 0m23-25 0 25h21l-9-25" fill="${d}"/>`,
 moth:`<path d="M111 125Q13 25 34 125q-28 67 64 43M131 125Q229 25 208 125q28 67-64 43" fill="${c}"/><path d="M93 131Q42 69 48 117q-11 37 47 40m51-26q51-62 45-14 11 37-47 40" fill="${d}"/><ellipse cx="121" cy="149" rx="30" ry="56" fill="#e9e0d0"/><ellipse cx="121" cy="110" rx="34" ry="32" fill="#d9c5d8"/><path d="M105 89q-18-43-28-35m59 35q18-43 28-35" fill="none" stroke="${d}" stroke-width="4"/><circle cx="108" cy="111" r="4" fill="#64566a"/><circle cx="135" cy="111" r="4" fill="#64566a"/><path d="m113 124 8 5 7-5" stroke="#96839d" stroke-width="3" fill="none"/>`,
 raven:`<path d="M95 192 72 217l37-9 15 13 19-22Z" fill="${d}"/><ellipse cx="120" cy="148" rx="50" ry="61" fill="${d}"/><path d="M74 121q-37 19-35 62l51-19m76-43q37 19 35 62l-51-19" fill="${c}"/><ellipse cx="122" cy="104" rx="46" ry="43" fill="${c}"/><path d="m90 78 15-33 8 21 13-27 8 28 15-20 2 34Z" fill="${d}"/><path d="m94 128 28 8 26-8-12 42h-29Z" fill="#bfced0"/>${eyes}<path d="m113 139 9 14 11-14Z" fill="#d4bd84"/><path d="m95 204 17-1m21 0 17 1" stroke="#bdaf84" stroke-width="6"/>`
 };
 return `<svg viewBox="0 0 240 240" role="img" aria-label="${({owl:'星瞳',turtle:'岩团',fox:'绯尾',moth:'眠羽',raven:'墨翎'})[id]}灵伴"><ellipse cx="122" cy="214" rx="66" ry="10" fill="#213d3520"/>${shapes[id]||shapes.owl}</svg>`;
}

export function statusBackplate(type='buff'){
 const p=STATUS_PLATES[type]||STATUS_PLATES.buff;
 return `<svg xmlns="http://www.w3.org/2000/svg" class="status-backplate" viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="10" fill="${p.fill}" stroke="${p.edge}" stroke-width="3"/><path d="M12 8h40M8 12v40" stroke="${p.shine}" stroke-width="1" opacity=".45"/><rect x="6" y="6" width="52" height="52" rx="7" fill="none" stroke="${p.edge}" stroke-opacity=".2"/></svg>`;
}
export function statusBadge(status){
 const kind=status.type==='debuff'?'debuff':'buff',timed=Number.isFinite(status.time)&&status.time>=0&&Number.isFinite(status.duration)&&status.duration>0;
 const remaining=timed?Math.min(1,Math.max(0,status.time/status.duration)):1,angle=Math.round((1-remaining)*360),stacks=Number.isFinite(status.count)&&status.count>0?Math.min(99,Math.floor(status.count)):0;
 const label=String(status.name||'状态').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 return `<span class="status-badge ${kind}" role="img" aria-label="${label}${stacks?'，'+stacks+'层':''}${timed?'，剩余'+status.time.toFixed(1)+'秒':''}" data-status="${status.id||status.icon}" data-remaining="${remaining.toFixed(3)}" style="--status-sweep:${angle}deg">${statusBackplate(kind)}<span class="status-glyph">${icon(status.icon)}</span>${timed?'<span class="status-time-mask" aria-hidden="true"></span>':''}${stacks?`<b class="status-stack" aria-hidden="true">${stacks}</b>`:''}</span>`;
}
export function chipBackplate(rarity=0){
 const plate=CHIP_PLATES[rarity]||CHIP_PLATES[0],{edge,fill}=plate;
 return `<svg xmlns="http://www.w3.org/2000/svg" class="chip-backplate" data-layer="rarity" data-rarity="${plate.id}" viewBox="0 0 64 64" aria-hidden="true"><path d="M18 10h28l8 8v28l-8 8H18l-8-8V18Z" fill="${fill}" stroke="${edge}" stroke-width="2"/><path d="M22 3v7m20-7v7M22 54v7m20-7v7M3 22h7m-7 20h7m44-20h7m-7 20h7" stroke="${edge}" stroke-width="3"/><rect x="18" y="18" width="28" height="28" rx="4" fill="#14271e44" stroke="${edge}" stroke-opacity=".4"/></svg>`;
}
export function chipIcon(type){
 const key=ATTRIBUTE_ICONS[type]||'chip';
 return `<svg xmlns="http://www.w3.org/2000/svg" class="chip-property-icon" data-layer="attribute" data-icon="${key}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
}
export function chipArt(type,rarity=0){
 const glyph=chipIcon(type).replace('<svg ','<svg x="21" y="21" width="22" height="22" color="#edf4df" ');
 return `<svg xmlns="http://www.w3.org/2000/svg" class="chip-art" viewBox="0 0 64 64" aria-hidden="true">${chipBackplate(rarity)}${glyph}</svg>`;
}
export function weaponArt(type='bow',rarity=1){
 const edge=['#a6b8ae','#85bda6','#bba3dc'][rarity]||'#a6b8ae',dark=['#4d6659','#34634e','#685383'][rarity]||'#4d6659',metal='#dbe3ca',gold='#c7ad78';
 const shapes={
 bow:`<path d="M18 7Q63 29 24 58" fill="none" stroke="${dark}" stroke-width="9"/><path d="M18 7Q59 29 24 58" fill="none" stroke="${gold}" stroke-width="3"/><path d="m18 7-4 26 10 25" fill="none" stroke="${metal}" stroke-width="1.5"/><path d="M10 45 46 15m-2-6 7 1-1 9" stroke="${edge}" stroke-width="3" fill="none"/><path d="m13 44-6 1 2-7" stroke="${gold}" stroke-width="3" fill="none"/>`,
 pistols:`<path d="M7 15h27v12H20l-4 17H7l5-21Z" fill="${dark}" stroke="${gold}" stroke-width="2"/><path d="M8 14h28v7H8Z" fill="${metal}"/><path d="M29 27h27v12H43l-4 17h-9l5-21Z" fill="${dark}" stroke="${gold}" stroke-width="2"/><path d="M30 26h28v7H30Z" fill="${edge}"/><path d="m14 29-3 10m25 3-3 10" stroke="${gold}" stroke-width="2"/>`,
 staff:`<path d="M17 57 41 16" stroke="${dark}" stroke-width="7"/><path d="M18 55 40 17" stroke="${gold}" stroke-width="2"/><path d="m40 5 14 12-13 15-13-13Z" fill="${dark}" stroke="${gold}" stroke-width="2"/><path d="m40 9 9 8-8 11-8-9Z" fill="${edge}"/><path d="m40 9 0 18-7-8Z" fill="#e6e5db" opacity=".6"/><path d="m21 43 7 4m-3-11 7 4" stroke="${gold}" stroke-width="3"/>`,
 tome:`<path d="M11 12h37l5 6v36H17l-6-6Z" fill="${dark}" stroke="${gold}" stroke-width="2"/><path d="M17 16h34v34H17Z" fill="${edge}"/><path d="M19 19h29v27H19Z" fill="${dark}"/><path d="m34 23-7 10 7 10 7-10Z" fill="${metal}"/><path d="M14 14v32m4 7h33M22 9v9m21-9v9" stroke="${gold}" stroke-width="3"/><path d="m28 53 0 8 6-5 5 5v-8" fill="${edge}"/>`,
 blades:`<path d="m12 7 17 29-5 9-8-4Z" fill="${metal}" stroke="${dark}" stroke-width="2"/><path d="m50 7-17 29 5 9 8-4Z" fill="${edge}" stroke="${dark}" stroke-width="2"/><path d="m16 42 13-6m4 0 13 6" stroke="${gold}" stroke-width="4"/><path d="m23 43 6 14m10-14-6 14" stroke="${dark}" stroke-width="6"/><path d="m15 14 8 22m24-22-8 22" stroke="${gold}" stroke-width="1.5"/>`,
 swordshield:`<path d="m43 4 9 13-8 31-7-2-1-31Z" fill="${metal}" stroke="${dark}" stroke-width="2"/><path d="m31 44 21 5" stroke="${gold}" stroke-width="5"/><path d="m40 47-3 12" stroke="${dark}" stroke-width="6"/><path d="m20 17 16 8v20L20 57 4 45V25Z" fill="${dark}" stroke="${gold}" stroke-width="3"/><path d="m20 23 11 6v13L20 51 9 42V29Z" fill="${edge}"/><path d="M20 26v21m-8-14h16" stroke="${gold}" stroke-width="3"/>`
 };
 return `<svg xmlns="http://www.w3.org/2000/svg" class="gear-art weapon-art" viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="58" rx="24" ry="4" fill="#142b2617"/>${shapes[type]||shapes.bow}</svg>`;
}
export function itemArt(item){return item.slot==='weapon'?weaponArt(item.weaponType,item.rarity):gearArt(item.slot,item.rarity);}
