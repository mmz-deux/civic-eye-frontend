import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  Megaphone,
  Phone,
  Search,
  X,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { useCivic } from '../context/CivicContext';

export const TrackComplaintPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { complaints, showToast } = useCivic();

  const [lookupId, setLookupId] = useState(id || '');
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const activeComplaint =
    (id && complaints.find((c) => c.id.toLowerCase() === id.toLowerCase())) ||
    complaints[0];

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupId.trim().replace(/^#/, '');
    if (!cleaned) return;
    const found = complaints.find((c) => c.id.toLowerCase() === cleaned.toLowerCase());
    if (found) {
      navigate(`/track/${found.id}`);
    } else {
      showToast('Complaint ID not found', `Try #${complaints[0].id} or pick from the list.`, 'warning');
    }
  };

  const statusColorMap = {
    Received: 'bg-[#475569] text-white',
    Notified: 'bg-[#d97706] text-white',
    'In Progress': 'bg-[#1663e6] text-white',
    Resolved: 'bg-[#16a34a] text-white',
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar showSearchAndLocation={true} />

      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Top Back Button + Quick Complaint Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Link
            to="/dashboard"
            className="h-9 px-4 rounded-full bg-white border border-[#dce7f5] hover:bg-[#f4f8fd] text-[#0b2244] text-xs font-semibold inline-flex items-center gap-2 shadow-xs transition-colors whitespace-nowrap w-fit"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </Link>

          <form onSubmit={handleLookup} className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#7b90aa] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
                placeholder="Enter Complaint ID (e.g. CIV-2026-8492)"
                className="w-full h-9 pl-9 pr-3 rounded-full bg-white border border-[#dce7f5] text-xs text-[#0b2244] focus:outline-none focus:border-[#1663e6]"
              />
            </div>
            <button
              type="submit"
              className="h-9 px-4 rounded-full bg-[#0b2244] hover:bg-[#133361] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Track
            </button>
          </form>
        </div>

        {/* Main Tracking Card matching Reference Image 6 */}
        <section className="civic-card rounded-[24px] p-5 sm:p-8">
          {/* Card Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#e8f0fa]">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#e7f1fd] flex items-center justify-center text-[#1663e6] shrink-0">
                <Megaphone className="w-6 h-6 -rotate-12" />
              </div>
              <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#0b2244] tracking-tight">
                Track My Complaint
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="text-[#5b6e87]">
                Complaint ID:{' '}
                <strong className="font-mono font-bold text-[#0b2244]">
                  #{activeComplaint.id}
                </strong>
              </span>
              <span className="text-[#cbd9ea] hidden sm:inline">|</span>
              <span className="inline-flex items-center gap-2 text-[#5b6e87]">
                <span>Status:</span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                    statusColorMap[activeComplaint.statusLabel]
                  }`}
                >
                  {activeComplaint.statusLabel}
                </span>
              </span>
            </div>
          </div>

          {/* Body: Timeline Left + Details Panel Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-7 items-start">
            {/* Visual Progress Timeline */}
            <div className="lg:col-span-7 py-1">
              <div className="space-y-0">
                {activeComplaint.timeline.map((step, index) => {
                  const isLast = index === activeComplaint.timeline.length - 1;
                  const lineCompleted = step.completed;
                  return (
                    <div key={step.stage} className="flex gap-4 sm:gap-5">
                      {/* Circle + Connector Line */}
                      <div className="flex flex-col items-center shrink-0">
                        {step.completed ? (
                          <div className="w-8 h-8 rounded-full bg-[#22c55e] text-white flex items-center justify-center shadow-sm">
                            <Check className="w-5 h-5 stroke-[3]" />
                          </div>
                        ) : step.active ? (
                          <div className="w-8 h-8 rounded-full bg-[#e3effd] border-[2.5px] border-[#1663e6] flex items-center justify-center">
                            <div className="w-3.5 h-3.5 rounded-full bg-[#1663e6]" />
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-[#f1f5f9] border-2 border-[#cbd5e1]" />
                        )}

                        {!isLast && (
                          <div
                            className={`w-[2.5px] flex-1 min-h-[60px] my-1 ${
                              lineCompleted
                                ? 'bg-[#22c55e]'
                                : 'border-l-2 border-dashed border-[#cbd5e1] w-0'
                            }`}
                          />
                        )}
                      </div>

                      {/* Step Content */}
                      <div className={`pb-7 ${isLast ? 'pb-1' : ''}`}>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h2
                            className={`text-[17px] font-bold leading-snug ${
                              step.active
                                ? 'text-[#1663e6]'
                                : step.completed
                                  ? 'text-[#0b2244]'
                                  : 'text-[#64748b]'
                            }`}
                          >
                            {step.title}
                          </h2>
                          {step.active && (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#1663e6] text-white text-[11px] font-bold whitespace-nowrap">
                              Active Step
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-medium text-[#5b6e87] mt-0.5 tabular-nums">
                          {step.timestamp}
                        </p>
                        <p className="text-sm text-[#2c435f] mt-1.5 leading-relaxed max-w-xl">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Complaint Details Side Panel matching Image 6 */}
            <aside className="lg:col-span-5 rounded-2xl bg-[#f4f8fd] border border-[#dce7f5] p-5 sm:p-6">
              <div className="flex items-center gap-2.5 pb-4 border-b border-[#e1ebf6]">
                <FileText className="w-5 h-5 text-[#0b2244]" />
                <h2 className="text-lg font-bold text-[#0b2244]">Complaint Details</h2>
              </div>

              <dl className="mt-4 space-y-3.5 text-sm">
                <div>
                  <dt className="text-xs font-medium text-[#5b6e87]">Category</dt>
                  <dd className="font-semibold text-[#0b2244] mt-0.5">{activeComplaint.category}</dd>
                </div>

                <div>
                  <dt className="text-xs font-medium text-[#5b6e87]">Location</dt>
                  <dd className="font-semibold text-[#0b2244] mt-0.5">{activeComplaint.location}</dd>
                </div>

                <div>
                  <dt className="text-xs font-medium text-[#5b6e87]">Submitted Date</dt>
                  <dd className="font-semibold text-[#0b2244] mt-0.5">{activeComplaint.submittedDate}</dd>
                </div>

                <div>
                  <dt className="text-xs font-medium text-[#5b6e87]">Submitter</dt>
                  <dd className="font-semibold text-[#0b2244] mt-0.5">
                    {activeComplaint.submittedBy} ({activeComplaint.submittedByRole})
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-medium text-[#5b6e87]">Assigned Department</dt>
                  <dd className="font-semibold text-[#0b2244] mt-0.5">{activeComplaint.department}</dd>
                </div>

                <div>
                  <dt className="text-xs font-medium text-[#5b6e87]">Assigned Officer</dt>
                  <dd className="font-semibold text-[#0b2244] mt-0.5">{activeComplaint.officer}</dd>
                </div>

                <div>
                  <dt className="text-xs font-medium text-[#5b6e87] mb-1.5">Attached Photo</dt>
                  <dd className="flex items-center gap-3">
                    <img
                      src={activeComplaint.imageUrl}
                      alt={activeComplaint.title}
                      referrerPolicy="no-referrer"
                      className="w-20 h-14 rounded-lg object-cover border border-[#cbd9ea] bg-white cursor-pointer"
                      onClick={() => setImageModalOpen(true)}
                    />
                    <button
                      type="button"
                      onClick={() => setImageModalOpen(true)}
                      className="px-3.5 py-1.5 rounded-lg bg-white border border-[#cbd9ea] hover:border-[#1663e6] text-xs font-semibold text-[#0b2244] transition-colors cursor-pointer"
                    >
                      View Image
                    </button>
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-2.5 mt-6 pt-4 border-t border-[#e1ebf6]">
                <button
                  type="button"
                  onClick={() => setContactOpen(true)}
                  className="h-10 px-5 rounded-xl bg-[#1663e6] hover:bg-[#1050c2] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Contact Ward Officer</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setHelpOpen(true)}
                  className="h-10 px-4 rounded-xl bg-white border border-[#cbd9ea] hover:bg-[#eef4fc] text-[#0b2244] text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Need Help?
                </button>
              </div>
            </aside>
          </div>
        </section>

        {/* Switch Between Tracked Complaints */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-[#0b2244]">Recent Registered Complaints</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {complaints.slice(0, 6).map((c) => {
              const selected = c.id === activeComplaint.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => navigate(`/track/${c.id}`)}
                  className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#f0f7ff] border-[#1663e6] shadow-sm'
                      : 'bg-white border-[#dce7f5] hover:border-[#a7c2e6]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#1663e6]">#{c.id}</span>
                    <span className="text-[11px] font-semibold text-[#5b6e87]">{c.statusLabel}</span>
                  </div>
                  <p className="text-sm font-bold text-[#0b2244] mt-1 truncate">{c.title}</p>
                  <p className="text-xs text-[#5b6e87] mt-0.5 truncate">
                    {c.area} · {c.submittedDate}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {/* Full-size Photo Lightbox */}
      {imageModalOpen && (
        <div
          className="fixed inset-0 z-[70] bg-[#0b2244]/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setImageModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white rounded-2xl overflow-hidden max-w-2xl w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3 border-b border-[#e8f0fa] flex items-center justify-between">
              <p className="text-sm font-bold text-[#0b2244] truncate">{activeComplaint.title}</p>
              <button
                type="button"
                onClick={() => setImageModalOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-[#f1f6fc] flex items-center justify-center text-[#5b6e87] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={activeComplaint.imageUrl}
              alt={activeComplaint.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[70vh] object-contain bg-[#f4f8fd]"
            />
          </div>
        </div>
      )}

      {/* Contact Ward Officer Modal */}
      {contactOpen && (
        <div
          className="fixed inset-0 z-[70] bg-[#0b2244]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white max-w-md w-full rounded-2xl border border-[#dce7f5] shadow-2xl p-6 relative">
            <button
              type="button"
              onClick={() => setContactOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-[#f1f6fc] flex items-center justify-center text-[#5b6e87] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-bold text-[#0b2244]">Assigned Ward Officer</h3>
            <p className="text-xs text-[#5b6e87] mt-0.5">{activeComplaint.department}</p>
            <div className="mt-4 p-4 rounded-xl bg-[#f4f8fd] border border-[#dce7f5] space-y-2 text-sm">
              <p className="font-bold text-[#0b2244]">{activeComplaint.officer}</p>
              <p className="flex items-center gap-2 text-[#1663e6] font-semibold tabular-nums">
                <Phone className="w-4 h-4" />
                {activeComplaint.officerPhone} (Demo)
              </p>
              <p className="text-xs text-[#5b6e87]">Office Hours: Mon–Sat, 10:00 AM – 5:00 PM</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setContactOpen(false);
                showToast('Call request logged (Demo)', `Callback noted for #${activeComplaint.id}`, 'info');
              }}
              className="mt-5 w-full h-10 rounded-xl bg-[#0b2244] hover:bg-[#133361] text-white text-sm font-semibold cursor-pointer"
            >
              Request Callback
            </button>
          </div>
        </div>
      )}

      {/* Need Help Modal */}
      {helpOpen && (
        <div
          className="fixed inset-0 z-[70] bg-[#0b2244]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white max-w-md w-full rounded-2xl border border-[#dce7f5] shadow-2xl p-6 relative">
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-[#f1f6fc] flex items-center justify-center text-[#5b6e87] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-bold text-[#0b2244]">Tracking Guide</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#3d526c]">
              <li><strong className="text-[#0b2244]">Received:</strong> Ticket created with pinned address.</li>
              <li><strong className="text-[#0b2244]">Notified:</strong> Sent to the matching GVMC ward cell.</li>
              <li><strong className="text-[#0b2244]">In Progress:</strong> On-site inspection or repair crew active.</li>
              <li><strong className="text-[#0b2244]">Resolved:</strong> Completed and ready for your rating.</li>
            </ul>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              className="mt-5 w-full h-10 rounded-xl bg-[#0b2244] text-white text-sm font-semibold cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
