// 'use client'

import { AnimatePresence, motion } from 'framer-motion'
// import type { LucideIcon } from 'lucide-react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import CommandMenu from '../CommandMenu'
import { API_BASE_URL } from '../../config/api'
import {
  ArrowRight,
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Command,
  FileCheck2,
  Folder,
  HelpCircle,
  Layers,
  LayoutGrid,
  Loader2,
  LogOut,
  Menu,
  ReceiptText,
  Search,
  Settings,
  Settings2,
  Sparkles,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import ThemeToggle from '../theme/ThemeToggle'
// import type { ReactNode } from 'react'



const navItems = [
  { label: 'Workspaces', description: 'Your client portfolio', icon: LayoutGrid, path: '/' },
  { label: 'Projects', description: 'Scopes and timelines', icon: Folder, path: '/projects' },
  { label: 'Invoices', description: 'Milestones and payouts', icon: ReceiptText, path: '/invoices' },
  { label: 'Asset approvals', description: 'Reviews and sign-offs', icon: FileCheck2, path: '/asset-approvals' },
]

const spring = { type: 'spring', stiffness: 360, damping: 30 }

function getStoredUser() {
  const storedUser = localStorage.getItem('flexspace_user')
  if (!storedUser) return null

  try {
    return JSON.parse(storedUser)
  } catch {
    return null
  }
}

function getActiveItemFromPath(pathname) {
  const matched = navItems.slice().reverse().find(item => {
    if (item.path === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(item.path);
  });
  return matched ? matched.label : 'Workspaces';
}

export function FlexSpaceDashboardShell({ children }) {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const activeItem = getActiveItemFromPath(location.pathname)
  const [user, setUser] = useState(getStoredUser)
  const [isNotifOpen, setIsNotifOpen] = useState(false)
  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileFocused, setProfileFocused] = useState(false)
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
  const [isAccountSettingsOpen, setIsAccountSettingsOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const profileMenuRef = useRef(null)
  const profileTriggerRef = useRef(null)
  const notificationContainerRef = useRef(null)
  const notificationTriggerRef = useRef(null)

  const profileName = typeof user?.name === 'string' && user.name.trim()
    ? user.name.trim()
    : 'Workspace member'
  const profileInitials = profileName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'U'
  const profileRole = {
    StudioOwner: 'Studio owner',
    StudioMember: 'Studio member',
    Client: 'Client',
  }[user?.role] || 'Workspace member'

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === 'flexspace_user') {
        setUser(getStoredUser())
        return
      }

      if (event.key !== 'flexspace_token') return
      if (event.newValue === null) {
        localStorage.removeItem('flexspace_user')
        navigate('/login', { replace: true })
      } else if (event.newValue !== event.oldValue) {
        window.location.reload()
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [navigate])

  useEffect(() => {
    if (!isProfileMenuOpen) return

    const handlePointerDown = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) {
        setIsProfileMenuOpen(false)
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsProfileMenuOpen(false)
        profileTriggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isProfileMenuOpen])

  useEffect(() => {
    if (!isAccountSettingsOpen) return

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsAccountSettingsOpen(false)
        profileTriggerRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isAccountSettingsOpen])

  useEffect(() => {
    if (!isNotifOpen) return

    const handlePointerDown = (event) => {
      if (!notificationContainerRef.current?.contains(event.target)) {
        setIsNotifOpen(false)
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsNotifOpen(false)
        notificationTriggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isNotifOpen])

  async function handleLogout() {
    if (isLoggingOut) return
    setIsLoggingOut(true)

    let logoutError
    try {
      const token = localStorage.getItem('flexspace_token')
      if (token) {
        const controller = new AbortController()
        const timeoutId = window.setTimeout(() => controller.abort(), 8000)
        try {
          const response = await fetch(`${API_BASE_URL}/auth/logout`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          })
          const result = await response.json()
          if (!response.ok && response.status !== 401) {
            throw new Error(result.message || 'Server-side sign-out failed')
          }
        } finally {
          window.clearTimeout(timeoutId)
        }
      }
    } catch (error) {
      console.error('[Logout] Server-side token revocation could not be confirmed.', error)
      logoutError = "You've been logged out on this device."
    } finally {
      localStorage.removeItem('flexspace_token')
      localStorage.removeItem('flexspace_user')
      navigate('/login', {
        replace: true,
        state: logoutError ? { logoutError } : null,
      })
    }
  }

  return (
    <div className="dashboard-app min-h-screen bg-[#FAFAFA] text-[#111827] dark:bg-slate-950 dark:text-slate-100">
      <AnimatePresence>
        {mobileOpen && (
          <motion.button
            type="button"
            aria-label="Close navigation"
            className="fixed inset-0 z-40 bg-[#091020]/55 backdrop-blur-[2px] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      <div className="flex min-h-screen">
        <motion.aside
          aria-label="Main navigation"
          animate={{ width: collapsed ? 86 : 260 }}
          transition={spring}
          className={`fixed inset-y-0 left-0 z-50 flex shrink-0 flex-col overflow-visible border-r border-white/[0.06] bg-[#0D1527] text-white shadow-[16px_0_48px_rgba(13,21,39,0.12)] transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shadow-none ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
        >
          <div className={`flex h-[82px] shrink-0 items-center ${collapsed ? 'justify-center px-3' : 'justify-between px-6'}`}>
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#716BFF] to-[#4F46E5] shadow-[0_8px_24px_rgba(79,70,229,0.42)]">
                <Sparkles className="size-[18px] text-white" aria-hidden="true" />
              </div>
              <AnimatePresence initial={false}>
                {!collapsed && (
                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.18 }}
                    className="min-w-0"
                  >
                    <p className="text-[16px] font-semibold tracking-[-0.04em] text-white">FlexSpace</p>
                    <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#91A0BB]">Client studio</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {!collapsed && (
            <div className="mx-4 mb-6 rounded-2xl border border-white/[0.08] bg-white/[0.045] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.17em] text-[#92A0B8]">Studio workspace</span>
                <ChevronDown className="size-3.5 text-[#7786A3]" aria-hidden="true" />
              </div>
              <div className="mt-3 flex items-center gap-2.5">
                <div className="flex size-8 items-center justify-center rounded-xl bg-[#D9F2EB] text-[11px] font-bold text-[#0D7668]">AS</div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-semibold text-white">Atelier Studio</p>
                  <p className="mt-0.5 text-[10px] text-[#91A0BB]">5 active clients</p>
                </div>
                <span className="size-1.5 rounded-full bg-[#40D6B0] shadow-[0_0_10px_rgba(64,214,176,0.8)]" aria-label="Online" />
              </div>
            </div>
          )}

          <nav className="min-h-0 flex-1 overflow-y-auto px-3 pb-3" aria-label="Workspace sections">
            {!collapsed && <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6F7C95]">Workspace</p>}
            <div className="flex flex-col gap-1.5">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = activeItem === item.label
                return (
                  <Link
                    key={item.label}
                    to={item.path || '/'}
                    title={collapsed ? item.label : undefined}
                    aria-label={collapsed ? item.label : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => {
                      setMobileOpen(false)
                    }}
                    className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-[11px] text-left text-[13px] font-medium transition-colors ${collapsed ? 'justify-center' : ''} ${isActive ? 'bg-gradient-to-r from-[#4F46E5]/30 via-[#4F46E5]/15 to-transparent text-white shadow-[inset_2px_0_0_#8580FF,0_8px_20px_rgba(79,70,229,0.12)]' : 'text-[#A6B1C6] hover:bg-white/[0.055] hover:text-white'}`}
                  >
                    <Icon className={`size-[17px] shrink-0 ${isActive ? 'text-[#A8A4FF]' : 'text-[#8492AA]'}`} aria-hidden="true" />
                    <AnimatePresence initial={false}>
                      {!collapsed && (
                        <motion.span
                          initial={{ opacity: 0, x: -5 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -5 }}
                          transition={{ duration: 0.14 }}
                          className="truncate"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                    {item.label === 'Asset approvals' && !collapsed && (
                      <span className={`ml-auto rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${isActive ? 'bg-white/15 text-white' : 'bg-[#4F46E5]/20 text-[#B6B3FF]'}`}>3</span>
                    )}
                    {isActive && <span className="absolute right-0 top-1/2 size-1 -translate-y-1/2 rounded-full bg-[#B1AEFF] shadow-[0_0_9px_#818cf8]" />}
                  </Link>
                )
              })}
            </div>

            <div className="my-6 border-t border-white/[0.07]" />
            {!collapsed && <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6F7C95]">Studio</p>}
            <motion.button
              type="button"
              title={collapsed ? 'Team settings' : undefined}
              aria-label={collapsed ? 'Team settings' : undefined}
              onClick={() => navigate('/')}
              whileHover={{ x: collapsed ? 0 : 3, scale: 1.015 }}
              whileTap={{ scale: 0.98 }}
              transition={spring}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-[11px] text-left text-[13px] font-medium transition-colors ${collapsed ? 'justify-center' : ''} ${activeItem === 'Team settings' ? 'bg-gradient-to-r from-[#4F46E5]/30 via-[#4F46E5]/15 to-transparent text-white shadow-[inset_2px_0_0_#8580FF]' : 'text-[#A6B1C6] hover:bg-white/[0.055] hover:text-white'}`}
            >
              <Settings2 className="size-[17px] shrink-0 text-[#8492AA]" aria-hidden="true" />
              {!collapsed && <span>Team settings</span>}
            </motion.button>
          </nav>

          {!collapsed && (
            <div className="mx-4 mb-4 rounded-2xl border border-[#4F46E5]/20 bg-gradient-to-br from-[#1D2850]/80 to-[#17213B]/50 p-3.5">
              <div className="mb-2 flex items-center gap-2">
                <HelpCircle className="size-3.5 text-[#A7A2FF]" aria-hidden="true" />
                <span className="text-[11px] font-semibold text-white">Need a hand?</span>
              </div>
              <p className="text-[10px] leading-relaxed text-[#9AA7BF]">Your studio guide is always one click away.</p>
              <button type="button" className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#B9B6FF] transition-colors hover:text-white">
                Visit help center <ArrowRight className="size-3" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className={`border-t border-white/[0.07] p-3 ${collapsed ? 'flex justify-center' : ''}`}>
            <motion.div
              className={`group relative rounded-xl ${collapsed ? '' : 'flex items-center gap-2.5 px-2.5 py-2 hover:bg-white/[0.045]'}`}
              onFocusCapture={() => setProfileFocused(true)}
              onBlurCapture={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setProfileFocused(false)
              }}
              whileHover="expanded"
              initial="rest"
              animate={profileFocused ? 'expanded' : 'rest'}
            >
              <div className="relative flex size-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-gradient-to-br from-[#F3C6A6] to-[#C97869] text-[11px] font-bold text-[#492D32]">
                {profileInitials}
                <span className="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-[#0D1527] bg-[#45D2A6]" />
              </div>
              {!collapsed && (
                <>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-semibold text-white">{profileName}</p>
                    <p className="mt-0.5 truncate text-[10px] text-[#8592A9]">{profileRole}</p>
                  </div>
                  <motion.button
                    type="button"
                    aria-label={isLoggingOut ? 'Logging out' : 'Log out'}
                    aria-busy={isLoggingOut}
                    disabled={isLoggingOut}
                    onClick={handleLogout}
                    variants={{
                      rest: { opacity: 0, x: 10, width: 0 },
                      expanded: { opacity: 1, x: 0, width: 28 },
                    }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-lg text-[#94A0B5] hover:bg-white/10 hover:text-white focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-[#A8A4FF] disabled:cursor-wait disabled:opacity-70"
                  >
                    {isLoggingOut
                      ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                      : <LogOut className="size-3.5" aria-hidden="true" />}
                  </motion.button>
                </>
              )}
            </motion.div>
          </div>

          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            className="absolute right-0 top-[43px] z-[60] hidden size-6 translate-x-1/2 items-center justify-center rounded-full border border-[#24304A] bg-[#17223A] text-[#A3AEC2] shadow-lg transition hover:border-[#6862F1] hover:text-white lg:flex"
          >
            {collapsed ? <ChevronRight className="size-3.5" /> : <ChevronLeft className="size-3.5" />}
          </button>
        </motion.aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-[72px] shrink-0 items-center justify-between border-b border-[#E9EAF0] bg-[#FAFAFA]/90 px-4 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90 sm:px-6 lg:px-10">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((open) => !open)}
                className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#E7E8EE] bg-white text-[#4B5565] shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 lg:hidden"
              >
                {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
              </button>
              <div className="hidden items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9AA0AD] sm:flex">
                <span>Atelier Studio</span><span className="text-[#D0D3DC]">/</span><span className="text-[#4F46E5]">{activeItem}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsNotifOpen(false)
                  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))
                }}
                className="flex h-10 w-[min(43vw,350px)] cursor-pointer select-none items-center gap-2.5 rounded-xl border border-[#E8E9EF] bg-white px-3 text-left text-[12px] text-[#979DAB] shadow-[0_2px_10px_rgba(15,23,42,0.025)] transition hover:border-[#CBC9FF] hover:shadow-[0_4px_16px_rgba(79,70,229,0.08)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-600 sm:ml-5 sm:w-[300px] sm:px-3.5"
              >
                <Search className="size-4 shrink-0 text-[#818897]" aria-hidden="true" />
                <span className="hidden flex-1 truncate sm:block">Search anything...</span>
                <span className="flex-1 truncate sm:hidden">Search</span>
                <span className="hidden items-center gap-0.5 rounded-md border border-[#ECECF1] bg-[#FAFAFB] px-1.5 py-1 font-mono text-[10px] text-[#828897] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 sm:flex"><Command className="size-2.5" aria-hidden="true" /> K</span>
              </button>
            </div>

            <div className="relative flex shrink-0 items-center gap-2 sm:gap-3">
              <ThemeToggle />
              <button type="button" aria-label="Help and support" className="hidden size-9 items-center justify-center rounded-xl text-[#777F8F] transition hover:bg-white hover:text-[#4F46E5] sm:flex">
                <HelpCircle className="size-[17px]" aria-hidden="true" />
              </button>
              <div ref={notificationContainerRef} className="static sm:relative">
                <button
                  ref={notificationTriggerRef}
                  type="button"
                  aria-label={hasUnreadNotifications ? 'Notifications, 2 unread' : 'Notifications'}
                  aria-expanded={isNotifOpen}
                  onClick={() => {
                    setIsNotifOpen((open) => !open)
                    setIsProfileMenuOpen(false)
                  }}
                  className={`relative flex size-9 items-center justify-center rounded-xl border transition ${isNotifOpen ? 'border-[#D8D6FF] bg-[#F1F0FF] text-[#4F46E5] dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300' : 'border-transparent text-[#747D8D] hover:border-[#E8E9EF] hover:bg-white hover:text-[#4F46E5] dark:text-slate-400 dark:hover:border-slate-700 dark:hover:bg-slate-900 dark:hover:text-indigo-300'}`}
                >
                  <Bell className="size-[17px]" aria-hidden="true" />
                  {hasUnreadNotifications && <span className="absolute right-[7px] top-[7px] size-1.5 rounded-full border border-[#FAFAFA] bg-[#F07666]" />}
                </button>
                <AnimatePresence>
                  {isNotifOpen && (
                    <motion.div
                      role="region"
                      aria-label="Notifications"
                      initial={{ opacity: 0, y: -8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.98 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full z-50 mt-3 w-80 max-w-[calc(100vw-2rem)] origin-top-right overflow-hidden rounded-xl border border-slate-800 bg-[#0D111C] p-2 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-150"
                    >
                      <div className="flex items-center justify-between gap-3 px-3 py-2.5">
                        <div>
                          <p className="text-[13px] font-semibold text-white">Notifications</p>
                          <p className="mt-0.5 text-[10px] text-slate-400">{hasUnreadNotifications ? '2 unread updates' : "You're all caught up"}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setHasUnreadNotifications(false)}
                          disabled={!hasUnreadNotifications}
                          className="inline-flex shrink-0 items-center gap-1 text-[10px] font-medium text-slate-400 transition hover:text-indigo-300 disabled:cursor-default disabled:opacity-60"
                        >
                          <Check className="size-3" aria-hidden="true" />
                          Mark all as read
                        </button>
                      </div>
                      <div className="border-t border-slate-800 pt-1">
                        <NotificationRow
                          initials="SJ"
                          color="bg-[#2A2448] text-[#C7C4FF]"
                          title="Sarah Jenkins requested a review on Spring Launch Canvas Delivery"
                          detail="Review request · Just now"
                          isUnread={hasUnreadNotifications}
                        />
                        <NotificationRow
                          initials="AC"
                          color="bg-[#163A35] text-[#82E2CA]"
                          title="Invoice #INV-2026-08 was successfully paid by Acme Corp."
                          detail="Payment received · 10 min ago"
                          isUnread={hasUnreadNotifications}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="hidden h-7 w-px bg-[#E6E7ED] sm:block" />
              <div ref={profileMenuRef} className="relative">
                <button
                  ref={profileTriggerRef}
                  type="button"
                  aria-label={isProfileMenuOpen ? 'Close account menu' : 'Open account menu'}
                  aria-expanded={isProfileMenuOpen}
                  onClick={() => {
                    setIsProfileMenuOpen((open) => !open)
                    setIsNotifOpen(false)
                  }}
                  className="flex items-center gap-2 rounded-xl p-1 pr-0.5 transition hover:bg-white sm:pr-1.5"
                >
                  <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-[#F3C6A6] to-[#C97869] text-[10px] font-bold text-[#492D32]">{profileInitials}</span>
                  <ChevronDown className={`hidden size-3.5 text-[#969CAA] transition-transform sm:block ${isProfileMenuOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                <AnimatePresence>
                  {isProfileMenuOpen && (
                    <motion.div
                      id="profile-menu"
                      role="group"
                      aria-label="Account options"
                      initial={{ opacity: 0, y: -8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.98 }}
                      transition={{ duration: 0.12 }}
                      className="absolute right-0 top-full z-50 mt-2 w-56 origin-top-right rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-[#0D111C] animate-in fade-in slide-in-from-top-2 duration-100"
                    >
                      <div className="border-b border-slate-100 px-3 py-2.5 dark:border-slate-800">
                        <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">Signed in as {profileName}</p>
                        {user?.email && <p className="mt-1 truncate text-[10px] text-slate-400 dark:text-slate-500">{user.email}</p>}
                      </div>
                      <div className="py-1">
                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileMenuOpen(false)
                            setIsAccountSettingsOpen(true)
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Settings className="size-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                          Account Settings
                        </button>
                        <button
                          type="button"
                          disabled
                          title="Workspace switching is not available yet."
                          className="flex w-full cursor-not-allowed items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-medium text-slate-400 dark:text-slate-500"
                        >
                          <Layers className="size-4" aria-hidden="true" />
                          <span className="flex-1">Switch Workspace</span>
                          <span className="text-[9px] uppercase tracking-wide">Unavailable</span>
                        </button>
                      </div>
                      <div className="border-t border-slate-100 pt-1 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileMenuOpen(false)
                            handleLogout()
                          }}
                          disabled={isLoggingOut}
                          aria-busy={isLoggingOut}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-semibold text-red-500 transition hover:bg-red-500/10 disabled:cursor-wait disabled:opacity-70"
                        >
                          {isLoggingOut
                            ? <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                            : <LogOut className="size-4" aria-hidden="true" />}
                          {isLoggingOut ? 'Signing out…' : 'Sign Out'}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </header>

          <main className="min-w-0 flex-1 px-4 pb-10 pt-7 sm:px-6 sm:pt-8 md:px-8 lg:px-10 lg:pt-9">
            <div className="mx-auto w-full max-w-[1440px]">{children}</div>
          </main>
        </div>
      </div>

      <AnimatePresence>
        {isAccountSettingsOpen && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#101629]/45 p-4 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setIsAccountSettingsOpen(false)
                profileTriggerRef.current?.focus()
              }
            }}
          >
            <motion.section
              role="dialog"
              aria-modal="true"
              aria-labelledby="account-settings-title"
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_24px_80px_rgba(16,22,41,0.25)] dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-300">
                    <Settings className="size-4" aria-hidden="true" />
                    <h2 id="account-settings-title" className="text-sm font-semibold text-slate-900 dark:text-slate-100">Account Settings</h2>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Your current account details.</p>
                </div>
                <button
                  type="button"
                  autoFocus
                  aria-label="Close account settings"
                  onClick={() => {
                    setIsAccountSettingsOpen(false)
                    profileTriggerRef.current?.focus()
                  }}
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
              <dl className="mt-5 space-y-3 rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Name</dt>
                  <dd className="mt-1 truncate text-sm font-medium text-slate-900 dark:text-slate-100">{profileName}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Email</dt>
                  <dd className="mt-1 truncate text-sm font-medium text-slate-900 dark:text-slate-100">{user?.email || 'No email address available'}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Role</dt>
                  <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">{profileRole}</dd>
                </div>
              </dl>
              <p className="mt-4 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">Profile details are managed by your workspace administrator.</p>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>

      <CommandMenu
        onClose={() => {
          setIsNotifOpen(false)
          setMobileOpen(false)
        }}
        onNavigate={(path) => {
          setIsNotifOpen(false)
          setMobileOpen(false)
          navigate(path)
        }}
        onCreateProject={() => navigate('/dashboard', { state: { openProjectScope: true } })}
        onSignOut={handleLogout}
      />
    </div>
  )
}

function NotificationRow({ initials, color, title, detail, isUnread }) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg px-3 py-3 transition hover:bg-white/[0.04]">
      <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${color}`}>{initials}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] leading-relaxed text-slate-200">{title}</p>
        <p className="mt-1 text-[10px] text-slate-500">{detail}</p>
      </div>
      {isUnread && <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-indigo-400" aria-label="Unread" />}
    </div>
  )
}
