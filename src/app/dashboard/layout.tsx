
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  SidebarInset,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  LayoutDashboard,
  Ticket,
  PlusCircle,
  Shield,
  LogOut,
  Wallet,
  DollarSign,
  History,
  ArrowRightLeft,
  FileOutput
} from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { User } from '@/lib/types';
import { useEffect, useState } from 'react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, [pathname]); // Re-check on route change if balance was updated

  const menuItems = [
    {
      href: '/dashboard',
      label: 'Painel',
      icon: LayoutDashboard,
    },
    {
        href: '/dashboard/new-bet',
        label: 'Nova Aposta',
        icon: PlusCircle,
    },
    {
        href: '/dashboard/add-balance',
        label: 'Adicionar Saldo',
        icon: DollarSign,
    },
    {
        href: '/dashboard/history',
        label: 'Financeiro',
        icon: ArrowRightLeft,
    },
    {
      href: '/dashboard/my-bets',
      label: 'Minhas Apostas',
      icon: Ticket,
    },
  ];

  if (user?.role === 'admin') {
    menuItems.push({
      href: '/admin',
      label: 'Painel Admin',
      icon: Shield,
    });
  }
  
  if (user?.role === 'discharge') {
    menuItems.splice(0, menuItems.length, {
      href: '/descarga',
      label: 'Apostas Descarregadas',
      icon: FileOutput,
    });
  }


  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="group-data-[collapsible=icon]:hidden">
            <Logo />
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.label}>
                <Link href={item.href}>
                  <SidebarMenuButton
                    isActive={pathname === item.href}
                    tooltip={{ children: item.label }}
                  >
                    <item.icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="mt-auto">
          <Separator className="my-2" />
          <div className="flex items-center gap-3 p-2 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:justify-center">
            <Avatar>
              <AvatarImage src={`https://placehold.co/40x40.png`} />
              <AvatarFallback>{user?.name?.[0].toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col group-data-[collapsible=icon]:hidden">
              <span className="text-sm font-semibold">{user?.name}</span>
              <span className="text-xs text-muted-foreground">{user?.email}</span>
            </div>
          </div>
          <Link href="/" onClick={() => sessionStorage.removeItem('user')}>
             <SidebarMenuButton tooltip={{ children: 'Sair' }}>
                <LogOut className="h-5 w-5" />
                <span>Sair</span>
            </SidebarMenuButton>
          </Link>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm sm:justify-end">
            <SidebarTrigger className="sm:hidden"/>
             {user && (
                 <div className="flex items-center gap-2 rounded-md border p-2">
                    <Wallet className="h-5 w-5 text-primary" />
                      <div className="flex flex-col">
                         <span className='text-sm text-muted-foreground'>{user.role === 'discharge' ? 'Saldo da Banca' : user.role === 'cambista' ? 'Saldo Comissão' : 'Saldo'}</span>
                         <span className="font-bold text-base text-primary leading-none">
                            {(user.balance ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                         </span>
                      </div>
                </div>
            )}
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
