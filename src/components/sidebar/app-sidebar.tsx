'use client'

import * as React from 'react'
import { Link, useRouterState } from '@tanstack/react-router'

import { NavUser } from '@/components/nav-user'
import { TeamSwitcher } from '@/components/team-switcher'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from '@/components/ui/sidebar'
import { CoffeeIcon, PlaneLandingIcon, UtensilsCrossedIcon } from 'lucide-react'
import { useHeldOrders } from '@/lib/held-orders'

const data = {
  user: {
    name: 'Dimas Satrio',
    email: 'cashier@7bcoffee.com',
    avatar: '/avatars/shadcn.jpg',
  },
  teams: [
    {
      name: '7B Coffee POS',
      logo: <CoffeeIcon />,
    },
  ],
  navMain: [
    { title: 'Cashier Catalog', to: '/', icon: UtensilsCrossedIcon },
    { title: 'Pending Payment', to: '/pending-payment', icon: PlaneLandingIcon },
    // { title: 'Table Orders', to: '/table-orders', icon: ShoppingBagIcon },
    // {
    //   title: 'Transaction History',
    //   to: '/transaction-history',
    //   icon: ReceiptIcon,
    // },
    // { title: 'Product Catalog', to: '/product-catalog', icon: TagIcon },
    // { title: 'Settings', to: '/settings', icon: SettingsIcon },
  ] as const,
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const pendingCount = useHeldOrders().length

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>

      {/* Divider: header | menu */}
      <SidebarSeparator />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarMenu>
            {data.navMain.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  tooltip={item.title}
                  isActive={pathname === item.to}
                >
                  <Link to={item.to}>
                    <item.icon />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
                {item.to === '/pending-payment' && pendingCount > 0 ? (
                  <SidebarMenuBadge>{pendingCount}</SidebarMenuBadge>
                ) : null}
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      {/* Divider: menu | user */}
      <SidebarSeparator />

      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
