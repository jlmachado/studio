
'use client';

import { cn } from "@/lib/utils";
import { getLogo } from "@/lib/data";
import Image from 'next/image';
import { useEffect, useState } from "react";

export function Logo({ className }: { className?: string }) {
  const [logoUrl, setLogoUrl] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getLogo().then(url => {
      setLogoUrl(url);
      setIsLoading(false);
    });
  }, []);

  if (isLoading) {
    // You can return a placeholder or skeleton here
    return <div className={cn("w-[160px] h-[40px] bg-muted rounded", className)}></div>;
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
