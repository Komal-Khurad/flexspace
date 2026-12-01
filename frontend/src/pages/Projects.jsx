// "use client";

import ProjectScopeModal from '../components/modals/ProjectScopeModal';

import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { API_BASE_URL } from "../config/api";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  FileText,
  LayoutGrid,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  X,
} from "lucide-react";



const PORTFOLIO_FILTERS = [
  { id: "all", label: "All portfolios" },
  { id: "active", label: "Active" },
  { id: "completed", label: "Completed" },
];

const currency = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

const normalizeProject = (project) => {
  const milestones = project.milestones || [];
  const nextMilestone = milestones.find((milestone) => milestone.status !== "Completed") || milestones[milestones.length - 1];
  const client = project.client || "Unknown client";

  return {
    ...project,
    id: project._id,
    initials: client.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase(),
    team: project.team || [],
    teamTracked: Array.isArray(project.team),
    escrowed: project.escrowed,
    nextMilestone: nextMilestone?.title || "No milestones defined",
    dueDate: nextMilestone?.dueDate ? new Date(nextMilestone.dueDate).toLocaleDateString() : "Not scheduled",
    summary: project.summary || "No project summary is available.",
  };
};

function ProjectCard({ project, index, onOpen }) {
  const isComplete = project.category === "completed";
  const teamLabel = project.teamTracked
    ? `${project.team.length} team ${project.team.length === 1 ? "member" : "members"}`
    : "Team not tracked";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.045, 0.22), layout: { duration: 0.24 } }}
      whileHover={{ y: -4, scale: 1.012, borderColor: "rgba(79, 70, 229, .32)", boxShadow: "0 18px 42px rgba(13, 21, 39, .09)" }}
      className={`portfolio-card${isComplete ? " portfolio-card-complete" : ""}`}
    >
      <div className="portfolio-card-top">
        <div className="client-identity">
          <span className={`client-monogram${isComplete ? " monogram-teal" : ""}`} aria-hidden="true">{project.initials}</span>
          <span className="client-copy"><strong>{project.client}</strong><small>{project.id} <span aria-hidden="true">·</span> Corporate scope</small></span>
        </div>
        <span className={`project-status${isComplete ? " status-retainer" : ""}`}>
          {isComplete ? <CheckCircle2 size={13} /> : <span className="status-pulse" aria-hidden="true" />}
          {project.status}
        </span>
      </div>

      <div className="portfolio-title-row">
        <div><h3>{project.title}</h3><p className="portfolio-client-name">{project.client}</p></div>
        <span className="project-menu-icon" aria-hidden="true"><Building2 size={16} /></span>
      </div>

      <div className="progress-section">
        <div className="progress-label-row"><span>Scope completion</span><strong>{project.progress}%</strong></div>
        <div className="progress-track" role="progressbar" aria-label={`${project.title} completion`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={project.progress}>
          <motion.div
            className={`progress-fill${isComplete ? " progress-fill-complete" : ""}`}
            initial={{ width: 0 }}
            animate={{ width: `${project.progress}%` }}
            transition={{ duration: 0.8, delay: 0.16 + index * 0.04, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
        <div className="progress-foot"><span>{isComplete ? "All contracted milestones delivered" : "Milestone delivery in progress"}</span><Activity size={13} /></div>
      </div>

      <div className="budget-grid">
        <div className="budget-item"><span>Total scope</span><strong>{currency(project.budget || 0)}</strong></div>
        <div className="budget-item escrow-item"><span>Escrowed</span><strong>{project.escrowed == null ? "Not tracked" : currency(project.escrowed)}</strong></div>
      </div>

      <button className="milestone-tag" type="button" onClick={() => onOpen(project)} aria-label={`Open ${project.title}; next up: ${project.nextMilestone}`}>
        <span className="milestone-spark"><Sparkles size={13} /></span>
        <span className="milestone-copy"><small>{isComplete ? "RETainer milestone" : "NEXT UP"}</small><strong>{project.nextMilestone}</strong></span>
        <ArrowRight size={14} className="milestone-arrow" />
      </button>

      <div className="portfolio-card-footer">
        <div className="team-stack" aria-label={teamLabel}>
          {project.teamTracked && project.team.slice(0, 4).map((member, memberIndex) => <span className={`team-avatar team-avatar-${memberIndex}`} key={`${project.id}-${member}`}>{member}</span>)}
          {project.teamTracked && project.team.length > 4 && <span className="team-overflow">+{project.team.length - 4}</span>}
          <span className="team-count"><Users size={13} />{teamLabel}</span>
        </div>
        <span className="due-date"><CalendarDays size={13} />Due {project.dueDate}</span>
      </div>

      <button className="scope-open-button" type="button" onClick={() => onOpen(project)}>
        View project scope <ArrowUpRight size={14} />
      </button>
    </motion.article>
  );
}

function ProjectDialog({ project, onClose, onCreate }) {
  const isCreate = !project;
  const [form, setForm] = useState({ client: "", title: "", budget: "", milestone: "" });

  const updateField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    const budget = Number(form.budget);
    if (!form.client.trim() || !form.title.trim() || !form.milestone.trim() || !Number.isFinite(budget) || budget <= 0) return;
    onCreate({
      id: `FS-${Math.floor(2900 + Math.random() * 700)}`,
      client: form.client.trim(),
      initials: form.client.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase(),
      title: form.title.trim(),
      category: "active",
      status: "Scope drafted",
      progress: 0,
      budget,
      escrowed: Math.round(budget / 2),
      nextMilestone: form.milestone.trim(),
      dueDate: "Date to be confirmed",
      team: ["AM"],
      summary: "New corporate project scope. Add a delivery plan and invite the client team to begin collaboration.",
    });
  };

  return (
    <motion.div className="dialog-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-dialog-title"
        className={`project-dialog${isCreate ? " create-dialog" : " detail-dialog"}`}
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.985 }}
        transition={{ duration: 0.2 }}
      >
        <div className="dialog-heading">
          <div><p className="dialog-eyebrow">{isCreate ? "New engagement" : `Contract scope · ${project.id}`}</p><h2 id="project-dialog-title">{isCreate ? "Create project scope" : project.title}</h2></div>
          <button className="dialog-close" type="button" onClick={onClose} aria-label="Close dialog"><X size={17} /></button>
        </div>
        {isCreate ? (
          <form className="scope-form" onSubmit={handleSubmit}>
            <p className="dialog-description">Set up the core contract details. You can refine milestones and escrow terms with your client later.</p>
            <label>Corporate client<input autoFocus value={form.client} onChange={updateField("client")} placeholder="Company name" required /></label>
            <label>Project title<input value={form.title} onChange={updateField("title")} placeholder="e.g. Customer portal redesign" required /></label>
            <div className="form-row"><label>Total scope budget<input type="number" min="1" step="any" value={form.budget} onChange={updateField("budget")} placeholder="$ 0" required /></label><label>Initial escrow<input value={form.budget ? currency(Math.round(Number(form.budget) / 2)) : "50% of scope"} readOnly aria-label="Initial escrow, estimated at half of the total scope" /></label></div>
            <label>Next milestone<input value={form.milestone} onChange={updateField("milestone")} placeholder="e.g. Discovery and stakeholder interviews" required /></label>
            <div className="dialog-actions"><button className="button-quiet" type="button" onClick={onClose}>Cancel</button><button className="button-primary" type="submit"><Plus size={15} />Create scope</button></div>
          </form>
        ) : (
          <div className="scope-detail-content">
            <p className="dialog-description">{project.summary}</p>
            <div className="detail-progress-card"><div className="detail-progress-header"><span>Contract completion</span><strong>{project.progress}%</strong></div><div className="progress-track"><motion.div className={`progress-fill${project.category === "completed" ? " progress-fill-complete" : ""}`} initial={{ width: 0 }} animate={{ width: `${project.progress}%` }} transition={{ duration: 0.65 }} /></div><span className="detail-due"><CalendarDays size={13} />Target delivery {project.dueDate}</span></div>
            <div className="detail-stat-grid"><div><span>Total contract scope</span><strong>{currency(project.budget || 0)}</strong></div><div><span>Deposit escrow</span><strong>{project.escrowed == null ? "Not tracked" : currency(project.escrowed)}</strong></div><div><span>Assigned team</span><strong>{project.teamTracked ? `${project.team.length} members` : "Not tracked"}</strong></div></div>
            <div className="detail-milestone"><span className="detail-milestone-icon"><ShieldCheck size={15} /></span><span><small>{project.category === "completed" ? "RETAINER MILESTONE" : "NEXT MILESTONE"}</small><strong>{project.nextMilestone}</strong></span><Clock3 size={15} className="detail-clock" /></div>
            <div className="dialog-actions"><button className="button-quiet" type="button" onClick={onClose}>Close</button><button className="button-primary" type="button" onClick={onClose}>Open collaboration space <ArrowUpRight size={14} /></button></div>
          </div>
        )}
      </motion.section>
    </motion.div>
  );
}

