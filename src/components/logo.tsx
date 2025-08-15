
import { cn } from "@/lib/utils";
import Image from 'next/image';

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center", className)}>
      <Image 
        src="https://storage.googleapis.com/monorepo-source-images/d8959957-4589-4c8d-a262-6323a633282b/a658444a-a035-432d-93d3-3c915f719b22.png" 
        alt="Bet Loteria Logo"
        width={160} 
        height={40}
        className="object-contain"
        priority
      />
    </div>
  );
}
