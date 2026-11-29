// "use client";

import ProjectScopeModal from '../components/modals/ProjectScopeModal';

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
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

const INITIAL_PROJECTS = [
  {
    id: "FS-2941",
    client: "Nike, Inc.",
    initials: "N",
    title: "Mobile Application Redesign",
    category: "active",
    status: "In progress",
    progress: 64,
    budget: 24500,
    escrowed: 12000,
    nextMilestone: "UI Refinement Sprint",
    dueDate: "Dec 12, 2026",
    team: ["AM", "JK", "LS", "RT"],
    summary: "Redesigning the athlete shopping journey across iOS and Android, with a focus on streamlined discovery and checkout.",
  },
  {
    id: "FS-2937",
    client: "Meridian Health Group",
    initials: "MH",
    title: "Patient Portal Experience",
    category: "active",
    status: "In progress",
    progress: 48,
    budget: 38000,
    escrowed: 19000,
    nextMilestone: "Clinical Workflows Handoff",
    dueDate: "Dec 18, 2026",
    team: ["AM", "CP", "DK", "EW", "ML", "TR"],
    summary: "A secure, accessible patient experience that connects care teams and patients across appointments, records, and follow-ups.",
  },
  {
    id: "FS-2928",
    client: "Atlas Finance Corporation",
    initials: "AF",
    title: "Investment Dashboard",
    category: "active",
    status: "In progress",
    progress: 82,
    budget: 52000,
    escrowed: 26000,
    nextMilestone: "QA & Compliance Review",
    dueDate: "Dec 05, 2026",
    team: ["AM", "NP", "SG", "TY", "VL"],
    summary: "A high-clarity portfolio dashboard for institutional clients, with detailed performance views and compliance-ready reporting.",
  },
  {
    id: "FS-2915",
    client: "Northstar Retail, Inc.",
    initials: "NR",
    title: "Omnichannel Commerce",
    category: "active",
    status: "In progress",
    progress: 35,
    budget: 31200,
    escrowed: 15600,
    nextMilestone: "Checkout Usability Sprint",
    dueDate: "Jan 08, 2027",
    team: ["AM", "BC", "JP", "MK"],
    summary: "Unifying the retail storefront and in-store purchase journey into one consistent customer experience.",
  },
  {
    id: "FS-2898",
    client: "Openfield Energy Partners",
    initials: "OE",
    title: "ESG Reporting Suite",
    category: "active",
    status: "In progress",
    progress: 71,
    budget: 46800,
    escrowed: 23400,
    nextMilestone: "Executive Dashboard Sign-off",
    dueDate: "Dec 15, 2026",
    team: ["AM", "AH", "KM", "PR", "SO"],
    summary: "A reporting platform that turns complex sustainability data into clear, auditable executive decisions.",
  },
  {
    id: "FS-2864",
    client: "Vantage Works International",
    initials: "VW",
    title: "Enterprise Design System",
    category: "completed",
    status: "Retainer active",
    progress: 100,
    budget: 18500,
    escrowed: 0,
    nextMilestone: "Quarterly Retainer Review",
    dueDate: "Jan 15, 2027",
    team: ["AM", "EM", "JL"],
    summary: "A scalable system of components and guidance now maintained through an ongoing product design retainer.",
  },
];

const PORTFOLIO_FILTERS = [
  { id: "all", label: "All portfolios" },
  { id: "active", label: "Active" },
  { id: "completed", label: "Completed" },
];

const currency = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

