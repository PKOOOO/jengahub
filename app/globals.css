@import url('https://api.fontshare.com/v2/css?f[]=clash-display@400,500,600,700&f[]=satoshi@300,400,500,700&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

* { box-sizing: border-box; }
html, body { background: #060608; color: #ede9ff; -webkit-font-smoothing: antialiased; }

::-webkit-scrollbar { width: 3px; height: 3px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 99px; }

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes pulseDot {
  0%,100% { opacity:0.3; transform:scale(0.7); }
  50%     { opacity:1;   transform:scale(1); }
}
@keyframes holoScan {
  0%   { transform: translateY(-100%); }
  100% { transform: translateY(500%); }
}
@keyframes glowPulse {
  0%,100% { box-shadow: 0 0 16px rgba(136,117,255,0.25); }
  50%     { box-shadow: 0 0 40px rgba(136,117,255,0.55); }
}

.animate-fade-up   { animation: fadeUp .35s ease both; }
.animate-fade-up-1 { animation: fadeUp .35s  .07s ease both; }
.animate-fade-up-2 { animation: fadeUp .35s  .14s ease both; }
.animate-fade-up-3 { animation: fadeUp .35s  .21s ease both; }
.animate-fade-up-4 { animation: fadeUp .35s  .28s ease both; }
.animate-glow      { animation: glowPulse 3s ease infinite; }

.holo-scanline {
  position:absolute; left:0; right:0; height:2px;
  background: linear-gradient(90deg, transparent, #00cba9, transparent);
  animation: holoScan 3s linear infinite;
  opacity: 0.5;
}

/* Clerk overrides */
.cl-card { background:#0e0e14 !important; border:1px solid rgba(255,255,255,0.09) !important; border-radius:20px !important; }
.cl-headerTitle { color:#ede9ff !important; }
.cl-formButtonPrimary { background:#8875ff !important; }
.cl-footerActionLink { color:#8875ff !important; }
.cl-formFieldInput { background:#16161f !important; border-color:rgba(255,255,255,0.09) !important; color:#ede9ff !important; }
.cl-socialButtonsBlockButton { background:#16161f !important; border-color:rgba(255,255,255,0.09) !important; color:#ede9ff !important; }
