import { SignUp } from "@clerk/nextjs";
export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-[#060608] flex items-center justify-center">
      <div className="absolute inset-0" style={{backgroundImage:"linear-gradient(rgba(255,255,255,0.015) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.015) 1px,transparent 1px)",backgroundSize:"48px 48px"}} />
      <div className="relative z-10 flex flex-col items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#8875ff] rounded-xl flex items-center justify-center text-xl animate-glow">🧱</div>
          <div>
            <div className="font-bold text-[#ede9ff]" style={{fontFamily:"'Clash Display',sans-serif"}}>Jenga Hub</div>
            <div className="text-[9px] text-[#6e6a8a] uppercase tracking-widest">AI Education</div>
          </div>
        </div>
        <SignUp />
      </div>
    </div>
  );
}
