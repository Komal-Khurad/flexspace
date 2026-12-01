import { useCallback, useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { API_BASE_URL } from "../config/api"
import {
  Check,
  CheckCheck,
  Loader2,
  MessageCircle,
  MousePointer2,
  Plus,
  Sparkles,
} from "lucide-react"

const clampPercent = (value) => Math.min(96, Math.max(4, value))

const normalizeThread = (thread) => {
  const comment = thread.comments?.[thread.comments.length - 1];
  const reviewer = comment?.authorName || thread.authorId?.name || "Reviewer";
  const timestamp = comment?.createdAt || thread.createdAt;

  return {
    id: String(thread._id),
    assetReviewId: String(thread.assetReviewId),
    x: thread.pinLocation.x,
    y: thread.pinLocation.y,
    reviewer,
    initials: reviewer.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase(),
    timestamp: timestamp ? new Date(timestamp).toLocaleString() : "Time unavailable",
    comment: comment?.text || "",
    resolved: Boolean(thread.isResolved),
  };
};

export default function AssetApprovals() {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [assets, setAssets] = useState([]);
  const [selectedAssetId, setSelectedAssetId] = useState("");
  const [threads, setThreads] = useState([]);
  const [draftPins, setDraftPins] = useState([]);
  const [selectedThreadId, setSelectedThreadId] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [isLoadingAssets, setIsLoadingAssets] = useState(false);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [canvasSize, setCanvasSize] = useState(null);
  const stageRef = useRef(null);
  const selectedAsset = assets.find((asset) => String(asset._id) === selectedAssetId);
  const visibleThreads = [...threads, ...draftPins];
  const openThreads = visibleThreads.filter((thread) => !thread.resolved);
  const pinNumbers = new Map(visibleThreads.map((thread, index) => [thread.id, index + 1]));
  const openCount = openThreads.length;

  useEffect(() => {
    const controller = new AbortController();
    const fetchProjects = async () => {
      try {
        const token = localStorage.getItem("flexspace_token");
        const response = await fetch(`${API_BASE_URL}/projects`, {
          signal: controller.signal,
          headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Failed to fetch projects");
        if (!Array.isArray(result.data)) throw new Error("The projects response was not a list.");
        setProjects(result.data);
        setSelectedProjectId(result.data[0] ? String(result.data[0]._id) : "");
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          console.error(fetchError);
          setError(fetchError.message || "Failed to load projects.");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoadingProjects(false);
      }
    };

    fetchProjects();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selectedProjectId) {
      return undefined;
    }

    const controller = new AbortController();
    const fetchAssets = async () => {
      setIsLoadingAssets(true);
      setError(null);
      setAssets([]);
      setSelectedAssetId("");
      setThreads([]);
      setDraftPins([]);
      setSelectedThreadId(null);
      setDrafts({});
      try {
        const token = localStorage.getItem("flexspace_token");
        const response = await fetch(`${API_BASE_URL}/assets/${selectedProjectId}`, {
          signal: controller.signal,
          headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Failed to fetch asset reviews");
        if (!Array.isArray(result.data)) throw new Error("The asset review response was not a list.");
        setAssets(result.data);
        const firstAsset = result.data[0];
        setSelectedAssetId(firstAsset ? String(firstAsset._id) : "");
        const loadedThreads = firstAsset?.threads?.map(normalizeThread) || [];
        setThreads(loadedThreads);
        setSelectedThreadId(loadedThreads[0]?.id || null);
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          console.error(fetchError);
          setError(fetchError.message || "Failed to load asset reviews.");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoadingAssets(false);
      }
    };

    fetchAssets();
    return () => controller.abort();
  }, [selectedProjectId]);

  const fitAssetPreview = useCallback(() => {
    const stage = stageRef.current;
    const image = stage?.querySelector(".approval-asset-image");
    if (!stage || !image?.naturalWidth || !image?.naturalHeight) return;

    const scale = Math.min(
      (stage.clientWidth * 0.92) / image.naturalWidth,
      (stage.clientHeight * 0.92) / image.naturalHeight,
    );
    setCanvasSize({
      width: image.naturalWidth * scale,
      height: image.naturalHeight * scale,
    });
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    setCanvasSize(null);
    const observer = new ResizeObserver(fitAssetPreview);
    observer.observe(stage);
    fitAssetPreview();
    return () => observer.disconnect();
  }, [fitAssetPreview, selectedAssetId]);

  const addThreadAt = (x, y) => {
    if (!selectedAsset) return;
    const id = `draft-${Date.now()}`;
    const newThread = {
      id,
      x: clampPercent(x),
      y: clampPercent(y),
      reviewer: "You",
      initials: "YO",
      timestamp: "New pin",
      comment: "",
      resolved: false,
      isDraft: true,
    }

    setDraftPins((current) => [...current, newThread])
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

  const postFeedback = async (id) => {
    const comment = (drafts[id] || "").trim()
    const draftPin = draftPins.find((thread) => thread.id === id);
    if (!comment || !draftPin || !selectedAsset) return;
    setActionError(null);
    try {
      const token = localStorage.getItem("flexspace_token");
      const storedUser = JSON.parse(localStorage.getItem("flexspace_user") || "null");
      const response = await fetch(`${API_BASE_URL}/assets/threads`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          assetReviewId: selectedAsset._id,
          authorId: storedUser?.id,
          authorName: storedUser?.name || "Workspace member",
          text: comment,
          revisionNumber: selectedAsset.currentRevision,
          pinLocation: { x: draftPin.x, y: draftPin.y },
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Failed to post feedback");
      setThreads((current) => [...current, normalizeThread(result.data)]);
      setDraftPins((current) => current.filter((thread) => thread.id !== id));
      setSelectedThreadId(String(result.data._id));
      setDrafts((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
    } catch (postError) {
      console.error(postError);
      setActionError(postError.message || "Failed to post feedback.");
    }
  }

  const resolvePin = async (thread) => {
    if (thread.isDraft) {
      setDraftPins((current) => current.filter((item) => item.id !== thread.id));
      setSelectedThreadId(threads[0]?.id || null);
      return;
    }
    setActionError(null);
    try {
      const token = localStorage.getItem("flexspace_token");
      const response = await fetch(`${API_BASE_URL}/assets/threads/${thread.id}/resolve`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ isResolved: !thread.resolved }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Failed to update feedback thread");
      const updatedThread = normalizeThread(result.data);
      setThreads((current) => current.map((item) => item.id === thread.id ? updatedThread : item));
    } catch (resolveError) {
      console.error(resolveError);
      setActionError(resolveError.message || "Failed to update feedback thread.");
    }
  }

  const selectProject = (event) => {
    setSelectedProjectId(event.target.value);
    setActionError(null);
  }

  const selectAsset = (event) => {
    const assetId = event.target.value;
    const asset = assets.find((item) => String(item._id) === assetId);
    const loadedThreads = asset?.threads?.map(normalizeThread) || [];
    setSelectedAssetId(assetId);
    setThreads(loadedThreads);
    setDraftPins([]);
    setSelectedThreadId(loadedThreads[0]?.id || null);
    setDrafts({});
    setActionError(null);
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
        .approval-intro { display: flex; align-items: end; justify-content: space-between; gap: 22px; padding: 30px 0 25px; }
        .approval-eyebrow { margin: 0 0 9px; color: var(--board-indigo); font-size: 10px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
        .approval-intro h1 { margin: 0; font-size: clamp(28px, 4vw, 38px); line-height: 1.05; letter-spacing: -.055em; }
        .approval-intro p { margin: 9px 0 0; color: var(--board-muted); font-size: 13px; }
        .approval-project-pill {
          display: inline-flex; align-items: center; gap: 8px; padding: 10px 13px; border: 1px solid var(--board-line);
          border-radius: 999px; background: #fff; color: var(--board-ink); font-size: 11px; font-weight: 650; white-space: nowrap;
        }
        .approval-project-pill svg { color: var(--board-indigo); }
        .approval-project-pill select, .approval-asset-select {
          max-width: min(44vw, 260px); border: 0; outline: 0; background: transparent; color: inherit;
          font: inherit; text-overflow: ellipsis; cursor: pointer;
        }
        .approval-asset-select { max-width: min(42vw, 220px); padding: 7px 9px; border-radius: 8px; background: #f5f5fa; color: #626b7f; font-size: 10px; font-weight: 650; }
        .approval-grid {
          --approval-canvas-height: clamp(600px, calc(100vh - 220px), 760px);
          display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; align-items: stretch;
        }
        .approval-canvas-column, .approval-sidebar { height: var(--approval-canvas-height); min-height: 0; }
        @media (min-width: 1024px) {
          .approval-grid { grid-template-columns: repeat(12, minmax(0, 1fr)); }
          .approval-canvas-column { grid-column: span 8 / span 8; }
          .approval-sidebar { grid-column: span 4 / span 4; }
        }
        .approval-surface { min-width: 0; border: 1px solid var(--board-line); border-radius: 19px; background: #fff; box-shadow: 0 8px 28px rgba(13, 21, 39, .035); }
        .approval-canvas-card { height: 100%; min-height: 0; padding: 19px; }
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
          position: relative; display: grid; place-items: center; min-height: 360px; overflow: hidden;
          border: 1px solid #e5e4f0; border-radius: 14px; cursor: crosshair;
          background-color: #f0effb;
          background-image: radial-gradient(circle at 13% 17%, rgba(79,70,229,.07) 0 1px, transparent 1.5px), linear-gradient(135deg, #f5f4ff 0%, #eeedf8 100%);
          background-size: 17px 17px, auto;
        }
        .approval-artwork-stage::before, .approval-artwork-stage::after { position: absolute; content: ""; border: 1px solid rgba(13,21,39,.07); border-radius: 50%; pointer-events: none; }
        .approval-artwork-stage::before { width: 500px; height: 500px; }
        .approval-artwork-stage::after { width: 620px; height: 620px; }
        .approval-image-canvas { position: relative; z-index: 1; flex: none; }
        .approval-asset-image { display: block; width: 100%; height: 100%; object-fit: contain; border-radius: 5px; box-shadow: 0 22px 60px rgba(13,21,39,.16); }
        .approval-canvas-empty { position: relative; z-index: 1; max-width: 80%; color: var(--board-muted); font-size: 12px; text-align: center; }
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
        .approval-sidebar { overflow: hidden; padding: 19px; }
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
        .dark .asset-approval-board {
          --board-ink: #e2e8f0;
          --board-indigo: #818cf8;
          --board-muted: #94a3b8;
          --board-line: #334155;
          --board-lilac: #29264a;
          background: #0b1120;
        }
        .dark .asset-approval-board .approval-brand-mark { background: #4f46e5; }
        .dark .asset-approval-board .approval-project-pill,
        .dark .asset-approval-board .approval-surface,
        .dark .asset-approval-board .approval-icon-button,
        .dark .asset-approval-board .approval-thread-card,
        .dark .asset-approval-board .approval-resolve-button { border-color: var(--board-line); background: #111827; }
        .dark .asset-approval-board .approval-asset-select,
        .dark .asset-approval-board .approval-revision,
        .dark .asset-approval-board .approval-open-label { background: #1e293b; color: #cbd5e1; }
        .dark .asset-approval-board .approval-comment { color: #cbd5e1; }
        .dark .asset-approval-board .approval-draft-input { border-color: var(--board-line); background: #0f172a; color: #e2e8f0; }
        .dark .asset-approval-board .approval-resolve-button { color: #cbd5e1 !important; }
        .dark .asset-approval-board .approval-resolve-button:hover { background: #351c26; }
        @media (max-width: 640px) {
          .approval-grid { --approval-canvas-height: clamp(520px, calc(100vh - 200px), 600px); }
          .asset-approval-board { padding: 18px 14px 28px; }
          .approval-topbar { padding-bottom: 15px; }
          .approval-brand-context, .approval-brand-divider, .approval-online { display: none; }
          .approval-intro { align-items: start; flex-direction: column; gap: 14px; padding: 24px 0 18px; }
          .approval-intro h1 { font-size: 30px; }
          .approval-project-pill { padding: 8px 11px; }
          .approval-canvas-card, .approval-sidebar { padding: 14px; }
          .approval-artwork-stage { min-height: 320px; }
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
            <span className="approval-online"><span className="approval-online-dot" /> Database-backed review</span>
          </div>
        </header>

        <section className="approval-intro" aria-labelledby="approval-page-title">
          <div>
            <p className="approval-eyebrow">Workspace / approvals</p>
            <h1 id="approval-page-title">Visual asset approvals</h1>
            <p>Review assets and feedback loaded from your project workspace.</p>
          </div>
          <label className="approval-project-pill">
            <Sparkles size={14} />
            <select aria-label="Select project for asset review" value={selectedProjectId} onChange={selectProject} disabled={isLoadingProjects || projects.length === 0}>
              {projects.length === 0 && <option value="">{isLoadingProjects ? "Loading projects..." : "No projects found"}</option>}
              {projects.map((project) => <option key={project._id} value={project._id}>{project.client} · {project.title}</option>)}
            </select>
          </label>
        </section>
        {error && <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700" role="alert">{error}</p>}
        {actionError && <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700" role="alert">{actionError}</p>}

        {/* Fixed-height review panels with independently scrolling threads */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 approval-grid">
          
          {/* LEFT SIDE (col-span-8): Canvas Preview */}
          <section className="approval-canvas-column lg:col-span-8 flex flex-col" aria-label="Artwork preview canvas">
            <div className="approval-surface approval-canvas-card flex flex-col">
              <div className="approval-surface-heading shrink-0">
                <div>
                  <p className="approval-eyebrow">Asset preview</p>
                  <h2>{selectedAsset?.assetName || "Select an asset review"}</h2>
                </div>
                <div className="approval-heading-actions">
                  {assets.length > 1 && <select className="approval-asset-select" aria-label="Select asset" value={selectedAssetId} onChange={selectAsset}>{assets.map((asset) => <option key={asset._id} value={asset._id}>{asset.assetName}</option>)}</select>}
                  {selectedAsset && <span className="approval-revision">Revision {selectedAsset.currentRevision}</span>}
                  <button className="approval-icon-button" type="button" aria-label="Add a feedback pin at the center of the artwork" disabled={!selectedAsset} onClick={() => addThreadAt(50, 50)}>
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <p className="approval-instruction shrink-0"><MousePointer2 size={14} /> {selectedAsset ? "Click anywhere on the artwork to leave feedback" : "Choose a project with an asset review to begin"}</p>

              <div ref={stageRef} className="approval-artwork-stage flex-1 min-h-0 relative my-auto" aria-label="Interactive design canvas">
                {(isLoadingProjects || isLoadingAssets) ? (
                  <p className="approval-canvas-empty"><Loader2 className="inline size-5 animate-spin mr-2" />Loading asset reviews...</p>
                ) : selectedAsset?.fileUrl ? (
                  <div
                    className="approval-image-canvas"
                    style={{ width: canvasSize?.width || 0, height: canvasSize?.height || 0 }}
                    onClick={handleCanvasClick}
                  >
                    <img className="approval-asset-image" src={selectedAsset.fileUrl} alt={selectedAsset.assetName} onLoad={fitAssetPreview} />
                    {openThreads.map((thread) => (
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
                          aria-label={`Select feedback pin ${pinNumbers.get(thread.id)}`}
                          aria-pressed={selectedThreadId === thread.id}
                          onClick={(event) => {
                            event.stopPropagation()
                            setSelectedThreadId(thread.id)
                          }}
                        >
                          {pinNumbers.get(thread.id)}
                        </motion.button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="approval-canvas-empty">{selectedAsset ? "No preview file is available for this asset." : "No asset reviews found for this project."}</p>
                )}
              </div>

              <div className="approval-canvas-footer shrink-0">
                <span><MessageCircle size={13} /> {openCount} open {openCount === 1 ? "pin" : "pins"}</span>
                <span>{selectedAsset?.status || "No asset selected"}</span>
              </div>
            </div>
          </section>

          {/* RIGHT SIDE (col-span-4): Independent Scrolling Comments Sidebar */}
          <aside className="approval-sidebar lg:col-span-4 flex flex-col min-h-0 bg-white rounded-2xl border border-slate-200/80 shadow-sm" aria-labelledby="approval-feedback-title">
            <div className="approval-sidebar-heading shrink-0 pb-3">
              <div>
                <p className="approval-eyebrow">Review threads</p>
                <h2 id="approval-feedback-title" className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  Feedback <span className="approval-thread-count" aria-label={`${openCount} open threads`}>{openCount}</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {visibleThreads.length} total {visibleThreads.length === 1 ? "thread" : "threads"} · notes stay connected to the exact detail.
                </p>
              </div>
              <span className="approval-open-label">{openCount} open</span>
            </div>

            {/* Independent Scroll Container */}
            <div className="approval-thread-list flex-1 min-h-0 overflow-y-auto pr-2 space-y-3 pt-3">
              <AnimatePresence initial={false}>
                {(isLoadingProjects || isLoadingAssets) ? (
                  <p className="text-center py-10 text-xs text-slate-500"><Loader2 className="inline size-4 animate-spin mr-2" />Loading feedback threads...</p>
                ) : !selectedAsset ? (
                  <div className="text-center py-12 px-4">
                    <p className="text-sm font-semibold text-slate-700">No asset review selected</p>
                    <p className="text-xs text-slate-400 mt-1">Select a project with an asset review to view feedback.</p>
                  </div>
                ) : visibleThreads.length === 0 ? (
                  <div className="text-center py-12 px-4">
                    <p className="text-sm font-semibold text-slate-700">No feedback threads yet.</p>
                    <p className="text-xs text-slate-400 mt-1">Click anywhere on the artwork canvas to add a review pin.</p>
                  </div>
                ) : (
                  [...visibleThreads].reverse().map((thread) => (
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
                        <span className="approval-thread-number"><MessageCircle size={12} /> Pin {pinNumbers.get(thread.id)}</span>
                      </div>

                      {thread.comment ? (
                        <p className="approval-comment">{thread.comment}</p>
                      ) : thread.isDraft ? (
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
                      ) : (
                        <p className="approval-comment text-slate-400">This thread has no comment text.</p>
                      )}

                      <button
                        type="button"
                        className="approval-resolve-button mt-3"
                        onClick={(event) => {
                          event.stopPropagation()
                          resolvePin(thread)
                        }}
                      >
                        <Check size={14} />
                        {thread.resolved ? "Reopen Thread" : "Resolve & Remove Pin"}
                      </button>
                    </motion.article>
                  ))
                )}
              </AnimatePresence>
            </div>

            <p className="approval-sidebar-footnote shrink-0 pt-3 border-t border-slate-100 mt-2">
              <CheckCheck size={13} /> Resolved feedback stays in the review history and can be reopened.
            </p>
          </aside>

        </div>
      </div>
    </div>
  )
}