export default function Projects() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [createError, setCreateError] = useState(null);

  useEffect(() => {
    const fetchProjects = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('flexspace_token');
        const response = await fetch(`${API_BASE_URL}/projects`, {
          headers: {
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          }
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Failed to fetch projects');
        if (!Array.isArray(result.data)) throw new Error('The projects response was not a list.');
        setProjects(result.data.map(normalizeProject));
      } catch (err) {
        console.error(err);
        setError(err.message || 'Failed to load projects from database.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const [activeFilter, setActiveFilter] = useState("all");
  const searchQuery = searchParams.get("search") || "";
  const [dialogProject, setDialogProject] = useState(undefined);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesFilter = activeFilter === "all" || project.category === activeFilter;
      const matchesSearch = !query || `${project.client} ${project.title} ${project.nextMilestone} ${project.id}`.toLowerCase().includes(query);
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, projects, searchQuery]);

  const counts = useMemo(() => ({
    all: projects.length,
    active: projects.filter((project) => project.category === "active").length,
    completed: projects.filter((project) => project.category === "completed").length,
  }), [projects]);

  const updateProjectSearch = (value) => {
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);
      if (value) nextParams.set("search", value);
      else nextParams.delete("search");
      return nextParams;
    }, { replace: true });
  };

  const handleCreate = async (formData) => {
    setCreateError(null);
    try {
      const token = localStorage.getItem("flexspace_token");
      const response = await fetch(`${API_BASE_URL}/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: formData.title,
          client: formData.client,
          budget: Number(formData.budget),
          milestones: formData.milestone
            ? [{ title: formData.milestone, dueDate: new Date().toISOString() }]
            : [],
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Failed to create project");
      setProjects((current) => [normalizeProject(result.data), ...current]);
      setActiveFilter("all");
      updateProjectSearch("");
      setIsCreateOpen(false);
    } catch (err) {
      console.error(err);
      setCreateError(err.message || "Failed to create project.");
    }
  };

  return (
    <div className="projects-page">
      <style>{`
        .projects-page, .projects-page * { box-sizing: border-box; }
        .projects-page {
          --project-ink: #0D1527;
          --project-indigo: #4F46E5;
          --project-teal: #0D9488;
          --project-muted: #727b8d;
          --project-line: #e8eaf0;
          min-height: 100vh;
          background: #FAFAFA;
          color: var(--project-ink);
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .projects-page button, .projects-page input { font: inherit; }
        .projects-page button { color: inherit; }
        .project-shell { width: min(100%, 1440px); margin: 0 auto; padding: 22px clamp(16px, 4vw, 56px) 52px; }
        .project-topbar { background: var(--project-ink); color: #fff; }
        .project-topbar-inner { display: flex; align-items: center; justify-content: space-between; width: min(100%, 1440px); min-height: 66px; margin: 0 auto; padding: 0 clamp(16px, 4vw, 56px); }
        .project-brand { display: flex; align-items: center; gap: 10px; color: #fff; text-decoration: none; }
        .project-brand-mark { display: grid; place-items: center; width: 33px; height: 33px; border: 1px solid rgba(255,255,255,.22); border-radius: 10px; background: rgba(255,255,255,.1); font-size: 14px; font-weight: 850; letter-spacing: -.08em; }
        .project-brand-name { font-size: 14px; font-weight: 780; letter-spacing: -.045em; }
        .project-brand-divider { width: 1px; height: 21px; margin: 0 4px; background: rgba(255,255,255,.2); }
        .project-workspace-name { color: rgba(255,255,255,.62); font-size: 10px; }
        .project-nav { display: flex; align-items: center; gap: 5px; }
        .project-nav a { display: inline-flex; align-items: center; gap: 7px; padding: 9px 11px; border-radius: 8px; color: rgba(255,255,255,.66); font-size: 10px; font-weight: 650; text-decoration: none; }
        .project-nav a[aria-current="page"] { background: rgba(255,255,255,.11); color: #fff; }
        .project-user { display: flex; align-items: center; gap: 9px; }
        .project-user-avatar { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: #e7e7ff; color: var(--project-ink); font-size: 9px; font-weight: 800; }
        .project-user-name { margin: 0; font-size: 10px; font-weight: 700; }
        .project-user-role { margin: 2px 0 0; color: rgba(255,255,255,.59); font-size: 9px; }
        .project-heading { display: flex; align-items: end; justify-content: space-between; gap: 20px; padding: 31px 0 21px; }
        .project-eyebrow { display: flex; align-items: center; gap: 7px; margin: 0 0 8px; color: var(--project-indigo); font-size: 9px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
        .project-heading h1 { margin: 0; font-size: clamp(29px, 4vw, 38px); line-height: 1.05; letter-spacing: -.06em; }
        .project-heading-copy { margin: 9px 0 0; color: var(--project-muted); font-size: 12px; }
        .button-primary { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 40px; padding: 0 15px; border: 1px solid var(--project-indigo); border-radius: 10px; background: var(--project-indigo); color: #fff !important; font-size: 10px !important; font-weight: 750; box-shadow: 0 6px 14px rgba(79,70,229,.2); transition: transform .16s ease, box-shadow .16s ease, background .16s ease; cursor: pointer; white-space: nowrap; }
        .button-primary:hover { transform: translateY(-1px); background: #4338ca; box-shadow: 0 9px 19px rgba(79,70,229,.25); }
        .project-metrics { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-bottom: 24px; }
        .project-metric-card { min-height: 114px; padding: 16px 17px; border: 1px solid #e7e8ed; border-radius: 14px; background: #fff; box-shadow: 0 5px 18px rgba(13,21,39,.025); }
        .project-metric-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
        .project-metric-label { margin: 0; color: #687286; font-size: 10px; font-weight: 650; }
        .project-metric-icon { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 9px; background: #efefff; color: var(--project-indigo); }
        .project-metric-icon.teal { background: #e7f7f4; color: var(--project-teal); }
        .project-metric-icon.navy { background: #edf0f5; color: var(--project-ink); }
        .project-metric-value { display: block; margin-top: 9px; font-size: 24px; font-weight: 780; letter-spacing: -.055em; line-height: 1; }
        .project-metric-foot { display: flex; align-items: center; gap: 6px; margin-top: 8px; color: var(--project-muted); font-size: 9px; }
        .project-metric-trend { display: inline-flex; align-items: center; gap: 3px; color: var(--project-teal); font-size: 9px; font-weight: 750; }
        .project-grid-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 14px; }
        .project-grid-heading { display: flex; align-items: baseline; gap: 9px; }
        .project-grid-heading h2 { margin: 0; font-size: 14px; letter-spacing: -.035em; }
        .project-grid-heading span { color: var(--project-muted); font-size: 9px; }
        .project-grid-actions { display: flex; align-items: center; gap: 10px; }
        .project-filter-group { display: flex; align-items: center; gap: 3px; padding: 3px; border: 1px solid var(--project-line); border-radius: 10px; background: #fff; }
        .project-filter { display: inline-flex; align-items: center; gap: 6px; padding: 7px 9px; border: 0; border-radius: 7px; background: transparent; color: #687286 !important; font-size: 9px !important; font-weight: 700; white-space: nowrap; transition: .16s ease; cursor: pointer; }
        .project-filter[aria-pressed="true"] { background: var(--project-ink); color: #fff !important; box-shadow: 0 2px 5px rgba(13,21,39,.14); }
        .project-filter-count { font-size: 8px; opacity: .68; }
        .project-search { position: relative; display: flex; align-items: center; min-width: 200px; }
        .project-search svg { position: absolute; left: 10px; color: #8991a2; pointer-events: none; }
        .project-search input { width: 100%; height: 34px; padding: 0 11px 0 31px; border: 1px solid var(--project-line); border-radius: 9px; outline: none; background: #fff; color: var(--project-ink); font-size: 10px; }
        .project-search input:focus { border-color: var(--project-indigo); box-shadow: 0 0 0 3px rgba(79,70,229,.1); }
        .project-search input::placeholder { color: #8991a2; }
        .project-card-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 17px; }
        .portfolio-card { min-width: 0; padding: 16px; border: 1px solid #e7e8ed; border-radius: 15px; background: #fff; box-shadow: 0 5px 18px rgba(13,21,39,.025); transition: border-color .2s ease, box-shadow .2s ease; }
        .portfolio-card-complete { background: linear-gradient(180deg, #fff 0%, #fbfefd 100%); }
        .portfolio-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
        .client-identity { display: flex; align-items: center; gap: 9px; min-width: 0; }
        .client-monogram { display: grid; place-items: center; flex: 0 0 auto; width: 34px; height: 34px; border-radius: 10px; background: #edeeff; color: var(--project-indigo); font-size: 10px; font-weight: 800; }
        .client-monogram.monogram-teal { background: #e7f7f4; color: var(--project-teal); }
        .client-copy { min-width: 0; }
        .client-copy strong { display: block; overflow: hidden; color: var(--project-ink); font-size: 10px; font-weight: 750; text-overflow: ellipsis; white-space: nowrap; }
        .client-copy small { display: block; margin-top: 3px; color: #8b92a1; font-size: 8px; }
        .project-status { display: inline-flex; align-items: center; gap: 5px; flex: 0 0 auto; padding: 5px 7px; border: 1px solid #dedfff; border-radius: 999px; background: #f2f1ff; color: var(--project-indigo); font-size: 8px; font-weight: 750; white-space: nowrap; }
        .project-status.status-retainer { border-color: #ceeee7; background: #edf9f6; color: #087d72; }
        .status-pulse { width: 6px; height: 6px; border-radius: 50%; background: var(--project-indigo); box-shadow: 0 0 0 3px rgba(79,70,229,.12); }
        .portfolio-title-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-top: 18px; }
        .portfolio-title-row h3 { margin: 0; font-size: 15px; font-weight: 760; letter-spacing: -.04em; line-height: 1.25; }
        .portfolio-client-name { margin: 4px 0 0; color: var(--project-muted); font-size: 9px; }
        .project-menu-icon { display: grid; place-items: center; flex: 0 0 auto; width: 27px; height: 27px; border: 1px solid var(--project-line); border-radius: 8px; color: #737d90; }
        .progress-section { margin-top: 16px; }
        .progress-label-row { display: flex; align-items: center; justify-content: space-between; color: #727b8d; font-size: 9px; }
        .progress-label-row strong { color: var(--project-ink); font-size: 10px; font-weight: 800; }
        .progress-track { height: 7px; margin-top: 7px; overflow: hidden; border-radius: 99px; background: #eceef4; }
        .progress-fill { height: 100%; border-radius: inherit; background: linear-gradient(90deg, #4F46E5 0%, #7771f1 52%, #0D9488 100%); box-shadow: 0 0 10px rgba(79,70,229,.18); }
        .progress-fill-complete { background: linear-gradient(90deg, #0D9488, #4fc9b6); box-shadow: 0 0 10px rgba(13,148,136,.18); }
        .progress-foot { display: flex; align-items: center; justify-content: space-between; margin-top: 6px; color: #9299a7; font-size: 8px; }
        .progress-foot svg { color: var(--project-teal); }
        .budget-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 15px; }
        .budget-item { padding: 10px; border: 1px solid var(--project-line); border-radius: 9px; background: #fcfcfe; }
        .budget-item span { display: block; color: #7d8596; font-size: 8px; font-weight: 650; }
        .budget-item strong { display: block; margin-top: 5px; color: var(--project-ink); font-size: 14px; font-weight: 800; letter-spacing: -.04em; }
        .escrow-item { border-color: #dcefe9; background: #f7fcfa; }
        .escrow-item strong { color: #087d72; }
        .milestone-tag { display: flex; align-items: center; gap: 9px; width: 100%; min-height: 49px; margin-top: 11px; padding: 8px 9px; border: 1px solid #e4e3ff; border-radius: 10px; background: #f8f7ff; text-align: left; cursor: pointer; transition: border-color .16s ease, background .16s ease; }
        .milestone-tag:hover { border-color: #bfbcff; background: #f3f2ff; }
        .milestone-spark { display: grid; place-items: center; flex: 0 0 auto; width: 26px; height: 26px; border-radius: 8px; background: #eeedff; color: var(--project-indigo); }
        .milestone-copy { flex: 1; min-width: 0; }
        .milestone-copy small { display: block; color: var(--project-indigo); font-size: 7px; font-weight: 850; letter-spacing: .1em; }
        .milestone-copy strong { display: block; overflow: hidden; margin-top: 2px; color: var(--project-ink); font-size: 9px; font-weight: 720; text-overflow: ellipsis; white-space: nowrap; }
        .milestone-arrow { flex: 0 0 auto; color: #8583ce; transition: transform .16s ease; }
        .milestone-tag:hover .milestone-arrow { transform: translateX(2px); }
        .portfolio-card-footer { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 13px; }
        .team-stack { display: flex; align-items: center; min-width: 0; }
        .team-avatar, .team-overflow { display: grid; place-items: center; width: 23px; height: 23px; margin-right: -5px; border: 2px solid #fff; border-radius: 50%; background: #dfe3f4; color: #45506a; font-size: 7px; font-weight: 800; }
        .team-avatar-1 { background: #e7e4fb; color: #554ca4; }
        .team-avatar-2 { background: #dff2ed; color: #286f62; }
        .team-avatar-3 { background: #f3e7dd; color: #936347; }
        .team-overflow { background: #f0f1f5; color: #70798b; }
        .team-count { display: inline-flex; align-items: center; gap: 4px; margin-left: 11px; color: #70798a; font-size: 8px; white-space: nowrap; }
        .due-date { display: inline-flex; align-items: center; gap: 5px; color: #70798a; font-size: 8px; white-space: nowrap; }
        .due-date svg { color: #858da0; }
        .scope-open-button { display: flex; align-items: center; justify-content: space-between; width: 100%; margin-top: 13px; padding: 9px 0 0; border: 0; border-top: 1px solid #eff0f4; background: transparent; color: var(--project-ink) !important; font-size: 9px !important; font-weight: 750; cursor: pointer; }
        .scope-open-button svg { color: var(--project-indigo); transition: transform .16s ease; }
        .scope-open-button:hover svg { transform: translate(2px,-2px); }
        .project-empty { grid-column: 1 / -1; padding: 48px 20px; border: 1px dashed #dce0e8; border-radius: 14px; background: #fff; color: var(--project-muted); text-align: center; font-size: 11px; }
        .project-empty strong { display: block; margin-bottom: 5px; color: var(--project-ink); font-size: 13px; }
        .detail-progress-card { padding: 13px; border: 1px solid var(--project-line); border-radius: 11px; background: #fbfbfd; }
        .detail-progress-header { display: flex; justify-content: space-between; color: #6d7689; font-size: 9px; }
        .detail-progress-header strong { color: var(--project-ink); }
        .detail-due { display: inline-flex; align-items: center; gap: 5px; margin-top: 9px; color: #778093; font-size: 8px; }
        .detail-stat-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 8px; margin-top: 12px; }
        .detail-stat-grid > div { padding: 11px; border: 1px solid var(--project-line); border-radius: 9px; }
        .detail-stat-grid span { display: block; color: #7a8292; font-size: 8px; }
        .detail-stat-grid strong { display: block; margin-top: 5px; font-size: 13px; letter-spacing: -.03em; }
        .detail-milestone { display: flex; align-items: center; gap: 9px; margin-top: 12px; padding: 11px; border: 1px solid #e4e3ff; border-radius: 10px; background: #f8f7ff; }
        .detail-milestone-icon { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 8px; background: #eeedff; color: var(--project-indigo); }
        .detail-milestone > span:nth-child(2) { flex: 1; }
        .detail-milestone small, .detail-milestone strong { display: block; }
        .detail-milestone small { color: var(--project-indigo); font-size: 7px; font-weight: 800; letter-spacing: .1em; }
        .detail-milestone strong { margin-top: 3px; font-size: 9px; }
        .detail-clock { color: #868e9d; }
        .projects-page button:focus-visible, .projects-page a:focus-visible, .projects-page input:focus-visible { outline: 3px solid rgba(79,70,229,.42); outline-offset: 2px; }
        .dark .projects-page {
          --project-ink: #e2e8f0;
          --project-indigo: #818cf8;
          --project-teal: #2dd4bf;
          --project-muted: #94a3b8;
          --project-line: #334155;
          background: #0b1120;
        }
        .dark .projects-page .project-topbar { background: #070d19; }
        .dark .projects-page .project-user-avatar { background: #312e81; color: #e0e7ff; }
        .dark .projects-page .project-metric-card,
        .dark .projects-page .project-filter-group,
        .dark .projects-page .portfolio-card,
        .dark .projects-page .project-empty { border-color: #273449; background: #111827; }
        .dark .projects-page .portfolio-card-complete { background: linear-gradient(180deg, #111827 0%, #10211f 100%); }
        .dark .projects-page .project-metric-label,
        .dark .projects-page .project-filter,
        .dark .projects-page .client-copy small,
        .dark .projects-page .progress-label-row,
        .dark .projects-page .progress-foot,
        .dark .projects-page .budget-item span,
        .dark .projects-page .team-count,
        .dark .projects-page .due-date,
        .dark .projects-page .detail-progress-header,
        .dark .projects-page .detail-due,
        .dark .projects-page .detail-stat-grid span,
        .dark .projects-page .detail-clock { color: var(--project-muted) !important; }
        .dark .projects-page .project-filter[aria-pressed="true"] { background: #4f46e5; color: #fff !important; }
        .dark .projects-page .project-metric-icon.navy { background: #1e293b; }
        .dark .projects-page .project-search input,
        .dark .projects-page .budget-item,
        .dark .projects-page .detail-progress-card { border-color: var(--project-line); background: #0f172a; }
        .dark .projects-page .project-search input { color: #e2e8f0; }
        .dark .projects-page .progress-track { background: #293548; }
        .dark .projects-page .milestone-tag,
        .dark .projects-page .detail-milestone { border-color: #37356b; background: #1a1b36; }
        .dark .projects-page .milestone-spark,
        .dark .projects-page .detail-milestone-icon { background: #29264a; }
        .dark .projects-page .scope-open-button { border-top-color: var(--project-line); }
        .dark .projects-page .project-menu-icon { color: #94a3b8; }
        @media (max-width: 1080px) { .project-card-grid { grid-template-columns: repeat(2,minmax(0,1fr)); } .project-nav { gap: 0; } .project-nav a { padding-inline: 8px; } }
        @media (max-width: 700px) {
          .project-topbar-inner { min-height: 58px; padding-inline: 14px; }
          .project-workspace-name, .project-brand-divider, .project-nav { display: none; }
          .project-shell { padding: 17px 13px 34px; }
          .project-heading { align-items: flex-start; flex-direction: column; gap: 14px; padding: 24px 0 18px; }
          .project-heading h1 { font-size: 31px; }
          .project-heading .button-primary { width: 100%; }
          .project-metrics { grid-template-columns: 1fr; gap: 9px; margin-bottom: 20px; }
          .project-metric-card { min-height: 95px; padding: 13px 14px; }
          .project-metric-value { margin-top: 6px; font-size: 22px; }
          .project-metric-foot { margin-top: 5px; }
          .project-grid-toolbar { align-items: stretch; flex-direction: column; }
          .project-grid-actions { align-items: stretch; flex-direction: column; }
          .project-filter-group { width: 100%; }
          .project-filter { flex: 1; justify-content: center; }
          .project-search { min-width: 0; width: 100%; }
          .project-card-grid { grid-template-columns: 1fr; gap: 12px; }
          .portfolio-card { padding: 14px; }
          .detail-stat-grid { grid-template-columns: 1fr; }
        }
        @media (prefers-reduced-motion: reduce) { .projects-page *, .projects-page *::before, .projects-page *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; animation-duration: .01ms !important; animation-iteration-count: 1 !important; } }
      `}</style>

      <header className="project-topbar">
        <div className="project-topbar-inner">
          <a className="project-brand" href="#" aria-label="FlexSpace portal home"><span className="project-brand-mark">F.</span><span className="project-brand-name">FlexSpace</span><span className="project-brand-divider" /><span className="project-workspace-name">Client workspace</span></a>
          <nav className="project-nav" aria-label="Main navigation"><a href="#overview">Overview</a><a href="#projects" aria-current="page"><LayoutGrid size={13} />Projects</a><a href="#invoices">Invoices</a></nav>
          <div className="project-user"><span className="project-user-avatar" aria-hidden="true">AM</span><span><p className="project-user-name">Alex Morgan</p><p className="project-user-role">Studio owner</p></span></div>
        </div>
      </header>

      <main className="project-shell" id="projects">
        <section className="project-heading" aria-labelledby="project-page-title">
          <div><p className="project-eyebrow"><Building2 size={12} />FlexSpace / Client engagements</p><h1 id="project-page-title">Project Portfolios</h1><p className="project-heading-copy">Contract scopes, milestone delivery, and escrow at a glance.</p></div>
          <button className="button-primary" type="button" onClick={() => { setDialogProject(undefined); setIsCreateOpen(true); }}><Plus size={15} />Create New Project Scope</button>
        </section>

        <section className="project-metrics" aria-label="Portfolio summary">
          <article className="project-metric-card"><div className="project-metric-top"><p className="project-metric-label">Total active contracts</p><span className="project-metric-icon navy"><FileText size={15} /></span></div><strong className="project-metric-value">{String(counts.active).padStart(2, "0")}</strong><div className="project-metric-foot">Across enterprise client teams <span className="project-metric-trend"><ArrowUpRight size={12} /> Active</span></div></article>
          <article className="project-metric-card"><div className="project-metric-top"><p className="project-metric-label">Aggregated pipeline value</p><span className="project-metric-icon"><CircleDollarSign size={16} /></span></div><strong className="project-metric-value">{currency(projects.filter((project) => project.category === "active").reduce((sum, project) => sum + project.budget, 0))}</strong><div className="project-metric-foot">Committed across active scopes <span className="project-metric-trend"><Activity size={12} /> In delivery</span></div></article>
          <article className="project-metric-card"><div className="project-metric-top"><p className="project-metric-label">Completed projects</p><span className="project-metric-icon teal"><Wallet size={16} /></span></div><strong className="project-metric-value">{String(counts.completed).padStart(2, "0")}</strong><div className="project-metric-foot">Projects delivered <span className="project-metric-trend"><CheckCircle2 size={12} /> Complete</span></div></article>
        </section>

        <section aria-labelledby="portfolio-grid-title">
          {createError && <p className="project-empty text-rose-600" role="alert">{createError}</p>}
          <div className="project-grid-toolbar">
            <div className="project-grid-heading"><h2 id="portfolio-grid-title">Client portfolios</h2><span>{filteredProjects.length} of {projects.length} scopes</span></div>
            <div className="project-grid-actions">
              <div className="project-filter-group" role="group" aria-label="Filter project portfolios">
                {PORTFOLIO_FILTERS.map((filter) => <button className="project-filter" key={filter.id} type="button" aria-pressed={activeFilter === filter.id} onClick={() => setActiveFilter(filter.id)}>{filter.label}<span className="project-filter-count">{counts[filter.id]}</span></button>)}
              </div>
              <label className="project-search"><Search size={14} aria-hidden="true" /><input type="search" value={searchQuery} onChange={(event) => updateProjectSearch(event.target.value)} placeholder="Search client or project" aria-label="Search clients and projects" /></label>
            </div>
          </div>

          <motion.div className="project-card-grid" layout>
            {isLoading ? (
              <div className="project-empty flex items-center justify-center gap-2 py-16">
                <Loader2 className="size-5 animate-spin text-indigo-600" />
                <span>Loading active project scopes from database...</span>
              </div>
            ) : error ? (
              <div className="project-empty">
                <strong>Failed to load projects</strong>
                <p className="text-xs text-rose-600 mt-1">{error}</p>
              </div>
            ) : (
              <AnimatePresence initial={false} mode="popLayout">
                {filteredProjects.length ? filteredProjects.map((project, index) => <ProjectCard key={project.id || project._id} project={project} index={index} onOpen={(selected) => { setIsCreateOpen(false); setDialogProject(selected); }} />) : <motion.div key="empty" className="project-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><strong>No active project scopes found.</strong>Try another client name or switch the portfolio filter.</motion.div>}
              </AnimatePresence>
            )}
          </motion.div>
        </section>
      </main>

      <AnimatePresence>
        {isCreateOpen && (
          <ProjectScopeModal 
            isOpen={isCreateOpen} 
            onClose={() => setIsCreateOpen(false)} 
            onSubmit={handleCreate}
          />
        )}
        {dialogProject && <ProjectDialog key={dialogProject.id} project={dialogProject} onClose={() => setDialogProject(undefined)} onCreate={handleCreate} />}
      </AnimatePresence>
    </div>
  );
}
