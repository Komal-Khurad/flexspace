import React from 'react'
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProjectScopeModal from '../components/modals/ProjectScopeModal';


import { 
  FolderKanban, 
  FileCheck2, 
  ReceiptText, 
  Clock, 
  CheckCircle2, 
  Clock3, 
  Lock, 
  ArrowUpRight, 
  MessageSquare, 
  CheckCircle, 
  AlertCircle, 
  DollarSign, 
  ShieldCheck, 
  Briefcase 
} from 'lucide-react'

export default function Dashboard() {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clientName, setClientName] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [budget, setBudget] = useState('');

  const handleExportReport = () => {
    const csvContent = "data:text/csv;charset=utf-8,Metric,Value\nActive Escrow Balance,$12450.00\nTotal Project Pipeline,$48200.00\nHours Logged,38.5 hrs\n";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "FlexSpace-Overview-Report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Page Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Workspace Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">Welcome back, Alex. Here is your client studio overview.</p>
        </div>
        <div className="flex items-center gap-3">
          <button type="button" onClick={handleExportReport} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
            Export Report
          </button>
          <button type="button" onClick={() => setIsModalOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-500">
            + New Project Scope
          </button>
        </div>
      </div>
      
      {/* Metrics Header Overview Card Rows */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Escrow Balance</p>
            <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="size-4" />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-slate-900 mt-3">$12,450.00</h3>
          <p className="text-xs font-medium text-emerald-600 mt-2 flex items-center gap-1">
            <span>+12% this month</span>
          </p>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Project Pipeline</p>
            <span className="flex size-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Briefcase className="size-4" />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-slate-900 mt-3">$48,200.00</h3>
          <p className="text-xs font-medium text-slate-500 mt-2">
            Across 4 active corporate clients
          </p>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Hours Logged (Sprint)</p>
            <span className="flex size-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock className="size-4" />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-slate-900 mt-3">38.5 hrs</h3>
          <p className="text-xs font-medium text-slate-500 mt-2">
            Target: 40 hrs (96% completed)
          </p>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pending Approvals</p>
            <span className="flex size-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <FileCheck2 className="size-4" />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-slate-900 mt-3">3 Assets</h3>
          <p className="text-xs font-medium text-rose-600 mt-2">
            Awaiting client review
          </p>
        </div>
      </div>

      {/* Main Dashboard Split Grid Layout (12 columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT SIDE (col-span-8): Active Project Roadmap & Milestones */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Active Project Roadmap & Milestones</h2>
              <p className="text-xs text-slate-500 mt-0.5">Acme Corp - SaaS Redesign Phase 2</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
              <span className="size-1.5 rounded-full bg-indigo-600 animate-pulse" />
              In Progress
            </span>
          </div>

          <div className="relative pl-6 space-y-8 before:absolute before:bottom-3 before:top-3 before:left-2.5 before:w-0.5 before:bg-slate-100">
            
            {/* Milestone 1 */}
            <div className="relative flex items-start gap-4">
              <span className="absolute -left-6 flex size-5 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm ring-4 ring-white">
                <CheckCircle2 className="size-3" />
              </span>
              <div className="flex-1 rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 mb-1">Completed</span>
                    <h3 className="text-sm font-bold text-slate-900">Wireframe Approval & User Flows</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-slate-900">$3,500.00 Payout</p>
                    <p className="text-[11px] text-slate-500">Delivered Oct 12</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Milestone 2 */}
            <div className="relative flex items-start gap-4">
              <span className="absolute -left-6 flex size-5 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm ring-4 ring-white">
                <CheckCircle2 className="size-3" />
              </span>
              <div className="flex-1 rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 mb-1">Completed</span>
                    <h3 className="text-sm font-bold text-slate-900">API Architecture Design</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-slate-900">$4,200.00 Payout</p>
                    <p className="text-[11px] text-slate-500">Delivered Oct 28</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Milestone 3 (Current) */}
            <div className="relative flex items-start gap-4">
              <span className="absolute -left-6 flex size-5 items-center justify-center rounded-full bg-indigo-600 text-white shadow-sm ring-4 ring-indigo-50">
                <Clock3 className="size-3" />
              </span>
              <div className="flex-1 rounded-xl border border-indigo-100 bg-indigo-50/30 p-4 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-md bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 mb-1">In Progress</span>
                    <h3 className="text-sm font-bold text-slate-900">Frontend Sprint 1: Core Layout & Component System</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-indigo-600">$5,800.00 Payout</p>
                    <p className="text-[11px] text-slate-500">Target: Nov 15</p>
                  </div>
                </div>
                <div className="mt-3 w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-indigo-600 h-full w-[70%]" />
                </div>
              </div>
            </div>

            {/* Milestone 4 (Locked) */}
            <div className="relative flex items-start gap-4">
              <span className="absolute -left-6 flex size-5 items-center justify-center rounded-full bg-slate-200 text-slate-500 ring-4 ring-white">
                <Lock className="size-3" />
              </span>
              <div className="flex-1 rounded-xl border border-slate-100 bg-white p-4 opacity-75">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 mb-1">Locked</span>
                    <h3 className="text-sm font-bold text-slate-700">QA Testing, Security Audit & Deployment</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-slate-700">$4,750.00 Payout</p>
                    <p className="text-[11px] text-slate-400">Target: Nov 30</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* RIGHT SIDE (col-span-4): Stack Two Vertical Widgets */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Widget 1: Creative Asset Approval Queue */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Creative Asset Approvals</h2>
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-600">3 Pending</span>
            </div>

            <div className="space-y-3">
              {/* Asset Item 1 */}
              <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/50 transition hover:bg-slate-50">
                <div className="size-12 shrink-0 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
                  UI
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-bold text-slate-900 truncate">Homepage UI Design v2.2</h4>
                  <p className="text-[11px] text-amber-600 font-medium">Awaiting Feedback</p>
                </div>
                <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-white px-2 py-1 rounded-lg border border-slate-200">
                  <MessageSquare className="size-3 text-slate-400" />
                  <span>4</span>
                </div>
              </div>

              {/* Asset Item 2 */}
              <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/50 transition hover:bg-slate-50">
                <div className="size-12 shrink-0 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-xs">
                  DB
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-bold text-slate-900 truncate">Database Schema Proposal</h4>
                  <p className="text-[11px] text-indigo-600 font-medium">Reviewing</p>
                </div>
                <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-white px-2 py-1 rounded-lg border border-slate-200">
                  <MessageSquare className="size-3 text-slate-400" />
                  <span>2</span>
                </div>
              </div>

              {/* Asset Item 3 */}
              <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/50 transition hover:bg-slate-50">
                <div className="size-12 shrink-0 rounded-lg bg-purple-100 flex items-center justify-center text-purple-600 font-bold text-xs">
                  BR
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-bold text-slate-900 truncate">Brand Guidelines Update</h4>
                  <p className="text-[11px] text-amber-600 font-medium">Awaiting Feedback</p>
                </div>
                <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-white px-2 py-1 rounded-lg border border-slate-200">
                  <MessageSquare className="size-3 text-slate-400" />
                  <span>1</span>
                </div>
              </div>
            </div>
          </div>

          {/* Widget 2: Recent Invoices Ledger */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Recent Invoices Ledger</h2>
              <button type="button" onClick={() => navigate('/invoices')} className="text-xs font-semibold text-indigo-600 hover:text-indigo-500">View all</button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-medium">
                    <th className="pb-2.5">ID / Client</th>
                    <th className="pb-2.5 text-right">Amount</th>
                    <th className="pb-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  <tr className="transition hover:bg-slate-50/50">
                    <td className="py-3">
                      <p className="font-bold text-slate-900">INV-2024-042</p>
                      <p className="text-[11px] text-slate-500">Acme Corp</p>
                    </td>
                    <td className="py-3 text-right font-semibold text-slate-900">$3,500.00</td>
                    <td className="py-3 text-right">
                      <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">Paid</span>
                    </td>
                  </tr>

                  <tr className="transition hover:bg-slate-50/50">
                    <td className="py-3">
                      <p className="font-bold text-slate-900">INV-2024-043</p>
                      <p className="text-[11px] text-slate-500">StellarPay</p>
                    </td>
                    <td className="py-3 text-right font-semibold text-slate-900">$4,200.00</td>
                    <td className="py-3 text-right">
                      <span className="inline-block rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">Pending</span>
                    </td>
                  </tr>

                  <tr className="transition hover:bg-slate-50/50">
                    <td className="py-3">
                      <p className="font-bold text-slate-900">INV-2024-039</p>
                      <p className="text-[11px] text-slate-500">Vortex Labs</p>
                    </td>
                    <td className="py-3 text-right font-semibold text-slate-900">$1,850.00</td>
                    <td className="py-3 text-right">
                      <span className="inline-block rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">Overdue</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>
      <ProjectScopeModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={(formData) => {
          console.log("Dashboard Form Submitted Data:", formData);
          alert(`Project Created: ${formData.title} for ${formData.client}`);
          setIsModalOpen(false);
        }} 
      />
    </div>
  )
}
