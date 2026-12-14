import React, { useCallback, useEffect, useState } from 'react';
import { requireSupabase } from '../lib/supabase.js';
import { useSite } from '../context/SiteContext.jsx';
import { DEFAULT_NAV_ORDER, removePublicStorageFiles, resolveNavigationOrder } from '../services/siteData.js';

export function AdminLoginModal() {
  const { adminLoginOpen, setAdminLoginOpen, setSession, setAdminPortalOpen, showToast } = useSite();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!adminLoginOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const sb = requireSupabase();
      const { data, error: authErr } = await sb.auth.signInWithPassword({ email: email.trim(), password });
      if (authErr) throw authErr;
      setSession(data.session);
      setAdminLoginOpen(false);
      setAdminPortalOpen(true);
      showToast('Signed in to CMS Dashboard.');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={() => setAdminLoginOpen(false)}>
      <div className="modal-card" style={{ maxWidth: '430px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 className="font-serif-display" style={{ margin: 0, fontSize: '1.2rem' }}>Secretariat Admin Login</h3>
            <div style={{ fontSize: '0.72rem', color: '#d7e7e4' }}>Supabase Email &amp; Password Auth</div>
          </div>
          <button type="button" className="btn btn-compact btn-secondary" onClick={() => setAdminLoginOpen(false)}>Close</button>
        </div>
        <form onSubmit={handleLogin} style={{ padding: '1.5rem', display: 'grid', gap: '1rem' }}>
          {error && <div style={{ background: '#fef2f2', color: '#991b1b', padding: '0.7rem', borderRadius: '8px', fontSize: '0.82rem' }}>{error}</div>}
          <div>
            <label className="field-label">Admin Email</label>
            <input type="email" required className="input-control" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="field-label">Password</label>
            <input type="password" required className="input-control" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: '0.75rem' }}>
            {loading ? 'Signing In...' : 'Sign In to CMS'}
          </button>
        </form>
      </div>
    </div>
  );
}

const TABS = [
  ['memberships', '1. Memberships'],
  ['units', '2. Karachi Units'],
  ['news', '3. News & Ticker'],
  ['activities', '4. Activities'],
  ['leadership', '5. Leadership'],
  ['projects', '6. Projects & Mission'],
  ['settings', '7. Identity & Nav'],
];

