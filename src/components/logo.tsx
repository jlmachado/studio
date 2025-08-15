
'use client';

import { cn } from "@/lib/utils";
import { getLogo } from "@/lib/data";
import Image from 'next/image';
import { useEffect, useState } from "react";
import { Skeleton } from "./ui/skeleton";

export function Logo({ className }: { className?: string }) {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchLogo() {
      try {
        const url = await getLogo();
        if (url) {
          setLogoUrl(url);
        }
      } catch (err) {
        console.error("Failed to load logo:", err);
        // It's okay if it fails, we'll fall back to text.
      } finally {
        setIsLoading(false);
      }
    }
    fetchLogo();
  }, []);

  if (isLoading) {
    return <Skeleton className={cn("w-[160px] h-[40px]", className)} />;
  }
  
  if (!logoUrl) {
    return (
        <div className={cn("flex items-center text-lg font-bold", className)}>
            Bet Loteria
        </div>
    );
  }


  return (
    <div className={cn("flex items-center", className)}>
      <Image 
        src={logoUrl}
        alt="Bet Loteria Logo"
        width={160} 
        height={40}
        className="object-contain"
        priority
      />
    </div>
  );
}
