// components/NavLink.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';

interface NavLinkProps {
  href: string;
  children: ReactNode;
  activeIcon: ReactNode;
  baseIcon: ReactNode;
}

const NavLink = ({ href, children, activeIcon, baseIcon }: NavLinkProps) => {
  const pathname = usePathname();
  
  const isActive = pathname === href || (href !== '/' && pathname.startsWith(href));

  return (
    <Link 
      href={href} 
      className={`flex items-center gap-2`}
    >
      {isActive ? activeIcon : baseIcon}
      {/* <span className={isActive ? 'font-bold' : 'font-normal'}>
        {children}
      </span> */}
    </Link>
  );
}

export default NavLink;