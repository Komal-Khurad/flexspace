import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom';
import ProjectScopeModal from '../components/modals/ProjectScopeModal';
import { AnimatePresence } from 'framer-motion';
import { API_BASE_URL } from '../config/api'


import {
  FileCheck2,
  Clock,
  CheckCircle2,
  Clock3,
  MessageSquare,
  ShieldCheck,
  Briefcase,
  Loader2,
} from 'lucide-react'

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const isProjectScopeModalOpen = isProjectModalOpen || location.state?.openProjectScope === true;
  const [dashboardData, setDashboardData] = useState(null);
  const [assets, setAssets] = useState([]);
  const [assetError, setAssetError] = useState(null);
  const [createError, setCreateError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  function closeProjectScopeModal() {
    setIsProjectModalOpen(false);
    if (location.state?.openProjectScope) {
      navigate(`${location.pathname}${location.search}${location.hash}`, {
        replace: true,
        state: null,
      });
    }
  }

  useEffect(() => {
    const fetchDashboard = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('flexspace_token');
        const response = await fetch(`${API_BASE_URL}/dashboard`, {
          headers: {
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          }
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Failed to fetch dashboard overview');
        if (!Array.isArray(result.data?.projects) || !Array.isArray(result.data?.invoices)) {
          throw new Error('The dashboard response did not contain valid project and invoice lists.');
        }
        setDashboardData(result.data);

        const projectAssets = await Promise.all(result.data.projects.map(async (project) => {
          try {
            const assetResponse = await fetch(`${API_BASE_URL}/assets/${project._id}`, {
              headers: {
                ...(token ? { 'Authorization': `Bearer ${token}` } : {})
              }
            });
            const assetResult = await assetResponse.json();
            if (!assetResponse.ok) throw new Error(assetResult.message || `Failed to fetch assets for ${project.title}`);
            if (!Array.isArray(assetResult.data)) throw new Error(`The asset response for ${project.title} was not a list.`);
            return assetResult.data.map((asset) => ({ ...asset, projectTitle: project.title }));
          } catch (assetFetchError) {
            console.error(assetFetchError);
            setAssetError(assetFetchError.message || 'Some project assets could not be loaded.');
            return [];
          }
        }));
        setAssets(projectAssets.flat());
      } catch (err) {
        console.error(err);
        setError(err.message || 'Failed to load dashboard data from database.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const metrics = dashboardData?.metrics || { totalActiveContracts: 0, aggregatedPipelineValue: 0, paidRevenue: 0, pendingInvoicesCount: 0 };
  const projects = dashboardData?.projects || [];
  const invoices = dashboardData?.invoices || [];
  const activeProject = projects.find((project) => project.status === 'Active') || null;
  const milestones = activeProject?.milestones || [];

  const handleExportReport = () => {
    const csvContent = "data:text/csv;charset=utf-8,Metric,Value\nActive Contracts," + metrics.totalActiveContracts + "\nTotal Project Pipeline,$" + metrics.aggregatedPipelineValue + "\nPaid Revenue,$" + metrics.paidRevenue + "\nPending Invoices," + metrics.pendingInvoicesCount + "\n";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "FlexSpace-Overview-Report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const currency = (val) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(val || 0);
  const dateLabel = (value) => value ? new Date(value).toLocaleDateString() : 'No due date';

  const createProject = async (formData) => {
    setCreateError(null);
    try {
      const token = localStorage.getItem('flexspace_token');
      const response = await fetch(`${API_BASE_URL}/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          title: formData.title,
          client: formData.client,
          budget: Number(formData.budget),
          milestones: formData.milestone
            ? [{ title: formData.milestone, dueDate: new Date().toISOString() }]
            : []
        })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Failed to create project');
      setDashboardData((current) => ({
        ...current,
        projects: [result.data, ...(current?.projects || [])],
        metrics: {
          ...current?.metrics,
          totalActiveContracts: (current?.metrics?.totalActiveContracts || 0) + 1,
          aggregatedPipelineValue: (current?.metrics?.aggregatedPipelineValue || 0) + (result.data.budget || 0)
        }
      }));
      closeProjectScopeModal();
    } catch (createError) {
      console.error(createError);
      setCreateError(createError.message || 'Failed to create project.');
    }
  };


  return (
    <div className="dashboard-overview space-y-6 p-4 sm:p-6 md:p-8 lg:p-10">
      {/* Page Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Workspace Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">Welcome back, {dashboardData?.user?.name || "there"}. Here is your client studio overview.</p>
        </div>
        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <button type="button" onClick={handleExportReport} className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 sm:w-auto">
            Export Report
          </button>
          <button type="button" onClick={() => setIsProjectModalOpen(true)} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-500 sm:w-auto">
            + New Project Scope
          </button>
        </div>
      </div>
      {createError && <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700" role="alert">{createError}</p>}

      {isLoading ? (
        <div className="flex items-center justify-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <Loader2 className="size-6 animate-spin text-indigo-600" />
          <span className="ml-2 text-sm font-semibold text-slate-600">Loading live studio database metrics...</span>
        </div>
      ) : error ? (
        <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-red-600 text-sm">
          <strong>Database Connection Warning: </strong> {error}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <div className="flex items-center justify-between"><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Contracts</p><ShieldCheck className="size-4 text-emerald-600" /></div>
              <h3 className="text-2xl font-bold text-slate-900 mt-3">{metrics.totalActiveContracts}</h3>
              <p className="text-xs font-medium text-slate-500 mt-2">Current database project count</p>
            </div>
            <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <div className="flex items-center justify-between"><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Project Pipeline</p><Briefcase className="size-4 text-indigo-600" /></div>
              <h3 className="text-2xl font-bold text-slate-900 mt-3">{currency(metrics.aggregatedPipelineValue)}</h3>
              <p className="text-xs font-medium text-slate-500 mt-2">Across active corporate scopes</p>
            </div>
            <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <div className="flex items-center justify-between"><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Paid Revenue</p><Clock className="size-4 text-amber-600" /></div>
              <h3 className="text-2xl font-bold text-slate-900 mt-3">{currency(metrics.paidRevenue)}</h3>
              <p className="text-xs font-medium text-slate-500 mt-2">Recorded from paid invoices</p>
            </div>
            <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <div className="flex items-center justify-between"><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pending Invoices</p><FileCheck2 className="size-4 text-rose-600" /></div>
              <h3 className="text-2xl font-bold text-slate-900 mt-3">{metrics.pendingInvoicesCount} Invoices</h3>
              <p className="text-xs font-medium text-slate-500 mt-2">Awaiting client sign-off</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Active Project Roadmap &amp; Milestones</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{activeProject ? `${activeProject.client} · ${activeProject.title}` : "No active project selected"}</p>
                </div>
                {activeProject && <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600"><span className="size-1.5 rounded-full bg-indigo-600 animate-pulse" />{activeProject.status}</span>}
              </div>
              {activeProject ? (
                <div className="relative pl-6 space-y-4 before:absolute before:bottom-3 before:top-3 before:left-2.5 before:w-0.5 before:bg-slate-100">
                  {milestones.length ? milestones.map((milestone) => {
                    const isComplete = milestone.status === 'Completed';
                    const isInProgress = milestone.status === 'InProgress';
                    return (
                      <div className="relative flex items-start gap-4" key={milestone._id || milestone.title}>
                        <span className={`absolute -left-6 flex size-5 items-center justify-center rounded-full text-white shadow-sm ring-4 ring-white ${isComplete ? 'bg-emerald-600' : isInProgress ? 'bg-indigo-600' : 'bg-slate-300'}`}>
                          {isComplete ? <CheckCircle2 className="size-3" /> : <Clock3 className="size-3" />}
                        </span>
                        <div className="flex-1 rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div><span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 mb-1">{milestone.status}</span><h3 className="text-sm font-bold text-slate-900">{milestone.title}</h3></div>
                            <p className="text-[11px] text-slate-500">{dateLabel(milestone.dueDate)}</p>
                          </div>
                        </div>
                      </div>
                    );
                  }) : <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">No milestones have been recorded for this project.</p>}
                </div>
              ) : <p className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">No active project records found.</p>}
            </div>

            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
                <div className="flex items-center justify-between"><h2 className="text-base font-bold text-slate-900">Creative Asset Approvals</h2><span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-600">{assets.length} Assets</span></div>
                {assetError && <p className="text-xs text-rose-600" role="alert">{assetError}</p>}
                <div className="space-y-3">
                  {assets.length ? assets.map((asset) => (
                    <div key={asset._id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                      <div className="size-12 shrink-0 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs"><FileCheck2 className="size-4" /></div>
                      <div className="min-w-0 flex-1"><h4 className="text-xs font-bold text-slate-900 truncate">{asset.assetName}</h4><p className="text-[11px] text-slate-500">{asset.projectTitle} · {asset.status}</p></div>
                      <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-white px-2 py-1 rounded-lg border border-slate-200"><MessageSquare className="size-3 text-slate-400" /><span>{asset.threads?.length || 0}</span></div>
                    </div>
                  )) : <p className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-500">No asset reviews are currently available.</p>}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
                <div className="flex items-center justify-between"><h2 className="text-base font-bold text-slate-900">Recent Invoices Ledger</h2><button type="button" onClick={() => navigate('/invoices')} className="text-xs font-semibold text-indigo-600 hover:text-indigo-500">View all</button></div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead><tr className="border-b border-slate-100 text-slate-400 font-medium"><th className="pb-2.5">ID / Client</th><th className="pb-2.5 text-right">Amount</th><th className="pb-2.5 text-right">Status</th></tr></thead>
                    <tbody className="divide-y divide-slate-50">
                      {invoices.length ? invoices.slice(0, 4).map((invoice) => {
                        const project = projects.find((item) => String(item._id) === String(invoice.projectId));
                        return <tr className="transition hover:bg-slate-50/50" key={invoice._id}><td className="py-3"><p className="font-bold text-slate-900">{String(invoice._id).slice(-8)}</p><p className="text-[11px] text-slate-500">{project?.client || 'Project unavailable'}</p></td><td className="py-3 text-right font-semibold text-slate-900">{currency(invoice.amount)}</td><td className="py-3 text-right"><span className="inline-block rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-700">{invoice.status}</span></td></tr>;
                      }) : <tr><td className="py-5 text-center text-slate-500" colSpan={3}>No active invoice records found for this project scope.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
      <AnimatePresence>
        {isProjectScopeModalOpen && (
          <ProjectScopeModal
            isOpen={isProjectScopeModalOpen}
            onClose={closeProjectScopeModal}
            onSubmit={createProject}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
