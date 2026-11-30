import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import './ProjectScopeModal.css';

export default function ProjectScopeModal({ isOpen, onClose, onSubmit }) {
  const [clientName, setClientName] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [budget, setBudget] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const bNum = Number(budget);
    if (!clientName.trim() || !projectTitle.trim() || !Number.isFinite(bNum) || bNum <= 0) return;
    onSubmit({
      client: clientName.trim(),
      title: projectTitle.trim(),
      budget: bNum,
      milestone: "Discovery and stakeholder interviews"
    });
    setClientName('');
    setProjectTitle('');
    setBudget('');
  };

  const formattedEscrow = budget ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(Math.round(Number(budget) / 2)) : "50% of scope";

  return (
    <div className="dialog-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="shared-modal-title"
        className="project-dialog create-dialog"
      >
        <div className="dialog-heading">
          <div>
            <p className="dialog-eyebrow">New engagement</p>
            <h2 id="shared-modal-title">Create project scope</h2>
          </div>
          <button className="dialog-close" type="button" onClick={onClose} aria-label="Close dialog">
            <X size={17} />
          </button>
        </div>

        <form className="scope-form" onSubmit={handleSubmit}>
          <p className="dialog-description">Set up the core contract details. You can refine milestones and escrow terms with your client later.</p>

          <label>Corporate client
            <input
              autoFocus
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Company name"
              required
            />
          </label>

          <label>Project title
            <input
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="e.g. Customer portal redesign"
              required
            />
          </label>

          <div className="form-row">
            <label>Total scope budget
              <input
                type="number"
                min="1"
                step="any"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="$ 0"
                required
              />
            </label>
            <label>Initial escrow
              <input
                value={formattedEscrow}
                readOnly
                aria-label="Initial escrow, estimated at half of the total scope"
              />
            </label>
          </div>

          <label>Next milestone
            <input
              // defaultValue="Discovery and stakeholder interviews"
              placeholder="e.g. Discovery and stakeholder interviews"
              required
            />
          </label>

          <div className="dialog-actions">
            <button className="button-quiet" type="button" onClick={onClose}>Cancel</button>
            <button className="button-primary" type="submit"><Plus size={15} />Create scope</button>
          </div>
        </form>
      </section>
    </div>
  );
}
