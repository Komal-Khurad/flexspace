import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  FileCheck2,
  Folder,
  LayoutGrid,
  LogOut,
  Plus,
  ReceiptText,
  Search,
} from 'lucide-react'

const commandGroups = [
  {
    title: 'Navigation',
    items: [
      { id: 'workspaces', label: 'Go to Workspaces', description: 'Open your studio overview', icon: LayoutGrid, path: '/dashboard' },
      { id: 'invoices', label: 'View Invoices', description: 'Review billing and payments', icon: ReceiptText, path: '/invoices' },
      { id: 'asset-approvals', label: 'Open Asset Approvals', description: 'Review feedback and deliverables', icon: FileCheck2, path: '/asset-approvals' },
    ],
  },
  {
    title: 'Projects',
    items: [
      { id: 'nexus-project', label: 'Nexus Design Retainer', description: 'Find this project in your portfolio', icon: Folder, search: 'Nexus Design Retainer' },
      { id: 'vortex-project', label: 'Vortex Checkout Flow', description: 'Find this project in your portfolio', icon: Folder, search: 'Vortex Checkout Flow' },
      { id: 'acme-project', label: 'Acme Brand Style Guide', description: 'Find this project in your portfolio', icon: Folder, search: 'Acme Brand Style Guide' },
    ],
  },
  {
    title: 'Actions',
    items: [
      { id: 'create-project', label: 'Create New Project Scope', description: 'Start a new client engagement', icon: Plus, action: 'create-project' },
      { id: 'sign-out', label: 'Sign Out', description: 'End your current session', icon: LogOut, action: 'sign-out' },
    ],
  },
]

export default function CommandMenu({ onClose, onNavigate, onCreateProject, onSignOut }) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const searchInputRef = useRef(null)

  const filteredGroups = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return commandGroups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => `${group.title} ${item.label} ${item.description}`.toLowerCase().includes(query)),
      }))
      .filter((group) => group.items.length > 0)
  }, [searchQuery])
  const filteredCommands = useMemo(
    () => filteredGroups.flatMap((group) => group.items),
    [filteredGroups],
  )

  function closeMenu() {
    setIsOpen(false)
    setSearchQuery('')
    setActiveIndex(0)
    onClose?.()
  }

  function runCommand(command) {
    closeMenu()
    if (command.path) {
      onNavigate?.(command.path)
    } else if (command.search) {
      onNavigate?.(`/projects?search=${encodeURIComponent(command.search)}`)
    } else if (command.action === 'create-project') {
      onCreateProject?.()
    } else if (command.action === 'sign-out') {
      onSignOut?.()
    }
  }

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        if (event.repeat) return
        setSearchQuery('')
        setActiveIndex(0)
        if (isOpen) {
          setIsOpen(false)
          onClose?.()
        } else {
          setIsOpen(true)
        }
        return
      }

      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false)
        setSearchQuery('')
        setActiveIndex(0)
        onClose?.()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  useEffect(() => {
    if (isOpen) searchInputRef.current?.focus()
  }, [isOpen])

  function handleSearchKeyDown(event) {
    if (event.key === 'ArrowDown' && filteredCommands.length > 0) {
      event.preventDefault()
      setActiveIndex((index) => (index + 1) % filteredCommands.length)
    } else if (event.key === 'ArrowUp' && filteredCommands.length > 0) {
      event.preventDefault()
      setActiveIndex((index) => (index - 1 + filteredCommands.length) % filteredCommands.length)
    } else if (event.key === 'Enter' && filteredCommands[activeIndex]) {
      event.preventDefault()
      runCommand(filteredCommands[activeIndex])
    }
  }

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="command-menu-backdrop"
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#070A13]/70 p-4 pt-[15vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeMenu()
          }}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label="Command menu"
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-800 bg-[#0D111C] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-slate-800 px-4">
              <Search className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
              <input
                ref={searchInputRef}
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value)
                  setActiveIndex(0)
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Type a command or search projects..."
                aria-label="Search commands"
                aria-controls="command-results"
                aria-activedescendant={filteredCommands[activeIndex] ? `command-${filteredCommands[activeIndex].id}` : undefined}
                className="h-14 min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
              />
              <kbd className="rounded-md border border-slate-700 px-1.5 py-1 font-mono text-[10px] text-slate-400">ESC</kbd>
            </div>

            <div id="command-results" role="listbox" aria-label="Command results" className="max-h-[min(60vh,28rem)] overflow-y-auto p-3">
              {filteredGroups.length > 0 ? (
                filteredGroups.map((group) => (
                  <div key={group.title} role="group" aria-label={group.title} className="mb-3 last:mb-0">
                    <p className="px-4 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{group.title}</p>
                    {group.items.map((command) => {
                      const index = filteredCommands.findIndex((item) => item.id === command.id)
                      const Icon = command.icon
                      const isActive = index === activeIndex

                      return (
                        <button
                          key={command.id}
                          id={`command-${command.id}`}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(index)}
                          onClick={() => runCommand(command)}
                          className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-left transition ${isActive ? 'bg-[#4F46E5]/10 text-white' : 'text-slate-300 hover:bg-[#4F46E5]/10 hover:text-white'}`}
                        >
                          <Icon className={`size-4 shrink-0 ${isActive ? 'text-indigo-300' : 'text-slate-400'}`} aria-hidden="true" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium">{command.label}</span>
                            <span className="mt-0.5 block truncate text-[11px] text-slate-500">{command.description}</span>
                          </span>
                          {isActive && <ArrowRight className="size-3.5 text-indigo-300" aria-hidden="true" />}
                        </button>
                      )
                    })}
                  </div>
                ))
              ) : (
                <p className="px-4 py-8 text-center text-sm text-slate-400">No matching commands found.</p>
              )}
            </div>
            <div className="flex items-center justify-between border-t border-slate-800 px-4 py-2.5 text-[10px] text-slate-500">
              <span>FlexSpace command menu</span>
              <span>↑↓ to navigate · Enter to select</span>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
