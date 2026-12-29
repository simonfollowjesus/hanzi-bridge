/* Original picture cards for the HSK 1 "Grandpa's Restaurant" words. viewBox 0 0 100 100, flat style, fixed colours
   (they sit on their own light tile, so they read the same in light and dark mode). */
window.PICS = {
  // 爷爷: grandpa with grey hair, glasses and moustache, in a chef's apron
  grandpa: `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M16 100c2-22 16-32 34-32s32 10 34 32z" fill="#4f78b8"/><path d="M36 70h28l-4 30H40z" fill="#fff"/><path d="M40 70l10 8 10-8" fill="none" stroke="#d9d9d9" stroke-width="2"/>
    <circle cx="50" cy="44" r="22" fill="#f2c7a0"/><path d="M28 44c-2-12 2-22 8-24-2 6-2 12 0 18zM72 44c2-12-2-22-8-24 2 6 2 12 0 18z" fill="#d6d6d6"/><path d="M36 22c6-5 22-5 28 0-8-2-20-2-28 0z" fill="#d6d6d6"/>
    <circle cx="41" cy="44" r="6.5" fill="#fff" fill-opacity=".5" stroke="#3a2f28" stroke-width="2.2"/><circle cx="59" cy="44" r="6.5" fill="#fff" fill-opacity=".5" stroke="#3a2f28" stroke-width="2.2"/><path d="M47.5 44h5" stroke="#3a2f28" stroke-width="2.2"/>
    <circle cx="41" cy="44" r="1.8" fill="#3a2f28"/><circle cx="59" cy="44" r="1.8" fill="#3a2f28"/><path d="M35 35l10-1M55 34l10 1" stroke="#bdbdbd" stroke-width="3" stroke-linecap="round"/>
    <path d="M40 55c4-4 8-4 10-1 2-3 6-3 10 1-5 2-8 1-10-1-2 2-5 3-10 1z" fill="#e6e6e6" stroke="#bdbdbd"/><path d="M45 60q5 4 10 0" fill="none" stroke="#a5523c" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="33" cy="52" rx="4" ry="2.5" fill="#f09a90" opacity=".6"/><ellipse cx="67" cy="52" rx="4" ry="2.5" fill="#f09a90" opacity=".6"/></svg>`,
  // 饭店: a small Chinatown restaurant with lanterns and a bowl-and-chopsticks sign
  restaurant: `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="14" y="40" width="72" height="54" fill="#f6e3c4"/><path d="M6 42L18 22h64l12 20z" fill="#d93a2b"/><path d="M6 42h88" stroke="#a82618" stroke-width="3"/>
    <g fill="#fff">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${14 + i * 12} 44h12v6a6 6 0 0 1-12 0z" fill="${i % 2 ? "#fff" : "#2f9a6e"}"/>`).join("")}</g>
    <rect x="30" y="58" width="40" height="18" rx="3" fill="#7a4a24"/><path d="M40 66a9 5 0 0 1 20 0z" fill="#fff"/><path d="M37 66h26a13 8 0 0 1-26 0z" fill="#4f9bd8"/><path d="M56 57l8 10M60 57l6 10" stroke="#f2ad2e" stroke-width="2.2" stroke-linecap="round"/>
    <rect x="42" y="78" width="16" height="16" fill="#7a4a24"/><rect x="20" y="62" width="8" height="12" fill="#bfe6ff"/><rect x="72" y="62" width="8" height="12" fill="#bfe6ff"/>
    ${[18, 82].map(x => `<path d="M${x} 50v4" stroke="#7a4a24" stroke-width="1.5"/><ellipse cx="${x}" cy="60" rx="6" ry="7" fill="#e8402f"/><rect x="${x - 3}" y="52" width="6" height="2" fill="#f2ad2e"/><rect x="${x - 3}" y="66" width="6" height="2" fill="#f2ad2e"/>`).join("")}</svg>`,
  // 菜: a plate of stir-fried greens with carrot slices and chopsticks
  dish: `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="62" rx="42" ry="22" fill="#fff" stroke="#cfd8dc" stroke-width="3"/><ellipse cx="50" cy="60" rx="30" ry="14" fill="#eef3f5"/>
    <g fill="#3fa86b" stroke="#2f7d4f" stroke-width="1.5"><path d="M30 60c4-12 14-14 18-6-6 2-12 6-18 6z"/><path d="M46 62c2-14 14-18 20-8-8 2-14 6-20 8z"/><path d="M58 60c6-10 16-8 16 0-6 0-10 1-16 0z"/><path d="M36 66c8-6 16-4 18 2-6 0-12 0-18-2z"/></g>
    <g fill="#f08a3a" stroke="#c96a20" stroke-width="1"><circle cx="40" cy="58" r="3.5"/><circle cx="60" cy="66" r="3.5"/><circle cx="52" cy="56" r="3"/></g>
    <path d="M62 20L82 50M70 16L86 48" stroke="#a86d36" stroke-width="4" stroke-linecap="round"/>
    <path d="M42 38q-3-6 0-12M52 36q-3-6 0-12" fill="none" stroke="#b0bec5" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  // 写: a hand-held pencil writing a line on lined paper
  write: `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="12" y="18" width="60" height="74" rx="4" fill="#fff" stroke="#cfd8dc" stroke-width="2.5"/><path d="M20 34h44M20 46h44M20 58h44M20 70h44" stroke="#bfe0f2" stroke-width="2"/>
    <path d="M22 44c4-6 6 4 10-2s6 4 10-2 6 4 10-2" fill="none" stroke="#2b3a42" stroke-width="2.5" stroke-linecap="round"/>
    <g transform="rotate(40 66 52)"><rect x="60" y="14" width="12" height="52" rx="2" fill="#f2ad2e"/><rect x="60" y="14" width="12" height="7" fill="#e8908a"/><path d="M60 66l6 12 6-12z" fill="#f6d9b0"/><path d="M64.5 74l1.5 4 1.5-4z" fill="#2b3a42"/></g>
    <path d="M70 66c8 2 14 10 12 22-8 2-16-2-18-10z" fill="#f2c7a0"/></svg>`,
  // 汉字: a character written in a red 田字格 practice square
  hanzi: `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="12" y="12" width="76" height="76" fill="#fff" stroke="#d93a2b" stroke-width="3"/><path d="M50 12v76M12 50h76" stroke="#d93a2b" stroke-width="1.5" stroke-dasharray="4 4"/>
    <path d="M12 12l76 76M88 12L12 88" stroke="#d93a2b" stroke-width="1" stroke-dasharray="3 5" opacity=".6"/>
    <text x="50" y="72" text-anchor="middle" font-family="Noto Sans SC, PingFang SC, sans-serif" font-weight="700" font-size="58" fill="#1c2a30">中</text></svg>`,
  // 手机: a mobile phone with a chat on the screen
  phone: `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="28" y="8" width="44" height="84" rx="8" fill="#2b3a42"/><rect x="32" y="16" width="36" height="64" rx="3" fill="#bfe6ff"/>
    <rect x="36" y="22" width="22" height="9" rx="4" fill="#fff"/><rect x="42" y="36" width="22" height="9" rx="4" fill="#43c7a1"/><rect x="36" y="50" width="18" height="9" rx="4" fill="#fff"/>
    <circle cx="50" cy="86" r="3" fill="#566b72"/><rect x="44" y="11" width="12" height="2" rx="1" fill="#566b72"/></svg>`,
  // 高兴: a happy child jumping with arms up
  happy: `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 56l-22-22M50 56l22-22" stroke="#f2c7a0" stroke-width="7" stroke-linecap="round"/><path d="M34 60c0-8 32-8 32 0l-4 22H38z" fill="#e8402f"/>
    <path d="M42 82l-6 12M58 82l6 12" stroke="#2b3a42" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="38" r="17" fill="#f2c7a0"/><path d="M34 34c0-14 32-14 32 0-6-6-26-6-32 0z" fill="#3a2a20"/>
    <path d="M42 37q3-4 6 0M52 37q3-4 6 0" fill="none" stroke="#2b3a42" stroke-width="2.2" stroke-linecap="round"/><path d="M43 44q7 8 14 0z" fill="#a5523c"/>
    <ellipse cx="39" cy="43" rx="3" ry="2" fill="#f09a90"/><ellipse cx="61" cy="43" rx="3" ry="2" fill="#f09a90"/>
    <g fill="#f2ad2e"><path d="M16 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M84 18l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/></g></svg>`,
  // 帮忙: a child on a ledge takes a friend's hand and pulls them up
  help: `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M0 58h56v42H0z" fill="#c8b393"/><path d="M0 58h56" stroke="#3fa86b" stroke-width="5" stroke-linecap="round"/><path d="M8 72h10M30 84h14M14 92h8" stroke="#a8936f" stroke-width="2.5" stroke-linecap="round"/><path d="M56 97h44v3H56z" fill="#3fa86b"/>
    <path d="M22 44l-3 13M30 44l4 13" stroke="#2b3a42" stroke-width="6" stroke-linecap="round"/><rect x="16" y="24" width="18" height="22" rx="7" fill="#2f9a6e"/>
    <path d="M19 29l-6 10" stroke="#f2c7a0" stroke-width="5" stroke-linecap="round"/><path d="M31 29l22 20" stroke="#f2c7a0" stroke-width="5" stroke-linecap="round"/>
    <circle cx="26" cy="14" r="10" fill="#f2c7a0"/><path d="M16 12c0-10 20-10 20 0-5-4-15-4-20 0z" fill="#3a2a20"/><circle cx="28" cy="14" r="1.5" fill="#2b3a42"/><circle cx="33" cy="14" r="1.5" fill="#2b3a42"/><path d="M28 19q3 2.5 6 0" fill="none" stroke="#a5523c" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M74 86l-3 11M82 86l3 11" stroke="#2b3a42" stroke-width="6" stroke-linecap="round"/><rect x="69" y="66" width="18" height="22" rx="7" fill="#f08a3a"/>
    <path d="M72 70l-18-20" stroke="#f2c7a0" stroke-width="5" stroke-linecap="round"/><path d="M71 76l-11-16" stroke="#f2c7a0" stroke-width="5" stroke-linecap="round"/><circle cx="59.5" cy="59.5" r="3" fill="#f2c7a0"/>
    <circle cx="80" cy="56" r="10" fill="#f2c7a0"/><path d="M70 54c0-10 20-10 20 0-5-4-15-4-20 0z" fill="#7a4a24"/><circle cx="75" cy="55" r="1.5" fill="#2b3a42"/><circle cx="80" cy="55" r="1.5" fill="#2b3a42"/><path d="M75 61q3 2 6 0" fill="none" stroke="#a5523c" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="53" cy="49" r="5.5" fill="#f2c7a0" stroke="#d9a47c" stroke-width="1.5"/>
    <path d="M45 40l-3-4M50 37v-5M55 40l3-4" stroke="#f2ad2e" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M88 26c-2-4-8-2-6 2l6 6 6-6c2-4-4-6-6-2z" fill="#e8402f"/></svg>`
};
