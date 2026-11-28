import React, { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowUpRight,
  Check,
  CheckCheck,
  MessageCircle,
  MousePointer2,
  Plus,
  Sparkles,
} from "lucide-react"

const INITIAL_THREADS = [
  {
    id: 1,
    x: 68,
    y: 35,
    reviewer: "Maya Chen",
    initials: "MC",
    timestamp: "Today, 10:24 AM",
    comment: "Could we give the campaign title a little more breathing room?",
    resolved: false,
  },
  {
    id: 2,
    x: 29,
    y: 72,
    reviewer: "Jordan Lee",
    initials: "JL",
    timestamp: "Today, 9:42 AM",
    comment: "Love the color direction. Can we align the CTA with this edge?",
    resolved: false,
  },
]

const clampPercent = (value) => Math.min(96, Math.max(4, value))

export default function AssetApprovals() {
  const [threads, setThreads] = useState(INITIAL_THREADS)
  const [selectedThreadId, setSelectedThreadId] = useState(1)
  const [drafts, setDrafts] = useState({})
  const openCount = threads.filter((thread) => !thread.resolved).length

  const addThreadAt = (x, y) => {
    const id = Math.max(0, ...threads.map((thread) => thread.id)) + 1
    const newThread = {
      id,
      x: clampPercent(x),
      y: clampPercent(y),
      reviewer: "You",
      initials: "YO",
      timestamp: "Just now",
      comment: "",
      resolved: false,
    }

    setThreads((current) => [...current, newThread])
    setDrafts((current) => ({ ...current, [id]: "" }))
    setSelectedThreadId(id)
  }

  const handleCanvasClick = (event) => {
    if (event.target.closest(".approval-pin")) return

    const bounds = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - bounds.left) / bounds.width) * 100
    const y = ((event.clientY - bounds.top) / bounds.height) * 100
    addThreadAt(x, y)
  }

  const updateDraft = (id, value) => {
    setDrafts((current) => ({ ...current, [id]: value }))
  }

  const postFeedback = (id) => {
    const comment = (drafts[id] || "").trim()
    if (!comment) return

    setThreads((current) =>
      current.map((thread) =>
        thread.id === id ? { ...thread, comment } : thread,
      ),
    )
    setDrafts((current) => {
      const next = { ...current }
      delete next[id]
      return next
    })
  }

  const resolvePin = (id) => {
    setThreads((current) => current.filter((thread) => thread.id !== id))
    if (selectedThreadId === id) {
      const remaining = threads.filter((thread) => thread.id !== id)
      if (remaining.length > 0) {
        setSelectedThreadId(remaining[0].id)
      } else {
        setSelectedThreadId(null)
      }
    }
  }

  return (
    <div className="asset-approval-board">
      <style>{`
        .asset-approval-board,
        .asset-approval-board * { box-sizing: border-box; }
        .asset-approval-board {
          --board-ink: #0D1527;
          --board-indigo: #4F46E5;
          --board-muted: #70788c;
          --board-line: #e8e9ef;
          --board-lilac: #eeedff;
          min-height: 100vh;
          padding: 28px clamp(18px, 4vw, 56px) 48px;
          background: #FAFAFA;
          color: var(--board-ink);
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .asset-approval-board button,
        .asset-approval-board textarea { font: inherit; }
        .asset-approval-board button { color: inherit; }
        .approval-shell { width: min(100%, 1440px); margin: 0 auto; }
        .approval-topbar {
          display: flex; align-items: center; justify-content: space-between;
          min-height: 54px; padding-bottom: 20px; border-bottom: 1px solid var(--board-line);
        }
        .approval-brand { display: flex; align-items: center; gap: 11px; color: var(--board-ink); text-decoration: none; }
        .approval-brand-mark {
          display: grid; place-items: center; width: 34px; height: 34px; border-radius: 11px;
          background: var(--board-ink); color: #fff; font-size: 15px; font-weight: 800; letter-spacing: -0.08em;
        }
        .approval-brand-name { font-size: 15px; font-weight: 750; letter-spacing: -0.04em; }
        .approval-brand-divider { width: 1px; height: 21px; margin: 0 3px; background: var(--board-line); }
        .approval-brand-context { color: var(--board-muted); font-size: 12px; font-weight: 550; }
        .approval-topbar-right { display: flex; align-items: center; gap: 14px; color: var(--board-muted); font-size: 12px; }
        .approval-online { display: flex; align-items: center; gap: 7px; }
        .approval-online-dot { width: 7px; height: 7px; border-radius: 50%; background: #4F46E5; box-shadow: 0 0 0 3px #eeedff; }
        .approval-avatar-stack { display: flex; padding-left: 7px; }
        .approval-avatar-stack span {
          display: grid; place-items: center; width: 28px; height: 28px; margin-left: -7px;
          border: 2px solid #FAFAFA; border-radius: 50%; background: #e5e6fc; color: var(--board-ink);
          font-size: 9px; font-weight: 750;
        }
        .approval-avatar-stack span:last-child { background: var(--board-ink); color: #fff; }
        .approval-intro { display: flex; align-items: end; justify-content: space-between; gap: 22px; padding: 30px 0 25px; }
        .approval-eyebrow { margin: 0 0 9px; color: var(--board-indigo); font-size: 10px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
        .approval-intro h1 { margin: 0; font-size: clamp(28px, 4vw, 38px); line-height: 1.05; letter-spacing: -.055em; }
        .approval-intro p { margin: 9px 0 0; color: var(--board-muted); font-size: 13px; }
        .approval-project-pill {
          display: inline-flex; align-items: center; gap: 8px; padding: 10px 13px; border: 1px solid var(--board-line);
          border-radius: 999px; background: #fff; color: var(--board-ink); font-size: 11px; font-weight: 650; white-space: nowrap;
        }
        .approval-project-pill svg { color: var(--board-indigo); }
        .approval-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; align-items: start; }
        @media (min-width: 1024px) {
          .approval-grid { grid-template-columns: repeat(12, minmax(0, 1fr)); }
          .approval-canvas-column { grid-column: span 8 / span 8; }
          .approval-sidebar { grid-column: span 4 / span 4; }
        }
        .approval-surface { min-width: 0; border: 1px solid var(--board-line); border-radius: 19px; background: #fff; box-shadow: 0 8px 28px rgba(13, 21, 39, .035); }
        .approval-canvas-card { padding: 19px; }
        .approval-surface-heading { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 13px; }
        .approval-surface-heading h2 { margin: 0; font-size: 16px; letter-spacing: -.035em; }
        .approval-surface-heading .approval-eyebrow { margin-bottom: 5px; font-size: 9px; }
        .approval-heading-actions { display: flex; align-items: center; gap: 8px; }
        .approval-revision { padding: 7px 9px; border-radius: 8px; background: #f5f5fa; color: #626b7f; font-size: 10px; font-weight: 650; }
        .approval-icon-button {
          display: grid; place-items: center; width: 34px; height: 34px; border: 1px solid var(--board-line);
          border-radius: 10px; background: #fff; cursor: pointer; transition: .18s ease;
        }
        .approval-icon-button:hover { border-color: var(--board-indigo); color: var(--board-indigo); }
        .approval-instruction { display: flex; align-items: center; gap: 7px; margin: 0 0 10px; color: var(--board-muted); font-size: 11px; }
        .approval-instruction svg { color: var(--board-indigo); }
        .approval-artwork-stage {
          position: relative; display: grid; place-items: center; min-height: 440px; overflow: hidden;
          border: 1px solid #e5e4f0; border-radius: 14px; cursor: crosshair;
          background-color: #f0effb;
          background-image: radial-gradient(circle at 13% 17%, rgba(79,70,229,.07) 0 1px, transparent 1.5px), linear-gradient(135deg, #f5f4ff 0%, #eeedf8 100%);
          background-size: 17px 17px, auto;
        }
        .approval-artwork-stage::before, .approval-artwork-stage::after { position: absolute; content: ""; border: 1px solid rgba(13,21,39,.07); border-radius: 50%; pointer-events: none; }
        .approval-artwork-stage::before { width: 500px; height: 500px; }
        .approval-artwork-stage::after { width: 620px; height: 620px; }
        .approval-campaign-art {
          position: relative; z-index: 1; display: flex; flex-direction: column; justify-content: space-between;
          width: min(58%, 340px); height: 380px; padding: 22px 24px 20px; overflow: hidden; border-radius: 5px;
          background: var(--board-ink); color: #fff; box-shadow: 0 22px 60px rgba(13,21,39,.2); user-select: none;
        }
        .approval-art-top, .approval-art-bottom { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; }
        .approval-art-brand { font-size: 9px; font-weight: 750; letter-spacing: .12em; text-transform: uppercase; }
        .approval-art-index { color: rgba(255,255,255,.55); font-size: 9px; letter-spacing: .12em; }
        .approval-art-copy { position: relative; z-index: 2; margin-top: auto; margin-bottom: 10px; }
        .approval-art-kicker { margin: 0 0 11px; color: #c9c7ff; font-size: 9px; font-weight: 750; letter-spacing: .16em; text-transform: uppercase; }
        .approval-art-title { max-width: 260px; margin: 0; font-size: clamp(36px, 4.5vw, 54px); font-weight: 760; line-height: .84; letter-spacing: -.085em; }
        .approval-art-title em { color: #9b94ff; font-style: normal; }
        .approval-art-shape { position: absolute; top: 18%; right: 8%; width: 140px; height: 140px; border: 1px solid rgba(225,223,255,.7); border-radius: 50%; }
        .approval-art-shape::before, .approval-art-shape::after { position: absolute; content: ""; border: 1px solid rgba(225,223,255,.58); border-radius: 50%; }
        .approval-art-shape::before { inset: 14px; }
        .approval-art-shape::after { inset: 29px; }
        .approval-art-core { position: absolute; top: 50%; left: 50%; width: 44px; height: 44px; transform: translate(-50%, -50%); border-radius: 50%; background: #4F46E5; box-shadow: 0 0 35px rgba(79,70,229,.5); }
        .approval-art-orbit { position: absolute; top: 8px; left: 66px; width: 12px; height: 12px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 5px rgba(255,255,255,.12); }
        .approval-art-caption { max-width: 165px; margin: 0; color: rgba(255,255,255,.63); font-size: 9px; line-height: 1.6; }
        .approval-art-stamp { padding: 8px 9px; border: 1px solid rgba(255,255,255,.25); border-radius: 999px; color: #fff; font-size: 8px; font-weight: 700; letter-spacing: .1em; white-space: nowrap; }
        .approval-pin-position { position: absolute; z-index: 5; transform: translate(-50%, -50%); pointer-events: none; }
        .approval-pin-position.is-selected { z-index: 6; }
        .approval-pin {
          position: relative; display: grid; place-items: center; width: 32px; height: 32px;
          padding: 0; border: 2px solid #fff; border-radius: 50%;
          background: var(--board-indigo); color: #fff !important; box-shadow: 0 3px 12px rgba(13,21,39,.28); cursor: pointer;
          font-size: 11px; font-weight: 800; outline-offset: 3px; pointer-events: auto;
        }
        .approval-pin.is-selected { background: var(--board-ink); box-shadow: 0 0 0 5px rgba(79,70,229,.2), 0 3px 12px rgba(13,21,39,.25); }
        .approval-canvas-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 11px 2px 0; color: var(--board-muted); font-size: 10px; }
        .approval-canvas-footer span:first-child { display: flex; align-items: center; gap: 7px; }
        .approval-canvas-footer svg { color: var(--board-indigo); }
        .approval-sidebar { padding: 19px; }
        .approval-sidebar-heading { display: flex; align-items: start; justify-content: space-between; gap: 10px; padding-bottom: 17px; border-bottom: 1px solid var(--board-line); }
        .approval-sidebar-heading .approval-eyebrow { margin-bottom: 5px; font-size: 9px; }
        .approval-sidebar-heading h2 { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 19px; letter-spacing: -.045em; }
        .approval-thread-count { display: grid; place-items: center; min-width: 23px; height: 23px; padding: 0 6px; border-radius: 8px; background: var(--board-lilac); color: var(--board-indigo); font-size: 10px; font-weight: 800; }
        .approval-sidebar-heading p { margin: 7px 0 0; color: var(--board-muted); font-size: 11px; line-height: 1.5; }
        .approval-open-label { display: inline-flex; align-items: center; gap: 6px; margin-top: 2px; padding: 6px 8px; border-radius: 999px; background: #f5f5fa; color: #697187; font-size: 9px; font-weight: 700; white-space: nowrap; }
        .approval-open-label::before { width: 6px; height: 6px; border-radius: 50%; background: var(--board-indigo); content: ""; }
        .approval-thread-list { display: flex; flex-direction: column; gap: 12px; padding-top: 15px; }
        .approval-thread-card { padding: 13px; border: 1px solid var(--board-line); border-radius: 13px; background: #fff; transition: border-color .18s ease, box-shadow .18s ease, opacity .18s ease; cursor: pointer; }
        .approval-thread-card.is-selected { border-color: rgba(79,70,229,.45); box-shadow: 0 0 0 3px rgba(79,70,229,.07); }
        .approval-thread-meta { display: flex; align-items: center; gap: 9px; }
        .approval-reviewer-avatar { display: grid; place-items: center; flex: 0 0 auto; width: 31px; height: 31px; border-radius: 10px; background: #e9e8ff; color: var(--board-indigo); font-size: 9px; font-weight: 800; }
        .approval-reviewer-avatar.is-you { background: var(--board-ink); color: #fff; }
        .approval-reviewer-name { margin: 0; font-size: 11px; font-weight: 750; }
        .approval-timestamp { margin: 3px 0 0; color: var(--board-muted); font-size: 9px; }
        .approval-thread-number { display: inline-flex; align-items: center; gap: 4px; margin-left: auto; color: var(--board-indigo); font-size: 9px; font-weight: 800; }
        .approval-thread-number svg { width: 12px; height: 12px; }
        .approval-comment { margin: 12px 0 13px; color: #343b4d; font-size: 11px; line-height: 1.6; }
        .approval-draft-label { display: block; margin: 11px 0 6px; color: var(--board-muted); font-size: 10px; font-weight: 650; }
        .approval-draft-input { display: block; width: 100%; min-height: 70px; resize: vertical; padding: 9px 10px; border: 1px solid var(--board-line); border-radius: 9px; outline: none; background: #fcfcfe; color: var(--board-ink); font-size: 11px !important; line-height: 1.5; }
        .approval-draft-input:focus { border-color: var(--board-indigo); box-shadow: 0 0 0 3px rgba(79,70,229,.11); }
        .approval-draft-input::placeholder { color: #9399a9; }
        .approval-post-button { display: inline-flex; align-items: center; gap: 6px; margin-top: 8px; padding: 8px 10px; border: 0; border-radius: 8px; background: var(--board-indigo); color: #fff !important; font-size: 10px; font-weight: 700; cursor: pointer; }
        .approval-post-button:disabled { opacity: .45; cursor: not-allowed; }
        .approval-resolve-button { display: flex; align-items: center; justify-content: center; gap: 7px; width: 100%; min-height: 34px; padding: 7px 10px; border: 1px solid var(--board-line); border-radius: 9px; background: #fff; color: #535d71 !important; font-size: 10px; font-weight: 700; cursor: pointer; transition: .18s ease; }
        .approval-resolve-button:hover { border-color: #ef4444; color: #ef4444 !important; background: #fef2f2; }
        .approval-sidebar-footnote { display: flex; align-items: center; gap: 7px; margin: 15px 2px 0; color: #81889a; font-size: 9px; line-height: 1.5; }
        .approval-sidebar-footnote svg { flex: 0 0 auto; color: var(--board-indigo); }
        .asset-approval-board button:focus-visible { outline: 3px solid rgba(79,70,229,.45); outline-offset: 2px; }
        @media (max-width: 640px) {
          .asset-approval-board { padding: 18px 14px 28px; }
          .approval-topbar { padding-bottom: 15px; }
          .approval-brand-context, .approval-brand-divider, .approval-online { display: none; }
          .approval-intro { align-items: start; flex-direction: column; gap: 14px; padding: 24px 0 18px; }
          .approval-intro h1 { font-size: 30px; }
          .approval-project-pill { padding: 8px 11px; }
          .approval-canvas-card, .approval-sidebar { padding: 14px; }
          .approval-artwork-stage { min-height: 320px; }
          .approval-campaign-art { width: min(72%, 280px); height: 290px; padding: 17px 16px 15px; }
          .approval-art-title { font-size: 38px; }
          .approval-art-shape { top: 18%; right: 7%; width: 110px; height: 110px; }
          .approval-art-core { width: 34px; height: 34px; }
          .approval-art-orbit { left: 48px; }
        }
      `}</style>

      <div className="approval-shell">
        <header className="approval-topbar">
          <a className="approval-brand" href="#" aria-label="FlexSpace client portal home">
            <span className="approval-brand-mark">F.</span>
            <span className="approval-brand-name">FlexSpace</span>
            <span className="approval-brand-divider" />
            <span className="approval-brand-context">Client portal</span>
          </a>
          <div className="approval-topbar-right">
            <span className="approval-online"><span className="approval-online-dot" /> Live review</span>
            <div className="approval-avatar-stack" aria-label="Review team: Maya Chen, Jordan Lee, Alex Morgan">
              <span aria-hidden="true">MC</span>
              <span aria-hidden="true">JL</span>
              <span aria-hidden="true">AM</span>
            </div>
          </div>
        </header>

        <section className="approval-intro" aria-labelledby="approval-page-title">
          <div>
            <p className="approval-eyebrow">Studio workspace / approvals</p>
            <h1 id="approval-page-title">Visual asset approvals</h1>
            <p>Review the latest creative and keep every note right where it belongs.</p>
          </div>
          <div className="approval-project-pill"><Sparkles size={14} /> Northstar Retail <ArrowUpRight size={13} /></div>
        </section>

        {/* Fixed Height Container with overflow-hidden */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 approval-grid h-[calc(100vh-180px)] overflow-hidden">
          
          {/* LEFT SIDE (col-span-8): Canvas Preview */}
          <section className="approval-canvas-column lg:col-span-8 h-full flex flex-col min-h-0" aria-label="Artwork preview canvas">
            <div className="approval-surface approval-canvas-card h-full flex flex-col min-h-0">
              <div className="approval-surface-heading shrink-0">
                <div>
                  <p className="approval-eyebrow">Asset preview</p>
                  <h2>Spring launch / key visual</h2>
                </div>
                <div className="approval-heading-actions">
                  <span className="approval-revision">Revision 08</span>
                  <button className="approval-icon-button" type="button" aria-label="Add a feedback pin at the center of the artwork" onClick={() => addThreadAt(50, 50)}>
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <p className="approval-instruction shrink-0"><MousePointer2 size={14} /> Click anywhere on the artwork to leave feedback</p>

              <div className="approval-artwork-stage flex-1 min-h-0 relative my-auto" onClick={handleCanvasClick} aria-label="Interactive design canvas">
                <div className="approval-campaign-art" aria-hidden="true">
                  <div className="approval-art-top">
                    <span className="approval-art-brand">Northstar / Studio</span>
                    <span className="approval-art-index">SPRING 26</span>
                  </div>
                  <div className="approval-art-shape"><span className="approval-art-core" /><span className="approval-art-orbit" /></div>
                  <div className="approval-art-copy">
                    <p className="approval-art-kicker">A new season of possibility</p>
                    <h3 className="approval-art-title">MAKE<br />ROOM<br /><em>TO BLOOM.</em></h3>
                  </div>
                  <div className="approval-art-bottom">
                    <p className="approval-art-caption">A little more room for wonder. Made for the everyday extraordinary.</p>
                    <span className="approval-art-stamp">DROP 04  APR 18</span>
                  </div>
                </div>
                {threads.map((thread) => (
                  <span
                    key={thread.id}
                    className={`approval-pin-position${selectedThreadId === thread.id ? " is-selected" : ""}`}
                    style={{ left: `${thread.x}%`, top: `${thread.y}%` }}
                  >
                    <motion.button
                      type="button"
                      className={`approval-pin${selectedThreadId === thread.id ? " is-selected" : ""}`}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      whileHover={{ scale: 1.12 }}
                      whileTap={{ scale: 0.92 }}
                      transition={{ type: "spring", stiffness: 520, damping: 27 }}
                      aria-label={`Select feedback pin ${thread.id}`}
                      aria-pressed={selectedThreadId === thread.id}
                      onClick={(event) => {
                        event.stopPropagation()
                        setSelectedThreadId(thread.id)
                      }}
                    >
                      {thread.id}
                    </motion.button>
                  </span>
                ))}
              </div>

              <div className="approval-canvas-footer shrink-0">
                <span><MessageCircle size={13} /> {threads.length} active {threads.length === 1 ? "thread" : "threads"}</span>
                <span>1200  1500 px</span>
              </div>
            </div>
          </section>

          {/* RIGHT SIDE (col-span-4): Independent Scrolling Comments Sidebar */}
          <aside className="approval-sidebar lg:col-span-4 h-full flex flex-col min-h-0 bg-white rounded-2xl border border-slate-200/80 shadow-sm" aria-labelledby="approval-feedback-title">
            <div className="approval-sidebar-heading shrink-0 pb-3">
              <div>
                <p className="approval-eyebrow">Review threads</p>
                <h2 id="approval-feedback-title" className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  Feedback <span className="approval-thread-count">{threads.length}</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Notes stay connected to the exact detail.</p>
              </div>
              <span className="approval-open-label">{openCount} open</span>
            </div>

            {/* Independent Scroll Container */}
            <div className="approval-thread-list flex-1 min-h-0 overflow-y-auto pr-2 space-y-3 pt-3">
              <AnimatePresence initial={false}>
                {threads.length === 0 ? (
                  <div className="text-center py-12 px-4">
                    <p className="text-sm font-semibold text-slate-700">All feedback resolved!</p>
                    <p className="text-xs text-slate-400 mt-1">Click anywhere on the artwork canvas to add a new review pin.</p>
                  </div>
                ) : (
                  [...threads].reverse().map((thread) => (
                    <motion.article
                      key={thread.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className={`approval-thread-card ${selectedThreadId === thread.id ? " is-selected" : ""}`}
                      onClick={() => setSelectedThreadId(thread.id)}
                    >
                      <div className="approval-thread-meta">
                        <span className={`approval-reviewer-avatar ${thread.reviewer === "You" ? " is-you" : ""}`} aria-hidden="true">{thread.initials}</span>
                        <div>
                          <p className="approval-reviewer-name">{thread.reviewer}</p>
                          <p className="approval-timestamp">{thread.timestamp}</p>
                        </div>
                        <span className="approval-thread-number"><MessageCircle size={12} /> Pin {thread.id}</span>
                      </div>

                      {thread.comment ? (
                        <p className="approval-comment">{thread.comment}</p>
                      ) : (
                        <div onClick={(event) => event.stopPropagation()} className="mt-2">
                          <label className="approval-draft-label" htmlFor={`approval-draft-${thread.id}`}>Add feedback for this spot</label>
                          <textarea
                            id={`approval-draft-${thread.id}`}
                            className="approval-draft-input"
                            value={drafts[thread.id] || ""}
                            onChange={(event) => updateDraft(thread.id, event.target.value)}
                            placeholder="Share a clear note about this detail"
                            rows={3}
                          />
                          <button className="approval-post-button" type="button" disabled={!(drafts[thread.id] || "").trim()} onClick={() => postFeedback(thread.id)}>
                            <MessageCircle size={13} /> Post feedback
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        className="approval-resolve-button mt-3"
                        onClick={(event) => {
                          event.stopPropagation()
                          resolvePin(thread.id)
                        }}
                      >
                        <Check size={14} />
                        Resolve & Remove Pin
                      </button>
                    </motion.article>
                  ))
                )}
              </AnimatePresence>
            </div>

            <p className="approval-sidebar-footnote shrink-0 pt-3 border-t border-slate-100 mt-2">
              <CheckCheck size={13} /> Resolving a thread cleans up its review pin instantly.
            </p>
          </aside>

        </div>
      </div>
    </div>
  )
}