function ProjectCard({ project, index, onOpen }) {
  const isComplete = project.category === "completed";
  const teamLabel = `${project.team.length} team ${project.team.length === 1 ? "member" : "members"}`;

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
        <div className="budget-item"><span>Total scope</span><strong>{currency(project.budget)}</strong></div>
        <div className="budget-item escrow-item"><span>Escrowed</span><strong>{currency(project.escrowed)}</strong></div>
      </div>

      <button className="milestone-tag" type="button" onClick={() => onOpen(project)} aria-label={`Open ${project.title}; next up: ${project.nextMilestone}`}>
        <span className="milestone-spark"><Sparkles size={13} /></span>
        <span className="milestone-copy"><small>{isComplete ? "RETainer milestone" : "NEXT UP"}</small><strong>{project.nextMilestone}</strong></span>
        <ArrowRight size={14} className="milestone-arrow" />
      </button>

      <div className="portfolio-card-footer">
        <div className="team-stack" aria-label={teamLabel}>
          {project.team.slice(0, 4).map((member, memberIndex) => <span className={`team-avatar team-avatar-${memberIndex}`} key={`${project.id}-${member}`}>{member}</span>)}
          {project.team.length > 4 && <span className="team-overflow">+{project.team.length - 4}</span>}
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
            <div className="detail-stat-grid"><div><span>Total contract scope</span><strong>{currency(project.budget)}</strong></div><div><span>Deposit escrow</span><strong>{currency(project.escrowed)}</strong></div><div><span>Assigned team</span><strong>{project.team.length} members</strong></div></div>
            <div className="detail-milestone"><span className="detail-milestone-icon"><ShieldCheck size={15} /></span><span><small>{project.category === "completed" ? "RETAINER MILESTONE" : "NEXT MILESTONE"}</small><strong>{project.nextMilestone}</strong></span><Clock3 size={15} className="detail-clock" /></div>
            <div className="dialog-actions"><button className="button-quiet" type="button" onClick={onClose}>Close</button><button className="button-primary" type="button" onClick={onClose}>Open collaboration space <ArrowUpRight size={14} /></button></div>
          </div>
        )}
      </motion.section>
    </motion.div>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState(INITIAL_PROJECTS);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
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

  const handleCreate = (project) => {
    setProjects((current) => [project, ...current]);
    setActiveFilter("all");
    setSearchQuery("");
    setIsCreateOpen(false);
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
        .dialog-backdrop { position: fixed; z-index: 30; inset: 0; display: grid; place-items: center; padding: 18px; background: rgba(7, 14, 30, .48); backdrop-filter: blur(5px); }
        .project-dialog { width: min(100%, 520px); max-height: min(90vh, 760px); overflow: auto; border: 1px solid rgba(255,255,255,.65); border-radius: 17px; background: #fff; box-shadow: 0 30px 90px rgba(7,14,30,.25); }
        .dialog-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; padding: 20px 21px 16px; border-bottom: 1px solid var(--project-line); }
        .dialog-eyebrow { margin: 0 0 5px; color: var(--project-indigo); font-size: 8px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
        .dialog-heading h2 { margin: 0; font-size: 20px; letter-spacing: -.045em; }
        .dialog-close { display: grid; place-items: center; width: 31px; height: 31px; border: 1px solid var(--project-line); border-radius: 9px; background: #fff; color: #6f788b; cursor: pointer; }
        .dialog-close:hover { background: #f6f6fa; color: var(--project-ink); }
        .scope-form, .scope-detail-content { padding: 17px 21px 20px; }
        .dialog-description { margin: 0 0 16px; color: var(--project-muted); font-size: 10px; line-height: 1.6; }
        .scope-form label { display: block; margin-top: 12px; color: #3d4659; font-size: 9px; font-weight: 700; }
        .scope-form input { display: block; width: 100%; height: 38px; margin-top: 6px; padding: 0 11px; border: 1px solid #dfe2ea; border-radius: 8px; outline: none; background: #fff; color: var(--project-ink); font-size: 10px; }
        .scope-form input:focus { border-color: var(--project-indigo); box-shadow: 0 0 0 3px rgba(79,70,229,.1); }
        .scope-form input::placeholder { color: #9aa1ae; }
        .scope-form input[readonly] { background: #f8f9fb; color: #768094; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .dialog-actions { display: flex; align-items: center; justify-content: flex-end; gap: 9px; margin-top: 19px; padding-top: 15px; border-top: 1px solid var(--project-line); }
        .button-quiet { min-height: 37px; padding: 0 13px; border: 1px solid var(--project-line); border-radius: 9px; background: #fff; color: #596276 !important; font-size: 9px !important; font-weight: 700; cursor: pointer; }
        .button-quiet:hover { background: #f7f8fa; }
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
          <article className="project-metric-card"><div className="project-metric-top"><p className="project-metric-label">Completed retainers</p><span className="project-metric-icon teal"><Wallet size={16} /></span></div><strong className="project-metric-value">08</strong><div className="project-metric-foot">Long-term client partnerships <span className="project-metric-trend"><CheckCircle2 size={12} /> Renewing</span></div></article>
        </section>

        <section aria-labelledby="portfolio-grid-title">
          <div className="project-grid-toolbar">
            <div className="project-grid-heading"><h2 id="portfolio-grid-title">Client portfolios</h2><span>{filteredProjects.length} of {projects.length} scopes</span></div>
            <div className="project-grid-actions">
              <div className="project-filter-group" role="group" aria-label="Filter project portfolios">
                {PORTFOLIO_FILTERS.map((filter) => <button className="project-filter" key={filter.id} type="button" aria-pressed={activeFilter === filter.id} onClick={() => setActiveFilter(filter.id)}>{filter.label}<span className="project-filter-count">{counts[filter.id]}</span></button>)}
              </div>
              <label className="project-search"><Search size={14} aria-hidden="true" /><input type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search client or project" aria-label="Search clients and projects" /></label>
            </div>
          </div>

          <motion.div className="project-card-grid" layout>
            <AnimatePresence initial={false} mode="popLayout">
              {filteredProjects.length ? filteredProjects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} onOpen={(selected) => { setIsCreateOpen(false); setDialogProject(selected); }} />) : <motion.div key="empty" className="project-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><strong>No matching project scopes</strong>Try another client name or switch the portfolio filter.</motion.div>}
            </AnimatePresence>
          </motion.div>
        </section>
      </main>

      <AnimatePresence>
        {isCreateOpen && (
          <ProjectScopeModal 
            isOpen={isCreateOpen} 
            onClose={() => setIsCreateOpen(false)} 
            onSubmit={(formData) => {
              handleCreate({
                id: `FS-${Math.floor(2900 + Math.random() * 700)}`,
                client: formData.client,
                initials: formData.client.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase(),
                title: formData.title,
                category: "active",
                status: "Scope drafted",
                progress: 0,
                budget: formData.budget,
                escrowed: Math.round(formData.budget / 2),
                nextMilestone: formData.milestone,
                dueDate: "Date to be confirmed",
                team: ["AM"],
                summary: "New corporate project scope. Add a delivery plan and invite the client team to begin collaboration.",
              });
            }} 
          />
        )}
        {dialogProject && <ProjectDialog key={dialogProject.id} project={dialogProject} onClose={() => setDialogProject(undefined)} onCreate={handleCreate} />}
      </AnimatePresence>
    </div>
  );
}