export function AdminPortalModal() {
  const {
    siteData,
    adminPortalOpen,
    setAdminPortalOpen,
    session,
    setSession,
    refreshPublicData,
    showToast,
  } = useSite();

  const [tab, setTab] = useState('memberships');
  const [members, setMembers] = useState([]);
  const [memberFilter, setMemberFilter] = useState('pending');
  const [memberQuery, setMemberQuery] = useState('');
  const [verifyTarget, setVerifyTarget] = useState(null);
  const [assignUnitId, setAssignUnitId] = useState('');
  const [cnicVerified, setCnicVerified] = useState(false);
  const [refsVerified, setRefsVerified] = useState(false);
  const [remarks, setRemarks] = useState('');
  const [bulkFile, setBulkFile] = useState(null);
  const [bulkRows, setBulkRows] = useState([]);
  const [bulkErrors, setBulkErrors] = useState([]);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkStatus, setBulkStatus] = useState('approved');

  const [unitForm, setUnitForm] = useState({ id: '', code: '', name: '', area: '', incharge: '', general_secretary: '', phone: '', office_address: '', sort_order: 0, description: '' });
  const [unitLeaderForm, setUnitLeaderForm] = useState({ id: '', unit_id: '', name: '', role: '', phone: '', bio: '', photo_url: '', sort_order: 0 });
  const [unitLeaderFile, setUnitLeaderFile] = useState(null);
  const [newsForm, setNewsForm] = useState({ id: '', title: '', title_urdu: '', date: '', is_ticker: true, summary: '' });
  const [actForm, setActForm] = useState({ id: '', title: '', date: '', category: '', location: '', description: '', photos: [] });
  const [actFiles, setActFiles] = useState([]);
  const [leaderForm, setLeaderForm] = useState({ id: '', name: '', role: '', urdu_role: '', sub_cast: '', sort_order: 0, show_on_home: false, bio: '', photo_url: '' });
  const [leaderFile, setLeaderFile] = useState(null);
  const [projForm, setProjForm] = useState({ id: '', title: '', category: 'Education', impact_stat: '', status: 'Active', description: '' });
  const [aboutForm, setAboutForm] = useState({ hero_subtitle: '', about_text: '', mission_text: '' });
  const [identityForm, setIdentityForm] = useState({ org_name: '', reg_no: '', urdu_tagline: '', contact_address: '', contact_phone: '', contact_whatsapp: '', contact_email: '', office_hours: '' });
  const [logoFile, setLogoFile] = useState(null);
  const [navPositions, setNavPositions] = useState({});

  const loadMembers = useCallback(async () => {
    try {
      const sb = requireSupabase();
      const { data, error } = await sb
        .from('memberships')
        .select('*, units(name, code)')
        .order('submitted_at', { ascending: false });
      if (error) showToast('Failed to load memberships: ' + error.message);
      else setMembers(data || []);
    } catch (err) {
      showToast(err.message);
    }
  }, [showToast]);

  useEffect(() => {
    if (!adminPortalOpen) return;
    loadMembers();
    const s = siteData.settings || {};
    setAboutForm({
      hero_subtitle: s.hero_subtitle || '',
      about_text: s.about_text || '',
      mission_text: s.mission_text || '',
    });
    setIdentityForm({
      org_name: s.org_name || 'Anjuman-e-Falah-o-Behbood-e-Jattan Karachi',
      reg_no: s.reg_no || 'Regd # 3324',
      urdu_tagline: s.urdu_tagline || '',
      contact_address: s.contact_address || '',
      contact_phone: s.contact_phone || '',
      contact_whatsapp: s.contact_whatsapp || '',
      contact_email: s.contact_email || '',
      office_hours: s.office_hours || '',
    });
    const order = resolveNavigationOrder(s.nav_section_order);
    const pos = {};
    order.forEach((id, idx) => { pos[id] = idx + 1; });
    setNavPositions(pos);
  }, [adminPortalOpen, loadMembers, siteData.settings]);

  if (!adminPortalOpen) return null;

  const logout = async () => {
    const sb = requireSupabase();
    await sb.auth.signOut();
    setSession(null);
    setAdminPortalOpen(false);
    showToast('Signed out.');
  };

  const openVerify = (m) => {
    setVerifyTarget(m);
    setAssignUnitId(m.assigned_unit_id || '');
    setCnicVerified(!!m.cnic_verified);
    setRefsVerified(!!m.refs_verified);
    setRemarks(m.admin_remarks || '');
  };

  const approveMember = async () => {
    if (!verifyTarget) return;
    if (!assignUnitId) return showToast('Please select a Karachi Unit before approving.');
    const sb = requireSupabase();
    const { data, error } = await sb
      .from('memberships')
      .update({
        status: 'approved',
        assigned_unit_id: assignUnitId,
        cnic_verified: cnicVerified,
        refs_verified: refsVerified,
        admin_remarks: remarks.trim(),
      })
      .eq('id', verifyTarget.id)
      .select('*, units(name, code)')
      .single();
    if (error) return showToast('Approval failed: ' + error.message);
    setVerifyTarget(data);
    await loadMembers();
    showToast(`Approved (${data.member_no})!`);
  };

  const rejectMember = async () => {
    if (!verifyTarget) return;
    const sb = requireSupabase();
    const { error } = await sb
      .from('memberships')
      .update({ status: 'rejected', admin_remarks: remarks.trim() })
      .eq('id', verifyTarget.id);
    if (error) return showToast('Rejection failed: ' + error.message);
    setVerifyTarget(null);
    await loadMembers();
    showToast('Application marked as rejected.');
  };

  const editMemberDetails = async (m) => {
    const fullName = prompt('Full Name:', m.full_name || '');
    if (fullName === null) return;
    const phone = prompt('WhatsApp / Phone:', m.phone || '');
    if (phone === null) return;
    const townCity = prompt('Town / City:', m.town_city || '');
    if (townCity === null) return;
    const sb = requireSupabase();
    const { error } = await sb
      .from('memberships')
      .update({ full_name: fullName.trim(), phone: phone.trim(), town_city: townCity.trim() })
      .eq('id', m.id);
    if (error) return showToast('Update failed: ' + error.message);
    await loadMembers();
    showToast('Member details updated.');
  };

  const saveUnit = async (e) => {
    e.preventDefault();
    const sb = requireSupabase();
    const { id, ...payload } = unitForm;
    payload.sort_order = Number(payload.sort_order || 0);
    const res = id
      ? await sb.from('units').update(payload).eq('id', id)
      : await sb.from('units').insert([payload]);
    if (res.error) return showToast('Unit error: ' + res.error.message);
    setUnitForm({ id: '', code: '', name: '', area: '', incharge: '', general_secretary: '', phone: '', office_address: '', sort_order: 0, description: '' });
    await refreshPublicData();
    showToast('Karachi unit saved.');
  };

  const deleteUnit = async (id) => {
    if (!confirm('Delete this unit permanently?')) return;
    const sb = requireSupabase();
    const { error } = await sb.from('units').delete().eq('id', id);
    if (error) return showToast(error.message);
    await refreshPublicData();
    showToast('Unit deleted.');
  };

  const saveUnitLeader = async (e) => {
    e.preventDefault();
    const sb = requireSupabase();
    let photoUrl = unitLeaderForm.photo_url;
    if (unitLeaderFile) {
      const ext = unitLeaderFile.name.split('.').pop() || 'jpg';
      const path = `unit-leader-${Date.now()}.${ext}`;
      const up = await sb.storage.from('leadership-photos').upload(path, unitLeaderFile);
      if (up.error) return showToast(up.error.message);
      photoUrl = sb.storage.from('leadership-photos').getPublicUrl(path).data.publicUrl;
    }
    const { id, ...rest } = unitLeaderForm;
    const payload = { ...rest, photo_url: photoUrl, sort_order: Number(rest.sort_order || 0) };
    const res = id
      ? await sb.from('unit_leadership').update(payload).eq('id', id)
      : await sb.from('unit_leadership').insert([payload]);
    if (res.error) return showToast(res.error.message);
    setUnitLeaderForm({ id: '', unit_id: '', name: '', role: '', phone: '', bio: '', photo_url: '', sort_order: 0 });
    setUnitLeaderFile(null);
    await refreshPublicData();
    showToast('Unit leader saved.');
  };

  const deleteUnitLeader = async (row) => {
    if (!confirm('Delete this unit leader?')) return;
    const sb = requireSupabase();
    const { error } = await sb.from('unit_leadership').delete().eq('id', row.id);
    if (error) return showToast(error.message);
    await removePublicStorageFiles('leadership-photos', [row.photo_url]);
    await refreshPublicData();
    showToast('Unit leader deleted.');
  };

  const saveNews = async (e) => {
    e.preventDefault();
    const sb = requireSupabase();
    const { id, ...payload } = newsForm;
    const res = id
      ? await sb.from('news').update(payload).eq('id', id)
      : await sb.from('news').insert([payload]);
    if (res.error) return showToast(res.error.message);
    setNewsForm({ id: '', title: '', title_urdu: '', date: '', is_ticker: true, summary: '' });
    await refreshPublicData();
    showToast('News saved.');
  };

  const deleteNews = async (id) => {
    if (!confirm('Delete this news item?')) return;
    const sb = requireSupabase();
    const { error } = await sb.from('news').delete().eq('id', id);
    if (error) return showToast(error.message);
    await refreshPublicData();
    showToast('News deleted.');
  };

  const saveActivity = async (e) => {
    e.preventDefault();
    const sb = requireSupabase();
    const photos = [...(actForm.photos || [])];
    for (const file of Array.from(actFiles || [])) {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `event-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const up = await sb.storage.from('activity-photos').upload(path, file);
      if (up.error) return showToast(up.error.message);
      const url = sb.storage.from('activity-photos').getPublicUrl(path).data?.publicUrl;
      if (url) photos.push(url);
    }
    const { id, ...rest } = actForm;
    const payload = { ...rest, photos };
    const res = id
      ? await sb.from('activities').update(payload).eq('id', id)
      : await sb.from('activities').insert([payload]);
    if (res.error) return showToast(res.error.message);
    setActForm({ id: '', title: '', date: '', category: '', location: '', description: '', photos: [] });
    setActFiles([]);
    await refreshPublicData();
    showToast('Activity saved.');
  };

  const deleteActivity = async (act) => {
    if (!confirm('Delete this activity and its uploaded photos?')) return;
    const sb = requireSupabase();
    const { error } = await sb.from('activities').delete().eq('id', act.id);
    if (error) return showToast(error.message);
    await removePublicStorageFiles('activity-photos', act.photos || []);
    await refreshPublicData();
    showToast('Activity deleted.');
  };

  const saveLeader = async (e) => {
    e.preventDefault();
    const sb = requireSupabase();
    let photoUrl = leaderForm.photo_url;
    if (leaderFile) {
      const ext = leaderFile.name.split('.').pop() || 'jpg';
      const path = `leader-${Date.now()}.${ext}`;
      const up = await sb.storage.from('leadership-photos').upload(path, leaderFile);
      if (up.error) return showToast(up.error.message);
      photoUrl = sb.storage.from('leadership-photos').getPublicUrl(path).data?.publicUrl;
    }
    const { id, ...rest } = leaderForm;
    const payload = { ...rest, photo_url: photoUrl, sort_order: Number(rest.sort_order || 0) };
    const res = id
      ? await sb.from('leadership').update(payload).eq('id', id)
      : await sb.from('leadership').insert([payload]);
    if (res.error) return showToast(res.error.message);
    setLeaderForm({ id: '', name: '', role: '', urdu_role: '', sub_cast: '', sort_order: 0, show_on_home: false, bio: '', photo_url: '' });
    setLeaderFile(null);
    await refreshPublicData();
    showToast('Cabinet leader saved.');
  };

  const deleteLeader = async (leader) => {
    if (!confirm('Delete this leader profile?')) return;
    const sb = requireSupabase();
    const { error } = await sb.from('leadership').delete().eq('id', leader.id);
    if (error) return showToast(error.message);
    await removePublicStorageFiles('leadership-photos', [leader.photo_url]);
    await refreshPublicData();
    showToast('Leader deleted.');
  };

  const saveProject = async (e) => {
    e.preventDefault();
    const sb = requireSupabase();
    const { id, ...payload } = projForm;
    const res = id
      ? await sb.from('projects').update(payload).eq('id', id)
      : await sb.from('projects').insert([payload]);
    if (res.error) return showToast(res.error.message);
    setProjForm({ id: '', title: '', category: 'Education', impact_stat: '', status: 'Active', description: '' });
    await refreshPublicData();
    showToast('Project saved.');
  };

  const deleteProject = async (id) => {
    if (!confirm('Delete this project?')) return;
    const sb = requireSupabase();
    const { error } = await sb.from('projects').delete().eq('id', id);
    if (error) return showToast(error.message);
    await refreshPublicData();
    showToast('Project deleted.');
  };

  const saveAbout = async (e) => {
    e.preventDefault();
    const sb = requireSupabase();
    const { error } = await sb
      .from('site_settings')
      .update({ ...aboutForm, updated_at: new Date().toISOString() })
      .eq('id', 1);
    if (error) return showToast(error.message);
    await refreshPublicData();
    showToast('About & Mission saved.');
  };

  const saveIdentity = async (e) => {
    e.preventDefault();
    const sb = requireSupabase();
    const { error } = await sb
      .from('site_settings')
      .update({ ...identityForm, updated_at: new Date().toISOString() })
      .eq('id', 1);
    if (error) return showToast(error.message);
    await refreshPublicData();
    showToast('Identity & Contact settings saved.');
  };

  const uploadLogo = async () => {
    if (!logoFile) return showToast('Select a logo file first.');
    const sb = requireSupabase();
    const ext = logoFile.name.split('.').pop() || 'png';
    const path = `organization-logo.${ext}`;
    const up = await sb.storage
      .from('organization-branding')
      .upload(path, logoFile, { upsert: true, contentType: logoFile.type });
    if (up.error) return showToast(up.error.message);
    const publicUrl = sb.storage.from('organization-branding').getPublicUrl(path).data.publicUrl + `?v=${Date.now()}`;
    const { error } = await sb
      .from('site_settings')
      .update({ logo_url: publicUrl, updated_at: new Date().toISOString() })
      .eq('id', 1);
    if (error) return showToast(error.message);
    setLogoFile(null);
    await refreshPublicData();
    showToast('Organization logo updated.');
  };

  const saveNavOrder = async (e) => {
    e.preventDefault();
    const values = DEFAULT_NAV_ORDER.map((id) => ({ id, pos: Number(navPositions[id]) }));
    if (values.some((v) => !Number.isInteger(v.pos) || v.pos < 1 || v.pos > 6) || new Set(values.map((v) => v.pos)).size !== 6) {
      return showToast('Assign unique positions from 1 to 6 to each section.');
    }
    const ordered = values.sort((a, b) => a.pos - b.pos).map((v) => v.id);
    const sb = requireSupabase();
    const { error } = await sb
      .from('site_settings')
      .update({ nav_section_order: ordered, updated_at: new Date().toISOString() })
      .eq('id', 1);
    if (error) return showToast(error.message);
    await refreshPublicData();
    showToast('Navigation order saved.');
  };

  const exportBackup = () => {
    const blob = new Blob(
      [JSON.stringify({ exported_at: new Date().toISOString(), ...siteData, memberships: members }, null, 2)],
      { type: 'application/json' },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AFBJ-3324-Backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };



  const downloadBulkExcelTemplate = async () => {
    try {
      const XLSX = await import('xlsx');
      const headers = [
        'Full Name', 'Father Name', 'Sub-cast', 'CNIC', 'Phone',
        'House No.', 'Street', 'Town/City', 'Native Village', 'Native Tehsil',
        'Native District', 'Native Province', 'Reference 1 Name', 'Reference 1 Unit',
        'Reference 2 Name', 'Reference 2 Unit', 'Karachi Unit',
        'Existing Membership Number', 'Approval Date',
      ];
      const sheet = XLSX.utils.aoa_to_sheet([headers]);
      sheet['!cols'] = headers.map((h) => ({ wch: Math.max(16, h.length + 3) }));
      const instructions = XLSX.utils.aoa_to_sheet([
        ['AFBJ BULK MEMBERSHIP IMPORT TEMPLATE'],
        ['Enter one member per row on the "Membership Import" sheet. Keep the column headings unchanged.'],
        ['Required fields', 'Full Name, Father Name, Sub-cast, CNIC (13 digits), Phone'],
        ['Required for approved import', 'Karachi Unit (enter the exact unit name or unit code already saved in Admin > Karachi Units)'],
        ['Optional fields', 'All address fields, Reference 1 Name/Unit, Reference 2 Name/Unit, Existing Membership Number, Approval Date'],
        ['Membership number policy', 'Existing Membership Number is preserved exactly. Leave it blank to let the system assign the next AFBJ number for an approved member.'],
        ['CNIC format', 'Enter 13 digits. Hyphens are accepted.'],
        ['Approval Date', 'Optional. Use YYYY-MM-DD. If blank, the import date is used for approved members.'],
        ['Important', 'Do not change or delete the column headings. Remove this instruction sheet only if desired; import reads the first sheet.'],
      ]);
      instructions['!cols'] = [{ wch: 34 }, { wch: 110 }];
      instructions['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 1 } }];
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, sheet, 'Membership Import');
      XLSX.utils.book_append_sheet(workbook, instructions, 'Instructions');
      XLSX.writeFile(workbook, 'AFBJ-Bulk-Membership-Import-Template.xlsx');
    } catch (err) {
      showToast('Could not create Excel template: ' + (err.message || 'Unknown error'));
    }
  };

  const normalizeImportKey = (value) => String(value ?? '').trim().toLowerCase().replace(/[\\s_/-]+/g, '');
  const importAliases = {
    full_name: ['fullname','name'], father_name: ['fathername'], sub_cast: ['subcast','subcaste','cast'],
    cnic: ['cnic','nationalid'], phone: ['phone','whatsapp','mobile'],
    house_no: ['houseno','house'], street: ['street','addressline'], town_city: ['towncity','city','town'],
    native_village: ['nativevillage','village'], native_tehsil: ['nativetehsil','tehsil'],
    native_district: ['nativedistrict','district'], native_province: ['nativeprovince','province'],
    ref1_name: ['reference1name','ref1name'], ref1_unit: ['reference1unit','ref1unit'],
    ref2_name: ['reference2name','ref2name'], ref2_unit: ['reference2unit','ref2unit'],
    assigned_unit: ['karachiunit','assignedunit','unit'], member_no: ['existingmembershipnumber','membershipnumber','memberno'],
    approved_at: ['approvaldate','approvedat'],
  };
  const mapImportRow = (row) => {
    const keys = Object.keys(row || {});
    const find = (field) => {
      const aliases = importAliases[field] || [normalizeImportKey(field)];
      const key = keys.find((k) => aliases.includes(normalizeImportKey(k)));
      return key ? String(row[key] ?? '').trim() : '';
    };
    return Object.fromEntries(Object.keys(importAliases).map((field) => [field, find(field)]));
  };
  const parseCsvRows = (text) => {
    const lines = text.replace(/^\\uFEFF/, '').split(/\\r?\\n/).filter((line) => line.trim());
    const parseLine = (line) => {
      const out = []; let value = ''; let quoted = false;
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (ch === '"' && line[i + 1] === '"' && quoted) { value += '"'; i += 1; }
        else if (ch === '"') quoted = !quoted;
        else if (ch === ',' && !quoted) { out.push(value); value = ''; }
        else value += ch;
      }
      out.push(value); return out;
    };
    const headers = parseLine(lines[0]).map((v) => v.trim());
    return lines.slice(1).map((line) => Object.fromEntries(parseLine(line).map((v, i) => [headers[i], v])));
  };
  const previewBulkImport = async (file) => {
    setBulkFile(file); setBulkRows([]); setBulkErrors([]);
    if (!file) return;
    try {
      let rawRows;
      if (/\\.csv$/i.test(file.name)) rawRows = parseCsvRows(await file.text());
      else if (/\\.(xlsx|xls)$/i.test(file.name)) {
        const XLSX = await import('xlsx');
        const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
        rawRows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { defval: '' });
      } else throw new Error('Choose an Excel (.xlsx/.xls) or CSV file.');
      const mapped = rawRows.map((row, index) => ({ ...mapImportRow(row), _row: index + 2 }));
      const seenCnic = new Set(); const seenMemberNo = new Set(); const issues = [];
      const existingCnic = new Set(members.map((m) => String(m.cnic || '').replace(/\\D/g, '')));
      const existingMemberNo = new Set(members.map((m) => String(m.member_no || '').toLowerCase()));
      mapped.forEach((row) => {
        const rowIssues = [];
        if (!row.full_name) rowIssues.push('Full Name is required');
        if (!row.father_name) rowIssues.push('Father Name is required');
        if (!row.sub_cast) rowIssues.push('Sub-cast is required');
        const digits = row.cnic.replace(/\\D/g, '');
        if (!/^\\d{13}$/.test(digits)) rowIssues.push('CNIC must contain 13 digits');
        else {
          if (existingCnic.has(digits)) rowIssues.push('CNIC already exists in database');
          if (seenCnic.has(digits)) rowIssues.push('Duplicate CNIC within this file');
          seenCnic.add(digits);
        }
        if (!row.phone) rowIssues.push('Phone / WhatsApp is required');
        if (bulkStatus === 'approved' && !row.assigned_unit) rowIssues.push('Karachi Unit is required for approved import');
        const unit = (siteData.units || []).find((u) => [u.code, u.name].some((v) => String(v || '').trim().toLowerCase() === row.assigned_unit.toLowerCase()));
        if (bulkStatus === 'approved' && row.assigned_unit && !unit) rowIssues.push('Karachi Unit does not match an existing unit code or name');
        if (row.member_no) {
          const key = row.member_no.toLowerCase();
          if (existingMemberNo.has(key)) rowIssues.push('Membership number already exists in database');
          if (seenMemberNo.has(key)) rowIssues.push('Duplicate membership number within this file');
          seenMemberNo.add(key);
        }
        if (rowIssues.length) issues.push({ row: row._row, issues: rowIssues });
        row._unitId = unit?.id || null;
        row._cnic = digits.length === 13 ? digits.replace(/^(\\d{5})(\\d{7})(\\d)$/, '$1-$2-$3') : row.cnic;
      });
      setBulkRows(mapped); setBulkErrors(issues);
      showToast(`Preview ready: ${mapped.length} rows, ${issues.length} with validation issues.`);
    } catch (err) { showToast('Import preview failed: ' + (err.message || 'Unable to read file')); }
  };
  const runBulkImport = async () => {
    if (!bulkRows.length) return showToast('Choose a file and preview it first.');
    if (bulkErrors.length) return showToast('Fix all validation and duplicate issues before importing.');
    setBulkLoading(true);
    try {
      const sb = requireSupabase();
      const payload = [];
      for (const row of bulkRows) {
        const { data: trackingId, error: trackingError } = await sb.rpc('next_membership_tracking_id');
        if (trackingError) throw trackingError;
        payload.push({
          tracking_id: trackingId, member_no: row.member_no || null, status: bulkStatus,
          full_name: row.full_name, father_name: row.father_name, sub_cast: row.sub_cast,
          cnic: row._cnic, phone: row.phone,
          house_no: row.house_no || null, street: row.street || null, town_city: row.town_city || null,
          native_village: row.native_village || null, native_tehsil: row.native_tehsil || null,
          native_district: row.native_district || null, native_province: row.native_province || null,
          ref1_name: row.ref1_name || null, ref1_unit: row.ref1_unit || null,
          ref2_name: row.ref2_name || null, ref2_unit: row.ref2_unit || null,
          assigned_unit_id: bulkStatus === 'approved' ? row._unitId : null,
          cnic_verified: bulkStatus === 'approved', refs_verified: bulkStatus === 'approved',
          approved_at: bulkStatus === 'approved' ? (row.approved_at || new Date().toISOString()) : null,
        });
      }
      for (let i = 0; i < payload.length; i += 100) {
        const { error } = await sb.from('memberships').insert(payload.slice(i, i + 100));
        if (error) throw error;
      }
      setBulkFile(null); setBulkRows([]); setBulkErrors([]);
      await loadMembers();
      showToast(`Successfully imported ${payload.length} membership records.`);
    } catch (err) { showToast('Bulk import failed: ' + (err.message || 'Unknown error')); }
    finally { setBulkLoading(false); }
  };

  const filteredMembers = members.filter(
    (m) =>
      m.status === memberFilter &&
      (!memberQuery.trim() ||
        [m.full_name, m.cnic, m.tracking_id, m.member_no]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(memberQuery.trim().toLowerCase()))),
  );

  const certUrl = verifyTarget?.member_no
    ? `${window.location.origin}${window.location.pathname}#certificate/${encodeURIComponent(verifyTarget.member_no)}`
    : '';
  const cleanMemberPhone = (verifyTarget?.phone || '').replace(/[^0-9]/g, '').replace(/^0/, '92');
  const waMessage = verifyTarget?.member_no
    ? `Assalam-o-Alaikum ${verifyTarget.full_name},\n\nYour membership for *${siteData.settings?.org_name || 'Anjuman-e-Falah-o-Behbood-e-Jattan Karachi'} (${siteData.settings?.reg_no || 'Regd # 3324'})* is APPROVED.\n\n*Membership No:* ${verifyTarget.member_no}\n*Certificate Link:* ${certUrl}`
    : '';

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 className="font-serif-display" style={{ margin: 0, fontSize: '1.25rem' }}>Admin &amp; CMS Control Center</h2>
            <div style={{ fontSize: '0.75rem', color: '#d7e7e4' }}>Signed in as: {session?.user?.email || 'Admin'}</div>
          </div>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            <button type="button" onClick={exportBackup} className="btn btn-secondary btn-compact">Export JSON</button>
            <button type="button" onClick={() => setAdminPortalOpen(false)} className="btn btn-secondary btn-compact">Back to Site</button>
            <button type="button" onClick={logout} className="btn btn-danger btn-compact">Sign Out</button>
          </div>
        </div>

        <div style={{ background: '#fff', borderBottom: '1px solid var(--border-hairline)', padding: '0.75rem 1.5rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {TABS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`btn btn-compact ${tab === key ? 'btn-primary' : 'btn-ghost-dark'}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ padding: '1.5rem' }}>
          {tab === 'memberships' && (
            <div style={{ display: 'grid', gap: '1rem' }}>

              <div className="card" style={{ display: 'grid', gap: '0.8rem' }}>
                <div>
                  <h3 className="font-serif-display" style={{ margin: 0 }}>Bulk Membership Import</h3>
                  <div style={{ color: 'var(--ink-muted)', fontSize: '0.8rem' }}>Upload Excel (.xlsx/.xls) or CSV. Reference details and all address fields are optional.</div>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <input type="file" accept=".xlsx,.xls,.csv" onChange={(e) => previewBulkImport(e.target.files?.[0] || null)} />
                  <select className="select-control" value={bulkStatus} onChange={(e) => setBulkStatus(e.target.value)}>
                    <option value="approved">Import as Approved Members</option>
                    <option value="pending">Import as Pending Applications</option>
                  </select>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                  Required: Full Name, Father Name, Sub-cast, CNIC (13 digits), Phone. For approved imports, Karachi Unit is also required.
                  Existing Membership Number is optional; existing values are preserved, and missing numbers are assigned by the database with the AFBJ prefix.
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
                  <button type="button" className="btn btn-primary btn-compact" onClick={downloadBulkExcelTemplate}>Download Excel Format (.xlsx)</button>
                  <a href="data:text/csv;charset=utf-8,Full%20Name%2CFather%20Name%2CSub-cast%2CCNIC%2CPhone%2CHouse%20No.%2CStreet%2CTown%2FCity%2CNative%20Village%2CNative%20Tehsil%2CNative%20District%2CNative%20Province%2CReference%201%20Name%2CReference%201%20Unit%2CReference%202%20Name%2CReference%202%20Unit%2CKarachi%20Unit%2CExisting%20Membership%20Number%2CApproval%20Date%0A" download="AFBJ-membership-import-template.csv">Download CSV format</a>
                </div>
                {bulkRows.length > 0 && <div style={{ fontSize: '0.82rem' }}>Preview: <strong>{bulkRows.length}</strong> rows • <strong>{bulkErrors.length}</strong> rows need correction.</div>}
                {bulkErrors.length > 0 && <div style={{ maxHeight: '150px', overflow: 'auto', color: '#a12b2b', fontSize: '0.78rem' }}>{bulkErrors.map((e) => <div key={e.row}>Row {e.row}: {e.issues.join('; ')}</div>)}</div>}
                {bulkRows.length > 0 && <div style={{ overflowX: 'auto', maxHeight: '260px' }}><table style={{ width: '100%', fontSize: '0.75rem' }}><thead><tr>{['Row','Name','CNIC','Phone','Unit','Membership No.','Status'].map((h) => <th key={h} style={{ textAlign: 'left', padding: '0.35rem' }}>{h}</th>)}</tr></thead><tbody>{bulkRows.slice(0, 100).map((r) => <tr key={r._row}><td>{r._row}</td><td>{r.full_name}</td><td>{r._cnic}</td><td>{r.phone}</td><td>{r.assigned_unit || '—'}</td><td>{r.member_no || 'Auto AFBJ'}</td><td>{bulkStatus}</td></tr>)}</tbody></table>{bulkRows.length > 100 && <div>Showing first 100 rows.</div>}</div>}
                <button type="button" className="btn btn-primary btn-compact" disabled={!bulkRows.length || bulkErrors.length > 0 || bulkLoading} onClick={runBulkImport}>{bulkLoading ? 'Importing...' : `Import ${bulkRows.length} Members`}</button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem' }}>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {['pending', 'approved', 'rejected'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setMemberFilter(st)}
                      className={`btn btn-compact ${memberFilter === st ? 'btn-accent' : 'btn-ghost-dark'}`}
                    >
                      {st[0].toUpperCase() + st.slice(1)} ({members.filter((m) => m.status === st).length})
                    </button>
                  ))}
                </div>
                <input
                  className="input-control"
                  style={{ maxWidth: '18rem' }}
                  placeholder="Search name, CNIC, or tracking ID..."
                  value={memberQuery}
                  onChange={(e) => setMemberQuery(e.target.value)}
                />
              </div>

              {filteredMembers.length ? (
                filteredMembers.map((m) => (
                  <div key={m.id} className="card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ fontSize: '0.84rem' }}>
                      <strong>{m.member_no || m.tracking_id}</strong> — <strong>{m.full_name}</strong> S/O {m.father_name} ({m.sub_cast})
                      <div style={{ color: 'var(--ink-muted)' }}>
                        CNIC: {m.cnic} • WhatsApp: {m.phone} • {m.town_city}
                      </div>
                      <div style={{ color: 'var(--ink-muted)' }}>
                        Refs: {m.ref1_name} ({m.ref1_unit}) &amp; {m.ref2_name} ({m.ref2_unit})
                        {m.units?.name ? ` • Assigned: ${m.units.name}` : ''}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.45rem' }}>
                      <button type="button" className="btn btn-secondary btn-compact" onClick={() => editMemberDetails(m)}>Edit</button>
                      <button type="button" className="btn btn-primary btn-compact" onClick={() => openVerify(m)}>
                        {m.status === 'pending' ? 'Verify & Assign Unit' : 'Manage / WhatsApp'}
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="card" style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
                  No {memberFilter} membership records found.
                </div>
              )}

              {verifyTarget && (
                <div className="card" style={{ borderColor: 'var(--brand-primary)' }}>
                  <h3 className="font-serif-display" style={{ marginTop: 0 }}>
                    Verify: {verifyTarget.full_name} ({verifyTarget.tracking_id})
                  </h3>
                  <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1rem' }}>
                    <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                      <input type="checkbox" checked={cnicVerified} onChange={(e) => setCnicVerified(e.target.checked)} /> CNIC &amp; Sub-cast verified
                    </label>
                    <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                      <input type="checkbox" checked={refsVerified} onChange={(e) => setRefsVerified(e.target.checked)} /> Both unit references verified
                    </label>
                    <div>
                      <label className="field-label">Assign Karachi Unit (Required for Approval)</label>
                      <select className="select-control" value={assignUnitId} onChange={(e) => setAssignUnitId(e.target.value)}>
                        <option value="">-- Select Karachi Unit --</option>
                        {(siteData.units || []).map((u) => (
                          <option key={u.id} value={u.id}>{u.code} - {u.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="field-label">Admin Remarks</label>
                      <input className="input-control" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
                    </div>
                  </div>

                  {verifyTarget.status === 'approved' && verifyTarget.member_no && (
                    <div style={{ background: '#f0f9f7', padding: '0.85rem', borderRadius: '10px', marginBottom: '1rem', fontSize: '0.84rem' }}>
                      <div><strong>Approved No.:</strong> {verifyTarget.member_no}</div>
                      <a
                        href={`https://wa.me/${cleanMemberPhone}?text=${encodeURIComponent(waMessage)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary btn-compact"
                        style={{ marginTop: '0.5rem' }}
                      >
                        Send Certificate Link on WhatsApp
                      </a>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button type="button" onClick={approveMember} className="btn btn-primary btn-compact">Approve &amp; Generate Certificate</button>
                    <button type="button" onClick={rejectMember} className="btn btn-danger btn-compact">Reject</button>
                    <button type="button" onClick={() => setVerifyTarget(null)} className="btn btn-ghost-dark btn-compact">Close</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'units' && (
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>Show Karachi Units Section on Public Website</strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>Toggle public visibility of units directory.</div>
                </div>
                <input
                  type="checkbox"
                  checked={siteData.settings?.show_units_section !== false}
                  onChange={async (e) => {
                    const sb = requireSupabase();
                    const { error } = await sb
                      .from('site_settings')
                      .update({ show_units_section: e.target.checked, updated_at: new Date().toISOString() })
                      .eq('id', 1);
                    if (error) return showToast(error.message);
                    await refreshPublicData();
                    showToast('Units visibility updated.');
                  }}
                />
              </div>

              <form onSubmit={saveUnit} className="card" style={{ display: 'grid', gap: '0.85rem' }}>
                <h3 className="font-serif-display" style={{ margin: 0 }}>{unitForm.id ? 'Edit Karachi Unit' : 'Add Karachi Unit'}</h3>
                <div className="grid-3">
                  <input className="input-control" required placeholder="Code (UNIT-07)" value={unitForm.code} onChange={(e) => setUnitForm({ ...unitForm, code: e.target.value })} />
                  <input className="input-control" required placeholder="Unit Name" value={unitForm.name} onChange={(e) => setUnitForm({ ...unitForm, name: e.target.value })} />
                  <input className="input-control" required placeholder="Areas Covered" value={unitForm.area} onChange={(e) => setUnitForm({ ...unitForm, area: e.target.value })} />
                  <input className="input-control" required placeholder="In-Charge" value={unitForm.incharge} onChange={(e) => setUnitForm({ ...unitForm, incharge: e.target.value })} />
                  <input className="input-control" placeholder="General Secretary" value={unitForm.general_secretary} onChange={(e) => setUnitForm({ ...unitForm, general_secretary: e.target.value })} />
                  <input className="input-control" placeholder="Phone / WhatsApp" value={unitForm.phone} onChange={(e) => setUnitForm({ ...unitForm, phone: e.target.value })} />
                  <input className="input-control" placeholder="Office Address" value={unitForm.office_address} onChange={(e) => setUnitForm({ ...unitForm, office_address: e.target.value })} />
                  <input className="input-control" type="number" placeholder="Sort Order" value={unitForm.sort_order} onChange={(e) => setUnitForm({ ...unitForm, sort_order: e.target.value })} />
                </div>
                <textarea className="textarea-control" rows={2} placeholder="Description..." value={unitForm.description} onChange={(e) => setUnitForm({ ...unitForm, description: e.target.value })} />
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="submit" className="btn btn-primary btn-compact">Save Unit</button>
                  {unitForm.id && (
                    <button type="button" className="btn btn-ghost-dark btn-compact" onClick={() => setUnitForm({ id: '', code: '', name: '', area: '', incharge: '', general_secretary: '', phone: '', office_address: '', sort_order: 0, description: '' })}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="grid-2">
                {(siteData.units || []).map((u) => (
                  <div key={u.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem' }}>
                    <div style={{ fontSize: '0.84rem' }}>
                      <strong>{u.code} — {u.name}</strong>
                      <div style={{ color: 'var(--ink-muted)' }}>{u.area} • {u.incharge}</div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button type="button" className="btn btn-secondary btn-compact" onClick={() => setUnitForm({ ...u, general_secretary: u.general_secretary || '', phone: u.phone || '', office_address: u.office_address || '', description: u.description || '' })}>Edit</button>
                      <button type="button" className="btn btn-danger btn-compact" onClick={() => deleteUnit(u.id)}>Del</button>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={saveUnitLeader} className="card" style={{ display: 'grid', gap: '0.85rem' }}>
                <h3 className="font-serif-display" style={{ margin: 0 }}>Unit Leaders &amp; Portraits</h3>
                <div className="grid-3">
                  <select className="select-control" required value={unitLeaderForm.unit_id} onChange={(e) => setUnitLeaderForm({ ...unitLeaderForm, unit_id: e.target.value })}>
                    <option value="">Select Unit</option>
                    {(siteData.units || []).map((u) => <option key={u.id} value={u.id}>{u.code} - {u.name}</option>)}
                  </select>
                  <input className="input-control" required placeholder="Leader Name" value={unitLeaderForm.name} onChange={(e) => setUnitLeaderForm({ ...unitLeaderForm, name: e.target.value })} />
                  <input className="input-control" required placeholder="Designation" value={unitLeaderForm.role} onChange={(e) => setUnitLeaderForm({ ...unitLeaderForm, role: e.target.value })} />
                  <input className="input-control" placeholder="Phone" value={unitLeaderForm.phone} onChange={(e) => setUnitLeaderForm({ ...unitLeaderForm, phone: e.target.value })} />
                  <input type="file" accept="image/*" onChange={(e) => setUnitLeaderFile(e.target.files?.[0] || null)} />
                </div>
                <textarea className="textarea-control" rows={2} placeholder="Bio..." value={unitLeaderForm.bio} onChange={(e) => setUnitLeaderForm({ ...unitLeaderForm, bio: e.target.value })} />
                <button type="submit" className="btn btn-primary btn-compact" style={{ width: 'fit-content' }}>Save Unit Leader</button>
                <div className="grid-2">
                  {(siteData.unitLeadership || []).map((ul) => (
                    <div key={ul.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontSize: '0.82rem' }}><strong>{ul.name}</strong> — {ul.role}</div>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button type="button" className="btn btn-secondary btn-compact" onClick={() => setUnitLeaderForm({ ...ul, phone: ul.phone || '', bio: ul.bio || '', photo_url: ul.photo_url || '' })}>Edit</button>
                        <button type="button" className="btn btn-danger btn-compact" onClick={() => deleteUnitLeader(ul)}>Del</button>
                      </div>
                    </div>
                  ))}
                </div>
              </form>
            </div>
          )}

          {tab === 'news' && (
            <div style={{ display: 'grid', gap: '1.25rem' }}>
              <form onSubmit={saveNews} className="card" style={{ display: 'grid', gap: '0.85rem' }}>
                <h3 className="font-serif-display" style={{ margin: 0 }}>{newsForm.id ? 'Edit News' : 'Publish News / Circular'}</h3>
                <div className="grid-2">
                  <input className="input-control" required placeholder="Headline (English)" value={newsForm.title} onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })} />
                  <input className="input-control font-urdu" dir="rtl" placeholder="اردو عنوان" value={newsForm.title_urdu} onChange={(e) => setNewsForm({ ...newsForm, title_urdu: e.target.value })} />
                  <input className="input-control" type="date" required value={newsForm.date} onChange={(e) => setNewsForm({ ...newsForm, date: e.target.value })} />
                  <label style={{ fontSize: '0.84rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input type="checkbox" checked={newsForm.is_ticker} onChange={(e) => setNewsForm({ ...newsForm, is_ticker: e.target.checked })} />
                    Show in Breaking News Ticker
                  </label>
                </div>
                <textarea className="textarea-control" rows={3} required placeholder="Details..." value={newsForm.summary} onChange={(e) => setNewsForm({ ...newsForm, summary: e.target.value })} />
                <button type="submit" className="btn btn-primary btn-compact" style={{ width: 'fit-content' }}>Save News</button>
              </form>

              {(siteData.news || []).map((n) => (
                <div key={n.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                  <div>
                    <strong>{n.title}</strong> <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>({n.date})</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button type="button" className="btn btn-secondary btn-compact" onClick={() => setNewsForm({ ...n, title_urdu: n.title_urdu || '' })}>Edit</button>
                    <button type="button" className="btn btn-danger btn-compact" onClick={() => deleteNews(n.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'activities' && (
            <div style={{ display: 'grid', gap: '1.25rem' }}>
              <form onSubmit={saveActivity} className="card" style={{ display: 'grid', gap: '0.85rem' }}>
                <h3 className="font-serif-display" style={{ margin: 0 }}>{actForm.id ? 'Edit Activity' : 'Post Community Activity'}</h3>
                <div className="grid-2">
                  <input className="input-control" required placeholder="Activity Title" value={actForm.title} onChange={(e) => setActForm({ ...actForm, title: e.target.value })} />
                  <input className="input-control" type="date" required value={actForm.date} onChange={(e) => setActForm({ ...actForm, date: e.target.value })} />
                  <input className="input-control" required placeholder="Category" value={actForm.category} onChange={(e) => setActForm({ ...actForm, category: e.target.value })} />
                  <input className="input-control" placeholder="Location / Unit" value={actForm.location} onChange={(e) => setActForm({ ...actForm, location: e.target.value })} />
                </div>
                <textarea className="textarea-control" rows={3} required placeholder="Event highlights..." value={actForm.description} onChange={(e) => setActForm({ ...actForm, description: e.target.value })} />
                <div>
                  <label className="field-label">Upload Event Photos (`activity-photos`)</label>
                  <input type="file" accept="image/*" multiple onChange={(e) => setActFiles(Array.from(e.target.files || []))} />
                </div>
                <button type="submit" className="btn btn-primary btn-compact" style={{ width: 'fit-content' }}>Save Activity</button>
              </form>

              <div className="grid-2">
                {(siteData.activities || []).map((a) => (
                  <div key={a.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong>{a.title}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>{a.date} • {(a.photos || []).length} photo(s)</div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button type="button" className="btn btn-secondary btn-compact" onClick={() => setActForm({ ...a, location: a.location || '', photos: a.photos || [] })}>Edit</button>
                      <button type="button" className="btn btn-danger btn-compact" onClick={() => deleteActivity(a)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'leadership' && (
            <div style={{ display: 'grid', gap: '1.25rem' }}>
              <form onSubmit={saveLeader} className="card" style={{ display: 'grid', gap: '0.85rem' }}>
                <h3 className="font-serif-display" style={{ margin: 0 }}>{leaderForm.id ? 'Edit Cabinet Leader' : 'Add Cabinet Leader'}</h3>
                <div className="grid-3">
                  <input className="input-control" required placeholder="Full Name" value={leaderForm.name} onChange={(e) => setLeaderForm({ ...leaderForm, name: e.target.value })} />
                  <input className="input-control" required placeholder="Designation (e.g. President)" value={leaderForm.role} onChange={(e) => setLeaderForm({ ...leaderForm, role: e.target.value })} />
                  <input className="input-control font-urdu" dir="rtl" placeholder="عہدہ اردو میں" value={leaderForm.urdu_role} onChange={(e) => setLeaderForm({ ...leaderForm, urdu_role: e.target.value })} />
                  <input className="input-control" placeholder="Sub Cast (Gotra)" value={leaderForm.sub_cast} onChange={(e) => setLeaderForm({ ...leaderForm, sub_cast: e.target.value })} />
                  <input className="input-control" type="number" placeholder="Sort Order" value={leaderForm.sort_order} onChange={(e) => setLeaderForm({ ...leaderForm, sort_order: e.target.value })} />
                  <input type="file" accept="image/*" onChange={(e) => setLeaderFile(e.target.files?.[0] || null)} />
                </div>
                <textarea className="textarea-control" rows={2} placeholder="Bio..." value={leaderForm.bio} onChange={(e) => setLeaderForm({ ...leaderForm, bio: e.target.value })} />
                <label style={{ fontSize: '0.84rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input type="checkbox" checked={leaderForm.show_on_home} onChange={(e) => setLeaderForm({ ...leaderForm, show_on_home: e.target.checked })} />
                  Show this leader on Home Page
                </label>
                <button type="submit" className="btn btn-primary btn-compact" style={{ width: 'fit-content' }}>Save Leader</button>
              </form>

              <div className="grid-3">
                {(siteData.leadership || []).map((l) => (
                  <div key={l.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong>{l.name}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--accent-bronze)' }}>{l.role}</div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button type="button" className="btn btn-secondary btn-compact" onClick={() => setLeaderForm({ ...l, urdu_role: l.urdu_role || '', sub_cast: l.sub_cast || '', bio: l.bio || '', photo_url: l.photo_url || '', show_on_home: !!l.show_on_home })}>Edit</button>
                      <button type="button" className="btn btn-danger btn-compact" onClick={() => deleteLeader(l)}>Del</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'projects' && (
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <form onSubmit={saveAbout} className="card" style={{ display: 'grid', gap: '0.85rem' }}>
                <h3 className="font-serif-display" style={{ margin: 0 }}>Hero Intro, About &amp; Mission</h3>
                <div>
                  <label className="field-label">Hero Subtitle</label>
                  <textarea className="textarea-control" rows={2} value={aboutForm.hero_subtitle} onChange={(e) => setAboutForm({ ...aboutForm, hero_subtitle: e.target.value })} />
                </div>
                <div className="grid-2">
                  <div>
                    <label className="field-label">About Organization</label>
                    <textarea className="textarea-control" rows={4} value={aboutForm.about_text} onChange={(e) => setAboutForm({ ...aboutForm, about_text: e.target.value })} />
                  </div>
                  <div>
                    <label className="field-label">Our Mission</label>
                    <textarea className="textarea-control" rows={4} value={aboutForm.mission_text} onChange={(e) => setAboutForm({ ...aboutForm, mission_text: e.target.value })} />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary btn-compact" style={{ width: 'fit-content' }}>Save About &amp; Mission</button>
              </form>

              <form onSubmit={saveProject} className="card" style={{ display: 'grid', gap: '0.85rem' }}>
                <h3 className="font-serif-display" style={{ margin: 0 }}>{projForm.id ? 'Edit Welfare Project' : 'Add Welfare Project'}</h3>
                <div className="grid-4">
                  <input className="input-control" required placeholder="Project Title" value={projForm.title} onChange={(e) => setProjForm({ ...projForm, title: e.target.value })} />
                  <select className="select-control" value={projForm.category} onChange={(e) => setProjForm({ ...projForm, category: e.target.value })}>
                    <option value="Education">Education</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Welfare">Welfare</option>
                    <option value="Culture">Culture</option>
                  </select>
                  <input className="input-control" placeholder="Impact Stat" value={projForm.impact_stat} onChange={(e) => setProjForm({ ...projForm, impact_stat: e.target.value })} />
                  <input className="input-control" placeholder="Status" value={projForm.status} onChange={(e) => setProjForm({ ...projForm, status: e.target.value })} />
                </div>
                <textarea className="textarea-control" rows={2} required placeholder="Description..." value={projForm.description} onChange={(e) => setProjForm({ ...projForm, description: e.target.value })} />
                <button type="submit" className="btn btn-primary btn-compact" style={{ width: 'fit-content' }}>Save Project</button>
              </form>

              <div className="grid-2">
                {(siteData.projects || []).map((p) => (
                  <div key={p.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong>{p.title}</strong> <span style={{ fontSize: '0.78rem', color: 'var(--accent-bronze)' }}>({p.category})</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button type="button" className="btn btn-secondary btn-compact" onClick={() => setProjForm({ ...p, impact_stat: p.impact_stat || '', status: p.status || 'Active' })}>Edit</button>
                      <button type="button" className="btn btn-danger btn-compact" onClick={() => deleteProject(p.id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <div style={{ display: 'grid', gap: '1.5rem', maxWidth: '780px' }}>
              <form onSubmit={saveNavOrder} className="card" style={{ display: 'grid', gap: '0.85rem' }}>
                <h3 className="font-serif-display" style={{ margin: 0 }}>Website Navigation Order (1–6)</h3>
                <div className="grid-2">
                  {DEFAULT_NAV_ORDER.map((sectionId) => (
                    <label key={sectionId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--border-hairline)', padding: '0.6rem 0.85rem', borderRadius: '9px', fontSize: '0.86rem', fontWeight: 600 }}>
                      <span>{sectionId}</span>
                      <input
                        type="number"
                        min={1}
                        max={6}
                        required
                        className="input-control"
                        style={{ width: '4.5rem', textAlign: 'center' }}
                        value={navPositions[sectionId] || 1}
                        onChange={(e) => setNavPositions({ ...navPositions, [sectionId]: e.target.value })}
                      />
                    </label>
                  ))}
                </div>
                <button type="submit" className="btn btn-primary btn-compact" style={{ width: 'fit-content' }}>Save Navigation Order</button>
              </form>

              <div className="card" style={{ display: 'grid', gap: '0.75rem' }}>
                <h3 className="font-serif-display" style={{ margin: 0 }}>Organization Logo</h3>
                <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} />
                <button type="button" onClick={uploadLogo} className="btn btn-primary btn-compact" style={{ width: 'fit-content' }}>
                  Upload &amp; Update Website Logo
                </button>
              </div>

              <form onSubmit={saveIdentity} className="card" style={{ display: 'grid', gap: '0.85rem' }}>
                <h3 className="font-serif-display" style={{ margin: 0 }}>Identity &amp; Secretariat Contact</h3>
                <div className="grid-2">
                  <div>
                    <label className="field-label">Organization Name</label>
                    <input className="input-control" required value={identityForm.org_name} onChange={(e) => setIdentityForm({ ...identityForm, org_name: e.target.value })} />
                  </div>
                  <div>
                    <label className="field-label">Registration Number</label>
                    <input className="input-control" required value={identityForm.reg_no} onChange={(e) => setIdentityForm({ ...identityForm, reg_no: e.target.value })} />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label className="field-label">Urdu Tagline</label>
                    <input className="input-control font-urdu" dir="rtl" value={identityForm.urdu_tagline} onChange={(e) => setIdentityForm({ ...identityForm, urdu_tagline: e.target.value })} />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label className="field-label">Central Secretariat Address</label>
                    <input className="input-control" value={identityForm.contact_address} onChange={(e) => setIdentityForm({ ...identityForm, contact_address: e.target.value })} />
                  </div>
                  <div>
                    <label className="field-label">Phone</label>
                    <input className="input-control" value={identityForm.contact_phone} onChange={(e) => setIdentityForm({ ...identityForm, contact_phone: e.target.value })} />
                  </div>
                  <div>
                    <label className="field-label">WhatsApp</label>
                    <input className="input-control" value={identityForm.contact_whatsapp} onChange={(e) => setIdentityForm({ ...identityForm, contact_whatsapp: e.target.value })} />
                  </div>
                  <div>
                    <label className="field-label">Email</label>
                    <input className="input-control" type="email" value={identityForm.contact_email} onChange={(e) => setIdentityForm({ ...identityForm, contact_email: e.target.value })} />
                  </div>
                  <div>
                    <label className="field-label">Office Hours</label>
                    <input className="input-control" value={identityForm.office_hours} onChange={(e) => setIdentityForm({ ...identityForm, office_hours: e.target.value })} />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary btn-compact" style={{ width: 'fit-content' }}>Save All Settings</button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}