"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { API_BASE_URL } from "../config/api";
import {
  AlertCircle,
  ArrowDownToLine,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  Clock3,
  FileText,
  Search,
  Wallet,
  Loader2,
} from "lucide-react";

const FILTERS = [
  { id: "all", label: "All invoices" },
  { id: "paid", label: "Paid" },
  { id: "pending", label: "Pending approval" },
  { id: "overdue", label: "Overdue" },
];

const currency = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

const pdfText = (value) =>
  String(value)
    .normalize("NFKD")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/([\\()])/g, "\\$1");

function downloadPdfReceipt(invoice) {
  const lines = [
    "FLEXSPACE - INVOICE RECEIPT",
    `Invoice: ${invoice.id}`,
    `Client: ${invoice.client}`,
    `Project: ${invoice.project}`,
    `Due date: ${invoice.dueDate}`,
    `Payment status: ${invoice.status}`,
    `Invoice amount: ${currency(invoice.amount)}`,
  ];
  const stream = lines
    .map((line, index) => `BT /F1 ${index === 0 ? 18 : 10} Tf 48 ${752 - index * 27} Td (${pdfText(line)}) Tj ET`)
    .join("\n");
  const streamLength = new TextEncoder().encode(`${stream}\n`).length;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${streamLength} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(new TextEncoder().encode(pdf).length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const crossReferenceOffset = new TextEncoder().encode(pdf).length;
  const crossReferences = offsets
    .map((offset, index) => index === 0 ? "0000000000 65535 f \n" : `${String(offset).padStart(10, "0")} 00000 n \n`)
    .join("");
  pdf += `xref\n0 ${offsets.length}\n${crossReferences}trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${crossReferenceOffset}\n%%EOF`;

  const receiptUrl = URL.createObjectURL(new Blob([pdf], { type: "application/pdf" }));
  const downloadLink = document.createElement("a");
  downloadLink.href = receiptUrl;
  downloadLink.download = `${invoice.id}-receipt.pdf`;
  document.body.appendChild(downloadLink);
  downloadLink.click();
  downloadLink.remove();
  window.setTimeout(() => URL.revokeObjectURL(receiptUrl), 1000);
}

function StatusBadge({ status }) {
  const statusDetails = {
    Paid: { icon: CheckCircle2, className: "ledger-status-paid", label: "Paid" },
    "Pending Approval": { icon: Clock3, className: "ledger-status-pending", label: "Pending approval" },
    Overdue: { icon: AlertCircle, className: "ledger-status-overdue", label: "Overdue" },
  }[status];
  const Icon = statusDetails.icon;

  return (
    <motion.span
      key={status}
      className={`ledger-status ${statusDetails.className}`}
      initial={{ opacity: 0, scale: 0.88 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 26 }}
    >
      <Icon size={13} strokeWidth={2.2} />
      {statusDetails.label}
    </motion.span>
  );
}

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [profile, setProfile] = useState(null);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedInvoiceId, setExpandedInvoiceId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const fetchInvoices = async () => {
      try {
        const token = localStorage.getItem("flexspace_token");
        const response = await fetch(`${API_BASE_URL}/dashboard`, {
          signal: controller.signal,
          headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Failed to fetch invoices");
        if (!Array.isArray(result.data?.invoices) || !Array.isArray(result.data?.projects)) {
          throw new Error("The invoice response did not contain valid project and invoice lists.");
        }

        setProfile(result.data.user || null);
        const projectsById = new Map(result.data.projects.map((project) => [String(project._id), project]));
        setInvoices(result.data.invoices.map((invoice) => {
          const project = projectsById.get(String(invoice.projectId));
          const milestones = project?.milestones || [];
          const milestone = milestones.find((item) => item.status !== "Completed") || milestones[milestones.length - 1];
          const dueDate = invoice.dueDate ? new Date(invoice.dueDate) : null;
          const isOverdue = invoice.status === "Overdue";
          const daysOverdue = dueDate && isOverdue
            ? Math.max(1, Math.ceil((Date.now() - dueDate.getTime()) / 86400000))
            : 0;
          const client = project?.client || "Unknown client";

          return {
            ...invoice,
            id: String(invoice._id),
            client,
            initials: client.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase(),
            project: project?.title || "Project unavailable",
            milestones,
            milestone: milestone?.title || "No milestone linked",
            dueDate: dueDate && !Number.isNaN(dueDate.getTime()) ? dueDate.toLocaleDateString() : "No due date",
            issuedDate: invoice.createdAt ? new Date(invoice.createdAt).toLocaleDateString() : "Date unavailable",
            overdueLabel: daysOverdue ? `${daysOverdue} day${daysOverdue === 1 ? "" : "s"} overdue` : "",
            status: invoice.status === "Pending" ? "Pending Approval" : invoice.status,
          };
        }));
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          console.error(fetchError);
          setError(fetchError.message || "Failed to load invoices from the database.");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    fetchInvoices();
    return () => controller.abort();
  }, []);

  const filteredInvoices = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return invoices.filter((invoice) => {
      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "paid" && invoice.status === "Paid") ||
        (activeFilter === "pending" && invoice.status === "Pending Approval") ||
        (activeFilter === "overdue" && invoice.status === "Overdue");
      const matchesSearch =
        !normalizedQuery ||
        `${invoice.id} ${invoice.client} ${invoice.project} ${invoice.milestone}`.toLowerCase().includes(normalizedQuery);
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, invoices, searchQuery]);

  const invoiceRows = filteredInvoices.flatMap((invoice) => {
    const isExpanded = expandedInvoiceId === invoice.id;
    const rows = [
      <motion.tr
        key={invoice.id}
        layout
        className={`ledger-invoice-row${isExpanded ? " ledger-row-expanded" : ""}${invoice.status === "Overdue" ? " ledger-row-overdue" : ""}`}
        tabIndex={0}
        aria-expanded={isExpanded}
        onClick={() => setExpandedInvoiceId(isExpanded ? null : invoice.id)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setExpandedInvoiceId(isExpanded ? null : invoice.id);
          }
        }}
      >
        <td>
          <span className="ledger-id-cell">
            <span className="ledger-invoice-icon"><FileText size={15} /></span>
            <span><strong>{invoice.id}</strong><small>Issued {invoice.issuedDate}</small></span>
          </span>
        </td>
        <td>
          <span className="ledger-client-cell">
            <span className="ledger-client-mark">{invoice.initials}</span>
            <span><strong>{invoice.client}</strong><small>{invoice.project}</small></span>
          </span>
        </td>
        <td><span className="ledger-milestone">{invoice.milestone}</span></td>
        <td>
          <span className={`ledger-due-date${invoice.status === "Overdue" ? " ledger-date-overdue" : ""}`}>
            {invoice.status === "Overdue" ? <AlertCircle size={13} /> : <CalendarDays size={13} />}
            <span>{invoice.dueDate}{invoice.overdueLabel && <small>{invoice.overdueLabel}</small>}</span>
          </span>
        </td>
        <td><strong className="ledger-amount">{currency(invoice.amount)}</strong></td>
        <td><StatusBadge status={invoice.status} /></td>
        <td className="ledger-expand-cell"><ChevronDown size={16} className={isExpanded ? "ledger-chevron-open" : ""} aria-hidden="true" /></td>
      </motion.tr>,
    ];

    if (isExpanded) {
      rows.push(
        <motion.tr
          key={`${invoice.id}-details`}
          className="ledger-detail-row"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <td colSpan={7}>
            <motion.div
              className="ledger-detail-content"
              initial={{ height: 0, opacity: 0, y: -5 }}
              animate={{ height: "auto", opacity: 1, y: 0 }}
              exit={{ height: 0, opacity: 0, y: -5 }}
              transition={{ duration: 0.24, ease: "easeOut" }}
            >
              <div className="ledger-breakdown">
                <div className="ledger-breakdown-heading">
                  <div><span className="ledger-detail-kicker">Project milestones</span><h3>{invoice.project}</h3></div>
                  <span className="ledger-hours-total">{invoice.milestones.length} milestone{invoice.milestones.length === 1 ? "" : "s"}</span>
                </div>
                <div className="ledger-task-list">
                  {invoice.milestones.length ? invoice.milestones.map((milestone) => (
                    <div className="ledger-task-row" key={milestone._id || milestone.title}>
                      <span className="ledger-task-check"><CheckCircle2 size={12} /></span>
                      <span className="ledger-task-description"><strong>{milestone.title}</strong><small>{milestone.dueDate ? new Date(milestone.dueDate).toLocaleDateString() : "No due date"}</small></span>
                      <span className="ledger-task-hours">{milestone.status}</span>
                    </div>
                  )) : <p className="ledger-empty-state">No milestones are recorded for this project.</p>}
                </div>
                <div className="ledger-subtotal"><span>Invoice total</span><strong>{currency(invoice.amount)}</strong></div>
              </div>

              <aside className="ledger-payment-details" aria-label={`Payment details for ${invoice.id}`}>
                <div className="ledger-deposit-card">
                  <span className="ledger-detail-icon"><FileText size={15} /></span>
                  <div><span className="ledger-detail-kicker">Invoice amount</span><strong>{currency(invoice.amount)}</strong><small>{invoice.status}</small></div>
                </div>
                <button className="ledger-receipt-button" type="button" onClick={() => downloadPdfReceipt(invoice)}>
                  <ArrowDownToLine size={15} /> Download PDF Receipt
                </button>
              </aside>
            </motion.div>
          </td>
        </motion.tr>,
      );
    }

    return rows;
  });

  const counts = {
    all: invoices.length,
    paid: invoices.filter((invoice) => invoice.status === "Paid").length,
    pending: invoices.filter((invoice) => invoice.status === "Pending Approval").length,
    overdue: invoices.filter((invoice) => invoice.status === "Overdue").length,
  };
  const totalInvoiced = invoices.reduce((sum, invoice) => sum + (invoice.amount || 0), 0);
  const pendingCollections = invoices.filter((invoice) => invoice.status === "Pending Approval" || invoice.status === "Overdue")
    .reduce((sum, invoice) => sum + (invoice.amount || 0), 0);
  const paidRevenue = invoices.filter((invoice) => invoice.status === "Paid")
    .reduce((sum, invoice) => sum + (invoice.amount || 0), 0);
  const periodLabel = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(new Date());
  const profileName = profile?.name || "Workspace member";
  const profileInitials = profileName.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return (
    <div className="invoice-ledger">
      <style>{`
        .invoice-ledger, .invoice-ledger * { box-sizing: border-box; }
        .invoice-ledger {
          --ledger-ink: #0D1527;
          --ledger-indigo: #4F46E5;
          --ledger-teal: #0D9488;
          --ledger-muted: #727b8d;
          --ledger-line: #e9ebf0;
          min-height: auto;
          padding: 24px clamp(16px, 4vw, 56px) 50px;
          background: #FAFAFA;
          color: var(--ledger-ink);
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .invoice-ledger button, .invoice-ledger input { font: inherit; }
        .invoice-ledger button { color: inherit; }
        .invoice-ledger .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
        .ledger-shell { width: min(100%, 1440px); margin: 0 auto; }
        .ledger-topbar { display: flex; align-items: center; justify-content: space-between; min-height: 50px; padding-bottom: 18px; border-bottom: 1px solid var(--ledger-line); }
        .ledger-brand { display: flex; align-items: center; gap: 10px; color: var(--ledger-ink); text-decoration: none; }
        .ledger-brand-mark { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 11px; background: var(--ledger-ink); color: #fff; font-size: 14px; font-weight: 800; letter-spacing: -.08em; }
        .ledger-brand-name { font-size: 15px; font-weight: 780; letter-spacing: -.045em; }
        .ledger-brand-divider { width: 1px; height: 22px; margin: 0 3px; background: var(--ledger-line); }
        .ledger-workspace-label { color: var(--ledger-muted); font-size: 11px; font-weight: 550; }
        .ledger-navigation { display: flex; align-items: center; gap: 6px; }
        .ledger-navigation a { display: inline-flex; align-items: center; gap: 7px; padding: 9px 12px; border-radius: 9px; color: #697286; text-decoration: none; font-size: 11px; font-weight: 650; }
        .ledger-navigation a[aria-current="page"] { background: #eeedff; color: var(--ledger-indigo); }
        .ledger-profile { display: flex; align-items: center; gap: 9px; }
        .ledger-profile-avatar { display: grid; place-items: center; width: 31px; height: 31px; border-radius: 50%; background: #e5e7fb; color: var(--ledger-ink); font-size: 9px; font-weight: 800; }
        .ledger-profile-name { margin: 0; font-size: 10px; font-weight: 700; }
        .ledger-profile-role { margin: 2px 0 0; color: var(--ledger-muted); font-size: 9px; }
        .ledger-page-intro { display: flex; align-items: end; justify-content: space-between; gap: 20px; padding: 30px 0 22px; }
        .ledger-eyebrow { margin: 0 0 8px; color: var(--ledger-indigo); font-size: 9px; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; }
        .ledger-page-intro h1 { margin: 0; font-size: clamp(28px, 4vw, 38px); line-height: 1.05; letter-spacing: -.06em; }
        .ledger-page-intro p:not(.ledger-eyebrow) { margin: 9px 0 0; color: var(--ledger-muted); font-size: 12px; }
        .ledger-period-button { display: inline-flex; align-items: center; gap: 9px; padding: 10px 12px; border: 1px solid var(--ledger-line); border-radius: 10px; background: #fff; color: var(--ledger-ink); font-size: 10px; font-weight: 700; white-space: nowrap; }
        .ledger-period-button svg:first-child { color: var(--ledger-indigo); }
        .ledger-metrics { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 15px; margin-bottom: 23px; }
        .ledger-metric-card { position: relative; min-height: 132px; padding: 17px 18px; overflow: hidden; border: 1px solid #e7e8ed; border-radius: 15px; background: #fff; box-shadow: 0 5px 18px rgba(13,21,39,.025); }
        .ledger-metric-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .ledger-metric-label { margin: 0; color: #687286; font-size: 10px; font-weight: 650; }
        .ledger-metric-icon { display: grid; place-items: center; width: 31px; height: 31px; border-radius: 10px; background: #eeedff; color: var(--ledger-indigo); }
        .ledger-metric-icon.is-teal { background: #e8f7f5; color: var(--ledger-teal); }
        .ledger-metric-icon.is-navy { background: #edf0f5; color: var(--ledger-ink); }
        .ledger-metric-value { display: block; margin-top: 11px; font-size: 26px; font-weight: 760; letter-spacing: -.055em; line-height: 1; }
        .ledger-metric-foot { display: flex; align-items: center; gap: 6px; margin-top: 9px; color: var(--ledger-muted); font-size: 9px; }
        .ledger-metric-trend { display: inline-flex; align-items: center; gap: 3px; color: var(--ledger-teal); font-size: 9px; font-weight: 750; }
        .ledger-metric-alert { color: #b54747; }
        .ledger-table-card { overflow: hidden; border: 1px solid #e7e8ed; border-radius: 16px; background: #fff; box-shadow: 0 8px 28px rgba(13,21,39,.035); }
        .ledger-table-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 17px 18px; border-bottom: 1px solid var(--ledger-line); }
        .ledger-toolbar-title { display: flex; align-items: baseline; gap: 9px; min-width: 150px; }
        .ledger-toolbar-title h2 { margin: 0; font-size: 14px; letter-spacing: -.035em; }
        .ledger-toolbar-title span { color: var(--ledger-muted); font-size: 9px; }
        .ledger-toolbar-controls { display: flex; align-items: center; justify-content: flex-end; gap: 10px; flex: 1; }
        .ledger-filter-group { display: flex; align-items: center; gap: 3px; padding: 3px; border: 1px solid var(--ledger-line); border-radius: 10px; background: #f8f8fb; }
        .ledger-filter-button { display: inline-flex; align-items: center; gap: 6px; padding: 7px 9px; border: 0; border-radius: 7px; background: transparent; color: #687286 !important; font-size: 9px !important; font-weight: 700; white-space: nowrap; transition: .18s ease; cursor: pointer; }
        .ledger-filter-button[aria-pressed="true"] { background: var(--ledger-ink); color: #fff !important; box-shadow: 0 2px 5px rgba(13,21,39,.14); }
        .ledger-filter-count { font-size: 8px; opacity: .7; }
        .ledger-search { position: relative; display: flex; align-items: center; min-width: 190px; }
        .ledger-search svg { position: absolute; left: 10px; color: #8a91a1; pointer-events: none; }
        .ledger-search input { width: 100%; height: 34px; padding: 0 11px 0 31px; border: 1px solid var(--ledger-line); border-radius: 9px; outline: none; background: #fff; color: var(--ledger-ink); font-size: 10px; }
        .ledger-search input:focus { border-color: var(--ledger-indigo); box-shadow: 0 0 0 3px rgba(79,70,229,.1); }
        .ledger-search input::placeholder { color: #8a91a1; }
        .ledger-table-scroll { width: 100%; overflow-x: auto; }
        .ledger-table { width: 100%; min-width: 1010px; border-collapse: separate; border-spacing: 0; text-align: left; }
        .ledger-table thead th { height: 45px; padding: 0 16px; background: var(--ledger-ink); color: rgba(255,255,255,.77); font-size: 10px; font-weight: 750; letter-spacing: .09em; text-transform: uppercase; white-space: nowrap; }
        .ledger-table thead th:first-child { padding-left: 18px; }
        .ledger-table thead th:last-child { position: relative; padding-right: 18px; }
        .ledger-table tbody tr.ledger-invoice-row { cursor: pointer; outline: none; transition: background .15s ease; }
        .ledger-table tbody tr.ledger-invoice-row:hover, .ledger-table tbody tr.ledger-invoice-row:focus-visible, .ledger-table tbody tr.ledger-row-expanded { background: #fbfbfe; }
        .ledger-table tbody tr.ledger-invoice-row:focus-visible { box-shadow: inset 0 0 0 2px rgba(79,70,229,.5); }
        .ledger-table tbody td { height: 76px; padding: 12px 16px; border-bottom: 1px solid #eff0f3; color: #334155; font-size: 13px; vertical-align: middle; }
        .ledger-table tbody td:first-child { padding-left: 18px; }
        .ledger-table tbody td:last-child { padding-right: 18px; }
        .ledger-id-cell, .ledger-client-cell { display: flex; align-items: center; gap: 9px; min-width: 0; }
        .ledger-invoice-icon { display: grid; place-items: center; flex: 0 0 auto; width: 29px; height: 29px; border: 1px solid var(--ledger-line); border-radius: 9px; background: #fff; color: var(--ledger-indigo); }
        .ledger-id-cell strong, .ledger-client-cell strong { display: block; color: #334155; font-size: 13px; font-weight: 500; letter-spacing: .025em; white-space: nowrap; }
        .ledger-id-cell small, .ledger-client-cell small { display: block; margin-top: 4px; color: #334155; font-size: 12px; white-space: nowrap; }
        .ledger-client-mark { display: grid; place-items: center; flex: 0 0 auto; width: 29px; height: 29px; border-radius: 9px; background: #eef0f8; color: #39435a; font-size: 8px; font-weight: 800; }
        .ledger-client-cell .ledger-deposit-line { color: var(--ledger-teal); font-weight: 700; }
        .ledger-milestone { display: block; max-width: 170px; color: #334155; font-size: 13px; font-weight: 500; letter-spacing: .025em; line-height: 1.45; }
        .ledger-due-date { display: inline-flex; align-items: flex-start; gap: 6px; color: #334155; font-size: 13px; font-weight: 500; letter-spacing: .025em; white-space: nowrap; }
        .ledger-due-date svg { margin-top: 1px; color: #80889a; }
        .ledger-due-date small { display: block; margin-top: 4px; color: #b54747; font-size: 8px; font-weight: 750; }
        .ledger-due-date.ledger-date-overdue { color: #9e3f43; font-weight: 700; }
        .ledger-due-date.ledger-date-overdue svg { color: #b54747; }
        .ledger-amount { color: #334155; font-size: 13px; font-weight: 500; letter-spacing: .025em; white-space: nowrap; }
        .ledger-status { display: inline-flex; align-items: center; gap: 5px; min-height: 25px; padding: 5px 8px; border-radius: 999px; font-size: 8px; font-weight: 750; white-space: nowrap; }
        .ledger-status-paid { background: #e9f7f5; color: #0b7d74; }
        .ledger-status-pending { background: #efefff; color: #4F46E5; }
        .ledger-status-overdue { background: #fff0ee; color: #a63e43; }
        .ledger-expand-cell { width: 36px; color: #8c93a2 !important; }
        .ledger-expand-cell svg { transition: transform .2s ease; }
        .ledger-chevron-open { transform: rotate(180deg); color: var(--ledger-indigo); }
        .ledger-detail-row td { height: auto !important; padding: 0 !important; border-bottom: 1px solid var(--ledger-line) !important; background: #f8f8fc; }
        .ledger-detail-content { display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(250px, .9fr); gap: 18px; padding: 18px 20px 20px; overflow: hidden; }
        .ledger-breakdown-heading { display: flex; align-items: end; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
        .ledger-detail-kicker { display: block; color: var(--ledger-muted); font-size: 8px; font-weight: 750; letter-spacing: .1em; text-transform: uppercase; }
        .ledger-breakdown-heading h3 { margin: 4px 0 0; font-size: 13px; letter-spacing: -.025em; }
        .ledger-hours-total { padding: 5px 7px; border: 1px solid var(--ledger-line); border-radius: 7px; background: #fff; color: #657086; font-size: 8px; font-weight: 700; white-space: nowrap; }
        .ledger-task-list { border: 1px solid var(--ledger-line); border-radius: 10px; background: #fff; }
        .ledger-task-row { display: grid; grid-template-columns: 18px minmax(120px, 1fr) auto auto; align-items: center; gap: 9px; min-height: 47px; padding: 8px 10px; border-bottom: 1px solid #f0f1f4; }
        .ledger-task-row:last-child { border-bottom: 0; }
        .ledger-task-check { display: grid; place-items: center; width: 17px; height: 17px; border-radius: 50%; background: #e8f7f5; color: var(--ledger-teal); }
        .ledger-task-description strong { display: block; font-size: 9px; font-weight: 720; }
        .ledger-task-description small { display: block; margin-top: 3px; color: var(--ledger-muted); font-size: 8px; }
        .ledger-task-hours { color: #687286; font-size: 8px; white-space: nowrap; }
        .ledger-task-total { font-size: 9px; white-space: nowrap; }
        .ledger-subtotal { display: flex; align-items: center; justify-content: space-between; padding: 11px 3px 0; color: #636d80; font-size: 9px; font-weight: 650; }
        .ledger-subtotal strong { color: var(--ledger-ink); font-size: 13px; font-weight: 800; }
        .ledger-payment-details { display: flex; flex-direction: column; gap: 9px; }
        .ledger-deposit-card, .ledger-signoff-card { padding: 11px; border: 1px solid var(--ledger-line); border-radius: 10px; background: #fff; }
        .ledger-deposit-card { display: flex; align-items: flex-start; gap: 9px; }
        .ledger-detail-icon { display: grid; place-items: center; flex: 0 0 auto; width: 27px; height: 27px; border-radius: 8px; background: #eeedff; color: var(--ledger-indigo); }
        .ledger-deposit-card strong { display: block; margin-top: 4px; font-size: 17px; font-weight: 800; letter-spacing: -.045em; }
        .ledger-deposit-card small { display: block; margin-top: 4px; color: var(--ledger-teal); font-size: 8px; font-weight: 700; line-height: 1.4; }
        .ledger-signoff-heading { display: flex; align-items: center; gap: 8px; }
        .ledger-signoff-icon { background: #e8f7f5; color: var(--ledger-teal); }
        .ledger-signoff-heading strong { display: block; margin-top: 3px; font-size: 9px; font-weight: 750; }
        .ledger-signoff-card p { margin: 9px 0 3px; color: #495267; font-size: 8px; line-height: 1.4; }
        .ledger-signoff-card > small { color: var(--ledger-muted); font-size: 8px; }
        .ledger-receipt-button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 36px; padding: 8px 12px; border: 0; border-radius: 9px; background: var(--ledger-indigo); color: #fff !important; font-size: 9px !important; font-weight: 750; box-shadow: 0 5px 12px rgba(79,70,229,.18); transition: transform .15s ease, box-shadow .15s ease; cursor: pointer; }
        .ledger-receipt-button:hover { transform: translateY(-1px); box-shadow: 0 7px 16px rgba(79,70,229,.25); }
        .ledger-empty-state { padding: 38px 18px !important; text-align: center; color: var(--ledger-muted) !important; font-size: 11px !important; }
        .invoice-ledger button:focus-visible, .invoice-ledger a:focus-visible, .invoice-ledger input:focus-visible, .invoice-ledger tr:focus-visible { outline: 3px solid rgba(79,70,229,.42); outline-offset: 2px; }
        .dark .invoice-ledger {
          --ledger-ink: #e2e8f0;
          --ledger-indigo: #818cf8;
          --ledger-teal: #2dd4bf;
          --ledger-muted: #94a3b8;
          --ledger-line: #334155;
          background: #0b1120;
        }
        .dark .invoice-ledger .ledger-brand-mark { background: #4f46e5; }
        .dark .invoice-ledger .ledger-navigation a { color: #94a3b8; }
        .dark .invoice-ledger .ledger-navigation a[aria-current="page"] { background: #29264a; color: #a5b4fc; }
        .dark .invoice-ledger .ledger-profile-avatar { background: #312e81; color: #e0e7ff; }
        .dark .invoice-ledger .ledger-period-button,
        .dark .invoice-ledger .ledger-metric-card,
        .dark .invoice-ledger .ledger-table-card,
        .dark .invoice-ledger .ledger-search input,
        .dark .invoice-ledger .ledger-invoice-icon,
        .dark .invoice-ledger .ledger-hours-total,
        .dark .invoice-ledger .ledger-task-list,
        .dark .invoice-ledger .ledger-deposit-card,
        .dark .invoice-ledger .ledger-signoff-card { border-color: var(--ledger-line); background: #111827; }
        .dark .invoice-ledger .ledger-filter-group { border-color: var(--ledger-line); background: #0f172a; }
        .dark .invoice-ledger .ledger-metric-label,
        .dark .invoice-ledger .ledger-filter-button,
        .dark .invoice-ledger .ledger-client-mark,
        .dark .invoice-ledger .ledger-milestone,
        .dark .invoice-ledger .ledger-due-date,
        .dark .invoice-ledger .ledger-task-hours,
        .dark .invoice-ledger .ledger-subtotal { color: #cbd5e1 !important; }
        .dark .invoice-ledger .ledger-id-cell strong,
        .dark .invoice-ledger .ledger-client-cell strong,
        .dark .invoice-ledger .ledger-id-cell small,
        .dark .invoice-ledger .ledger-client-cell small,
        .dark .invoice-ledger .ledger-milestone,
        .dark .invoice-ledger .ledger-due-date,
        .dark .invoice-ledger .ledger-amount { color: #e2e8f0 !important; }
        .dark .invoice-ledger .ledger-client-mark { background: #1e293b; }
        .dark .invoice-ledger .ledger-filter-button[aria-pressed="true"] { background: #4f46e5; color: #fff !important; }
        .dark .invoice-ledger .ledger-table thead th { background: #020617; }
        .dark .invoice-ledger .ledger-table tbody tr.ledger-invoice-row:hover,
        .dark .invoice-ledger .ledger-table tbody tr.ledger-invoice-row:focus-visible,
        .dark .invoice-ledger .ledger-table tbody tr.ledger-row-expanded { background: #172033; }
        .dark .invoice-ledger .ledger-table tbody td,
        .dark .invoice-ledger .ledger-task-row { border-color: #293548; }
        .dark .invoice-ledger .ledger-detail-row td { background: #0f172a; }
        .dark .invoice-ledger .ledger-task-row { background: #111827; }
        .dark .invoice-ledger .ledger-signoff-card p { color: #cbd5e1; }
        @media (max-width: 1050px) {
          .ledger-navigation { gap: 0; }
          .ledger-navigation a { padding-inline: 8px; }
          .ledger-table-toolbar { align-items: flex-start; flex-direction: column; }
          .ledger-toolbar-controls { width: 100%; justify-content: space-between; }
        }
        @media (max-width: 700px) {
          .invoice-ledger { padding: 16px 12px 32px; }
          .ledger-topbar { padding-bottom: 13px; }
          .ledger-workspace-label, .ledger-brand-divider, .ledger-navigation { display: none; }
          .ledger-page-intro { align-items: flex-start; flex-direction: column; gap: 14px; padding: 23px 0 18px; }
          .ledger-page-intro h1 { font-size: 30px; }
          .ledger-metrics { grid-template-columns: 1fr; gap: 9px; margin-bottom: 16px; }
          .ledger-metric-card { min-height: 104px; padding: 13px 15px; }
          .ledger-metric-value { margin-top: 7px; font-size: 23px; }
          .ledger-metric-foot { margin-top: 6px; }
          .ledger-table-toolbar { padding: 14px; }
          .ledger-toolbar-controls { align-items: stretch; flex-direction: column; }
          .ledger-filter-group { width: 100%; overflow-x: auto; }
          .ledger-filter-button { flex: 1 0 auto; justify-content: center; }
          .ledger-search { min-width: 0; width: 100%; }
          .ledger-detail-content { grid-template-columns: minmax(0, 1fr); padding: 13px; }
          .ledger-task-row { grid-template-columns: 18px minmax(90px, 1fr) auto; }
          .ledger-task-hours { grid-column: 2; grid-row: 2; }
          .ledger-task-total { grid-column: 3; grid-row: 1 / span 2; }
        }
      `}</style>

      <div className="ledger-shell">
        <header className="ledger-topbar">
          <a className="ledger-brand" href="#" aria-label="FlexSpace portal home">
            <span className="ledger-brand-mark">F.</span>
            <span className="ledger-brand-name">FlexSpace</span>
            <span className="ledger-brand-divider" />
            <span className="ledger-workspace-label">Finance workspace</span>
          </a>
          <nav className="ledger-navigation" aria-label="Main navigation">
            <a href="#overview">Overview</a>
            <a href="#projects">Projects</a>
            <a href="#invoices" aria-current="page"><FileText size={13} /> Invoices</a>
          </nav>
          <div className="ledger-profile">
            <span className="ledger-profile-avatar" aria-hidden="true">{profileInitials}</span>
            <span><p className="ledger-profile-name">{profileName}</p><p className="ledger-profile-role">{profile?.role || "Workspace"}</p></span>
          </div>
        </header>

        <section className="ledger-page-intro" aria-labelledby="ledger-page-title">
          <div>
            <p className="ledger-eyebrow">FlexSpace / Client billing</p>
            <h1 id="ledger-page-title">Billing &amp; invoicing</h1>
            <p>Milestone payments, client approvals, and every dollar in view.</p>
          </div>
          <button className="ledger-period-button" type="button" aria-label={`Current ledger period ${periodLabel}`}>
            <CalendarDays size={14} /> {periodLabel} <ChevronDown size={14} />
          </button>
        </section>

        <section className="ledger-metrics" aria-label="Billing summary">
          <article className="ledger-metric-card">
            <div className="ledger-metric-top"><p className="ledger-metric-label">Total invoiced to date</p><span className="ledger-metric-icon is-navy"><FileText size={15} /></span></div>
            <strong className="ledger-metric-value">{currency(totalInvoiced)}</strong>
            <div className="ledger-metric-foot"><span>Across {invoices.length} invoice records</span><span className="ledger-metric-trend"><ArrowUpRight size={12} /> Database</span></div>
          </article>
          <article className="ledger-metric-card">
            <div className="ledger-metric-top"><p className="ledger-metric-label">Pending collections</p><span className="ledger-metric-icon"><CircleDollarSign size={16} /></span></div>
            <strong className="ledger-metric-value">{currency(pendingCollections)}</strong>
            <div className="ledger-metric-foot"><span>{counts.pending + counts.overdue} invoices in review or past due</span><span className="ledger-metric-trend ledger-metric-alert"><AlertCircle size={12} /> Action needed</span></div>
          </article>
          <article className="ledger-metric-card">
            <div className="ledger-metric-top"><p className="ledger-metric-label">Paid lifetime earnings</p><span className="ledger-metric-icon is-teal"><Wallet size={16} /></span></div>
            <strong className="ledger-metric-value">{currency(paidRevenue)}</strong>
            <div className="ledger-metric-foot"><span>Across {counts.paid} paid invoices</span><span className="ledger-metric-trend"><CheckCircle2 size={12} /> Recorded</span></div>
          </article>
        </section>

        <section className="ledger-table-card" id="invoices" aria-labelledby="ledger-table-title">
          <div className="ledger-table-toolbar">
            <div className="ledger-toolbar-title"><h2 id="ledger-table-title">Invoice ledger</h2><span>{filteredInvoices.length} of {invoices.length} records</span></div>
            <div className="ledger-toolbar-controls">
              <div className="ledger-filter-group" role="group" aria-label="Filter invoices">
                {FILTERS.map((filter) => (
                  <button
                    className="ledger-filter-button"
                    key={filter.id}
                    type="button"
                    aria-pressed={activeFilter === filter.id}
                    onClick={() => setActiveFilter(filter.id)}
                  >
                    {filter.label}<span className="ledger-filter-count">{counts[filter.id]}</span>
                  </button>
                ))}
              </div>
              <label className="ledger-search">
                <Search size={14} aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search invoice, client, or milestone"
                  aria-label="Search invoices, clients, and milestones"
                />
              </label>
            </div>
          </div>

          <div className="ledger-table-scroll">
            <table className="ledger-table">
              <thead>
                <tr>
                  <th scope="col">Invoice ID</th>
                  <th scope="col">Linked corporate client</th>
                  <th scope="col">Milestone reference</th>
                  <th scope="col">Due date</th>
                  <th scope="col">Total amount</th>
                  <th scope="col">Status</th>
                  <th scope="col"><span className="sr-only">Expand invoice details</span></th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false} mode="popLayout">
                  {isLoading ? (
                    <motion.tr key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><td className="ledger-empty-state" colSpan={7}><Loader2 className="inline size-4 animate-spin mr-2" />Loading invoice records...</td></motion.tr>
                  ) : error ? (
                    <motion.tr key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><td className="ledger-empty-state text-rose-600" colSpan={7} role="alert">{error}</td></motion.tr>
                  ) : filteredInvoices.length > 0 ? invoiceRows : (
                    <motion.tr key="empty-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <td className="ledger-empty-state" colSpan={7}>{invoices.length === 0 ? "No active invoice records found for this project scope." : "No invoices match this search. Try another client or filter."}</td>
                    </motion.tr>
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}


