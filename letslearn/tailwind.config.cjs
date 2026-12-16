/** Tailwind is compiled once by `npm run build:app` into assets/app.css. */
module.exports = {
  content: ['./src/**/*.{js,jsx}', './index.template.html'],
  theme: { extend: {
    colors: {
      bg:'var(--bg)', surface:'var(--surface)', surface2:'var(--surface2)', overlay:'var(--overlay)',
      ink:'var(--text)', mut:'var(--muted)', line:'var(--line)', line2:'var(--line2)',
      violet:'#7C5CFF', cyan:'#22D3EE', magenta:'#D946EF', mint:'#2FD48A', amber:'#FFB020',
      coral:'#FF5470', sky:'#38BDF8', lime:'#A3E635'
    },
    fontFamily: { display:['"Space Grotesk"','sans-serif'], sans:['Inter','sans-serif'], mono:['"JetBrains Mono"','monospace'] },
    boxShadow: { soft:'var(--shadow)', glow:'0 0 24px -4px rgba(124,92,255,.55)', glowc:'0 0 22px -6px rgba(34,211,238,.5)' }
  } },
};
