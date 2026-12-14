import React, { useEffect, useState } from 'react';
import { requireSupabase } from '../lib/supabase.js';
import { useSite } from '../context/SiteContext.jsx';

function formatCnic(raw) {
  const d = raw.replace(/\D/g, '').slice(0, 13);
  if (d.length > 12) return `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}`;
  if (d.length > 5) return `${d.slice(0, 5)}-${d.slice(5)}`;
  return d;
}

const INITIAL_FORM = {
  full_name: '',
  father_name: '',
  sub_cast: '',
  cnic: '',
  phone: '',
  house_no: '',
  street: '',
  town_city: 'Karachi',
  native_village: '',
  native_tehsil: '',
  native_district: '',
  native_province: 'Punjab',
  ref1_name: '',
  ref1_unit: '',
  ref2_name: '',
  ref2_unit: '',
};

export function MembershipSection() {
  const { siteData, selectedUnitForApply, setSelectedUnitForApply, showToast } = useSite();
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [trackingId, setTrackingId] = useState('');

  useEffect(() => {
    if (selectedUnitForApply) {
      setForm((prev) => ({
        ...prev,
        ref1_unit: prev.ref1_unit || selectedUnitForApply,
      }));
    }
  }, [selectedUnitForApply]);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const sb = requireSupabase();
      const { data: generatedId, error: rpcErr } = await sb.rpc('next_membership_tracking_id');
      if (rpcErr) throw rpcErr;

      const payload = { ...form, status: 'pending', tracking_id: generatedId };
      const { error } = await sb.from('memberships').insert([payload]);
      if (error) throw error;

      setTrackingId(generatedId);
      showToast('Membership application submitted! Tracking ID: ' + generatedId);
    } catch (err) {
      showToast('Submission failed: ' + (err.message || 'Please verify all fields'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="membership-section" className="section-band white">
      <div className="container-wide" style={{ maxWidth: '960px' }}>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ background: 'var(--brand-primary)', color: '#fff', padding: '1.75rem 2rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#f3d2b3' }}>
                Official Registration Form
              </span>
              <h2 className="font-serif-display" style={{ margin: '0.25rem 0 0', fontSize: '1.75rem' }}>
                Membership Application
              </h2>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: '#d7e7e4' }}>
                {siteData.settings?.org_name || 'Anjuman-e-Falah-o-Behbood-e-Jattan Karachi'} ({siteData.settings?.reg_no || 'Regd # 3324'})
              </p>
            </div>
            {selectedUnitForApply && (
              <div style={{ background: '#fff', color: 'var(--brand-primary)', padding: '0.5rem 0.85rem', borderRadius: '8px', fontSize: '0.78rem', fontWeight: 700 }}>
                Selected Unit: {selectedUnitForApply}{' '}
                <button
                  type="button"
                  onClick={() => setSelectedUnitForApply('')}
                  style={{ marginLeft: '0.4rem', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', color: 'var(--accent-bronze)', fontWeight: 700 }}
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          {trackingId ? (
            <div style={{ padding: '2rem', background: '#f0f9f7' }}>
              <h3 className="font-serif-display" style={{ margin: 0, fontSize: '1.5rem', color: 'var(--brand-primary)' }}>
                Membership Request Submitted Successfully
              </h3>
              <p style={{ margin: '0.5rem 0 1rem', fontSize: '0.9rem' }}>
                Your application has been recorded for reference verification and Karachi unit assignment.
              </p>
              <div style={{ display: 'inline-block', background: '#fff', border: '1px solid #b8d6d0', borderRadius: '10px', padding: '0.75rem 1.25rem', marginBottom: '1.25rem' }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--ink-muted)' }}>
                  Application Tracking ID
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--brand-primary)', fontFamily: 'monospace' }}>
                  {trackingId}
                </div>
              </div>
              <div>
                <button
                  type="button"
                  className="btn btn-primary btn-compact"
                  onClick={() => {
                    setTrackingId('');
                    setForm(INITIAL_FORM);
                  }}
                >
                  Submit Another Application
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ padding: '2rem', display: 'grid', gap: '1.75rem' }}>
              <datalist id="karachi-units-list">
                {(siteData.units || []).map((u) => <option key={u.id} value={u.name} />)}
              </datalist>

              <div>
                <h3 className="font-serif-display" style={{ margin: '0 0 1rem', fontSize: '1.15rem', color: 'var(--ink-primary)' }}>
                  1. Personal Particulars
                </h3>
                <div className="grid-2">
                  <div>
                    <label className="field-label">Full Name *</label>
                    <input className="input-control" required value={form.full_name} onChange={(e) => setField('full_name', e.target.value)} placeholder="e.g., Chaudhry Muhammad Usman" />
                  </div>
                  <div>
                    <label className="field-label">Father&apos;s Name *</label>
                    <input className="input-control" required value={form.father_name} onChange={(e) => setField('father_name', e.target.value)} placeholder="e.g., Haji Muhammad Akram" />
                  </div>
                  <div>
                    <label className="field-label">Sub Cast (Gotra) *</label>
                    <input className="input-control" required value={form.sub_cast} onChange={(e) => setField('sub_cast', e.target.value)} placeholder="e.g., Bajwa, Cheema, Virk, Gill" />
                  </div>
                  <div>
                    <label className="field-label">CNIC No. *</label>
                    <input className="input-control" required maxLength={15} value={form.cnic} onChange={(e) => setField('cnic', formatCnic(e.target.value))} placeholder="42201-1234567-1" style={{ fontFamily: 'monospace' }} />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label className="field-label">WhatsApp / Mobile Number *</label>
                    <input className="input-control" required type="tel" value={form.phone} onChange={(e) => setField('phone', e.target.value)} placeholder="0300-1234567" />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-serif-display" style={{ margin: '0 0 1rem', fontSize: '1.15rem', color: 'var(--ink-primary)' }}>
                  2. Present Address (Karachi Residence)
                </h3>
                <div className="grid-3">
                  <div>
                    <label className="field-label">House # / Flat # *</label>
                    <input className="input-control" required value={form.house_no} onChange={(e) => setField('house_no', e.target.value)} placeholder="House # B-42" />
                  </div>
                  <div>
                    <label className="field-label">Street / Neighborhood *</label>
                    <input className="input-control" required value={form.street} onChange={(e) => setField('street', e.target.value)} placeholder="Street 5, Shah Faisal Colony" />
                  </div>
                  <div>
                    <label className="field-label">Town &amp; City *</label>
                    <input className="input-control" required value={form.town_city} onChange={(e) => setField('town_city', e.target.value)} placeholder="Karachi" />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-serif-display" style={{ margin: '0 0 1rem', fontSize: '1.15rem', color: 'var(--ink-primary)' }}>
                  3. Native Address (Ancestral Origin)
                </h3>
                <div className="grid-4">
                  <div>
                    <label className="field-label">Village / Chak *</label>
                    <input className="input-control" required value={form.native_village} onChange={(e) => setField('native_village', e.target.value)} />
                  </div>
                  <div>
                    <label className="field-label">Tehsil *</label>
                    <input className="input-control" required value={form.native_tehsil} onChange={(e) => setField('native_tehsil', e.target.value)} />
                  </div>
                  <div>
                    <label className="field-label">District *</label>
                    <input className="input-control" required value={form.native_district} onChange={(e) => setField('native_district', e.target.value)} />
                  </div>
                  <div>
                    <label className="field-label">Province *</label>
                    <select className="select-control" value={form.native_province} onChange={(e) => setField('native_province', e.target.value)}>
                      <option value="Punjab">Punjab</option>
                      <option value="Sindh">Sindh</option>
                      <option value="Khyber Pakhtunkhwa">Khyber Pakhtunkhwa</option>
                      <option value="Balochistan">Balochistan</option>
                      <option value="Azad Jammu & Kashmir">Azad Jammu &amp; Kashmir</option>
                      <option value="Gilgit-Baltistan">Gilgit-Baltistan</option>
                      <option value="Islamabad Capital Territory">Islamabad (ICT)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-serif-display" style={{ margin: '0 0 1rem', fontSize: '1.15rem', color: 'var(--ink-primary)' }}>
                  4. Two Community References (Mandatory)
                </h3>
                <div className="grid-2">
                  <div style={{ background: 'var(--bg-canvas)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-hairline)' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--brand-primary)', marginBottom: '0.65rem' }}>REFERENCE 1 *</div>
                    <div style={{ marginBottom: '0.65rem' }}>
                      <label className="field-label">Full Name *</label>
                      <input className="input-control" required value={form.ref1_name} onChange={(e) => setField('ref1_name', e.target.value)} />
                    </div>
                    <div>
                      <label className="field-label">Belong to Unit *</label>
                      <input className="input-control" list="karachi-units-list" required value={form.ref1_unit} onChange={(e) => setField('ref1_unit', e.target.value)} />
                    </div>
                  </div>
                  <div style={{ background: 'var(--bg-canvas)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-hairline)' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--brand-primary)', marginBottom: '0.65rem' }}>REFERENCE 2 *</div>
                    <div style={{ marginBottom: '0.65rem' }}>
                      <label className="field-label">Full Name *</label>
                      <input className="input-control" required value={form.ref2_name} onChange={(e) => setField('ref2_name', e.target.value)} />
                    </div>
                    <div>
                      <label className="field-label">Belong to Unit *</label>
                      <input className="input-control" list="karachi-units-list" required value={form.ref2_unit} onChange={(e) => setField('ref2_unit', e.target.value)} />
                    </div>
                  </div>
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn btn-primary" style={{ padding: '0.9rem 1.25rem', fontSize: '0.92rem' }}>
                {submitting ? 'Submitting Application...' : 'Submit Membership Request for Verification'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export function CertificatePortalModal() {
  const { siteData, certModalOpen, setCertModalOpen, certInitialNo, setCertInitialNo, showToast } = useSite();
  const [memberNo, setMemberNo] = useState('');
  const [cnic, setCnic] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [statusError, setStatusError] = useState(false);
  const [record, setRecord] = useState(null);

  useEffect(() => {
    if (certModalOpen && certInitialNo) {
      setMemberNo(certInitialNo);
      setStatusError(false);
      setStatusMsg('Enter the member’s CNIC as well to securely verify this certificate.');
    }
  }, [certModalOpen, certInitialNo]);

  if (!certModalOpen) return null;

  const close = () => {
    setCertModalOpen(false);
    setCertInitialNo('');
    setRecord(null);
    setStatusMsg('');
    if (window.location.hash.startsWith('#certificate/')) {
      history.replaceState(null, '', window.location.pathname);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setStatusError(false);
    setStatusMsg('Securely verifying membership number and CNIC...');
    setRecord(null);

    try {
      const sb = requireSupabase();
      const { data, error } = await sb.rpc('verify_membership_certificate', {
        p_member_no: memberNo.trim().toUpperCase(),
        p_cnic: cnic.trim(),
      });
      if (error) throw error;
      const found = Array.isArray(data) ? data[0] : data;
      if (!found) {
        setStatusError(true);
        setStatusMsg('No approved certificate matched both membership number and CNIC.');
        return;
      }
      setStatusMsg('');
      setRecord(found);
    } catch (err) {
      setStatusError(true);
      setStatusMsg(err.message || 'Verification failed. Please try again.');
    }
  };

  const handleDownloadPng = async () => {
    const el = document.getElementById('printable-certificate-area');
    if (!el) return;
    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(el, { scale: 2, useCORS: true });
      const link = document.createElement('a');
      link.download = `AFBJ-Karachi-${record?.member_no || 'Certificate'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('Certificate PNG downloaded.');
    } catch {
      window.print();
    }
  };

  return (
    <div className="modal-backdrop" onClick={close}>
      <div className="modal-card" style={{ maxWidth: '880px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 className="font-serif-display" style={{ margin: 0, fontSize: '1.25rem' }}>
              Official Digital Membership Certificate
            </h3>
            <div style={{ fontSize: '0.75rem', color: '#d7e7e4' }}>
              Verify &amp; Download Certificate — {siteData.settings?.reg_no || 'Regd # 3324'}
            </div>
          </div>
          <button type="button" className="btn btn-compact btn-secondary" onClick={close}>Close</button>
        </div>

        <div style={{ padding: '1.5rem' }}>
          <form onSubmit={handleVerify} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
            <input className="input-control" required value={memberNo} onChange={(e) => setMemberNo(e.target.value)} placeholder="Membership No. (MEM-3324-001)" />
            <input className="input-control" required maxLength={15} value={cnic} onChange={(e) => setCnic(formatCnic(e.target.value))} placeholder="CNIC (42201-xxxxxxx-x)" style={{ fontFamily: 'monospace' }} />
            <button type="submit" className="btn btn-primary" style={{ paddingInline: '1.1rem' }}>Verify</button>
          </form>

          <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', margin: '0.5rem 0 0' }}>
            Both membership number and CNIC are verified securely; CNIC is not printed on the certificate.
          </p>

          {statusMsg && (
            <div
              style={{
                marginTop: '1rem',
                padding: '0.85rem 1rem',
                borderRadius: '10px',
                fontSize: '0.85rem',
                fontWeight: 600,
                background: statusError ? '#fef2f2' : '#f0f9f7',
                color: statusError ? '#991b1b' : 'var(--brand-primary)',
                border: `1px solid ${statusError ? '#fecaca' : '#bde0d9'}`,
              }}
            >
              {statusMsg}
            </div>
          )}

          {record && (
            <div style={{ marginTop: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginBottom: '0.85rem' }}>
                <button type="button" onClick={handleDownloadPng} className="btn btn-primary btn-compact">Download PNG</button>
                <button type="button" onClick={() => window.print()} className="btn btn-accent btn-compact">Print / Save PDF</button>
              </div>

              <div id="printable-certificate-area" className="certificate-sheet">
                <p dir="rtl" className="font-urdu" style={{ margin: 0, fontSize: '1.2rem', color: 'var(--brand-primary)', fontWeight: 700 }}>
                  انجمن فلاح و بہبودِ جٹاں کراچی
                </p>
                <h2 className="font-serif-display" style={{ margin: '0.2rem 0', fontSize: '1.65rem', color: 'var(--ink-primary)' }}>
                  {siteData.settings?.org_name || 'Anjuman-e-Falah-o-Behbood-e-Jattan Karachi'}
                </h2>
                <div style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--accent-bronze)' }}>
                  Government Registered Social Welfare Organization • {siteData.settings?.reg_no || 'Regd # 3324'}
                </div>

                <div style={{ margin: '1.25rem 0', padding: '0.35rem 1.2rem', display: 'inline-block', borderRadius: '999px', background: 'var(--brand-primary)', color: '#fff', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  Certificate of Official Membership
                </div>

                <p style={{ margin: '0.25rem 0', fontStyle: 'italic', fontSize: '0.88rem' }}>This is to certify that</p>
                <h3 className="font-serif-display" style={{ margin: '0.25rem 0', fontSize: '2rem', color: 'var(--ink-primary)' }}>
                  {record.full_name}
                </h3>
                <p style={{ margin: '0.5rem auto 1rem', maxWidth: '36rem', fontSize: '0.9rem' }}>
                  Is a verified bonafide member affiliated with{' '}
                  <strong style={{ color: 'var(--brand-primary)' }}>{record.unit_name || 'Karachi Unit'}</strong>.
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '1rem', borderTop: '1px solid #d5cbb6', paddingTop: '1rem', fontSize: '0.82rem' }}>
                  <div style={{ textAlign: 'left' }}>
                    <div><strong>Membership No.:</strong> <span style={{ fontFamily: 'monospace' }}>{record.member_no}</span></div>
                    <div>
                      <strong>Issue Date:</strong>{' '}
                      {record.approved_at
                        ? new Date(record.approved_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                        : 'Officially Approved'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700, color: 'var(--ink-primary)' }}>President / General Secretary</div>
                    <div style={{ color: 'var(--ink-muted)' }}>Central Executive Cabinet</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}