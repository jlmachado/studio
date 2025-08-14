
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2 text-primary", className)}>
       <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-rabbit"><path d="M13 16a3 3 0 0 1-3-3 3 3 0 0 1 3-3"/><path d="M15.89 9.32a3 3 0 0 1 .53 4.29"/><path d="M10 16V10a2 2 0 0 1 4 0v6"/><path d="M10 13h4"/><path d="M22 13.15c0-3.8-1.7-5.48-3.3-6.57a.9.9 0 0 0-1.18.22 3.5 3.5 0 0 0-1.12 2.9v4.2c0 1.1-.9 2-2 2h-1.4c-.6 0-1.2.3-1.6.8-.4.5-.6 1.2-.6 1.8 0 1.7 1.3 3 3 3h.2a3 3 0 0 0 3-3v-3.72"/><path d="M6 12a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2Z"/></svg>
      <span className="font-headline text-2xl font-bold tracking-wider">
        Bet-loteria
      </span>
    </div>
  );
}
