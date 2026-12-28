import { createContext, useContext, useEffect, useRef, useState } from 'react';

export const AdminContext = createContext(null);
export const useAdmin = () => useContext(AdminContext);
export const clone = value => JSON.parse(JSON.stringify(value));
export const routeTo = path => { location.hash = `admin/${path}`; };
export const dateLabel = value => value ? new Date(value.length === 10 ? `${value}T12:00:00` : value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not set';

export function Icon({ name = 'grid', size = 20 }) {
  const paths = {
    grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    inbox: 'M4 4h16v16H4z M4 14h5l2 3h2l2-3h5 M8 8h8',
    leaf: 'M20 3C7 2 2 8 5 15s13 7 15-12z M4 21L16 8',
    page: 'M5 3h10l4 4v14H5z M14 3v5h5 M9 12h6 M9 16h6',
    image: 'M3 4h18v16H3z M3 16l6-6 4 4 3-3 5 6 M16 8h.01',
    settings: 'M4 6h16 M4 12h16 M4 18h16 M8 3v6 M16 9v6 M10 15v6',
    arrow: 'M5 12h14 M14 7l5 5-5 5',
    back: 'M19 12H5 M10 7l-5 5 5 5',
    plus: 'M12 5v14 M5 12h14',
    search: 'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
    check: 'M5 12l4 4L19 6',
    clock: 'M12 8v5l3 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
    menu: 'M4 6h16 M4 12h16 M4 18h16',
    close: 'M6 6l12 12 M6 18L18 6',
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] || paths.page} /></svg>;
}

export function Button({ children, variant = 'secondary', icon, className = '', ...props }) {
  return <button type="button" className={`ad-btn ad-${variant} ${className}`} {...props}>{icon && <Icon name={icon} size={17} />}{children}</button>;
}
export function LinkButton({ to, children, variant = 'secondary', icon, ...props }) {
  return <a className={`ad-btn ad-${variant}`} href={`#admin/${to}`} {...props}>{icon && <Icon name={icon} size={17} />}{children}</a>;
}
export function Badge({ children, tone }) {
  const value = String(children).toLowerCase();
  const inferred = /expired|overdue|restricted|archived|declined/.test(value) ? 'danger' : /draft|limited|awaiting|review|new|unassigned/.test(value) ? 'amber' : /published|available|completed|active|public|approved|delivered|won/.test(value) ? 'green' : 'neutral';
  return <span className={`ad-badge ad-tone-${tone || inferred}`}>{children}</span>;
}
export function PageHeader({ eyebrow, title, description, children }) {
  return <header className="ad-page-head"><div><div className="ad-eyebrow">{eyebrow || 'Merriment workspace'}</div><h1>{title}</h1>{description && <p>{description}</p>}</div><div className="ad-actions">{children}</div></header>;
}
export function Panel({ title, description, children, action, className = '' }) {
  return <section className={`ad-panel ${className}`}>{title && <div className="ad-panel-head"><div><h2>{title}</h2>{description && <p>{description}</p>}</div>{action}</div>}<div className="ad-panel-body">{children}</div></section>;
}
export function Field({ id, label, hint, error, children, wide }) {
  return <div className={`ad-field ${wide ? 'ad-wide' : ''}`}><label htmlFor={id}>{label}</label>{children}{hint && <small id={`${id}-hint`}>{hint}</small>}{error && <span className="ad-field-error" id={`${id}-error`}>{error}</span>}</div>;
}
export function InputField({ id, label, hint, error, value, onChange, multiline, ...props }) {
  const Tag = multiline ? 'textarea' : 'input';
  return <Field id={id} label={label} hint={hint} error={error} wide={props.wide}><Tag id={id} value={value ?? ''} onChange={e => onChange(e.target.value)} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined} {...Object.fromEntries(Object.entries(props).filter(([key]) => key !== 'wide'))} /></Field>;
}
export function SelectField({ id, label, value, onChange, options, hint }) {
  return <Field id={id} label={label} hint={hint}><select id={id} value={value} onChange={e => onChange(e.target.value)} aria-describedby={hint ? `${id}-hint` : undefined}>{options.map(o => <option key={typeof o === 'string' ? o : o.value} value={typeof o === 'string' ? o : o.value}>{typeof o === 'string' ? o : o.label}</option>)}</select></Field>;
}
export function ErrorSummary({ errors = [] }) {
  const ref = useRef(null);
  useEffect(() => { if (errors.length) ref.current?.focus(); }, [errors]);
  if (!errors.length) return null;
  return <div className="ad-error" role="alert" tabIndex={-1} ref={ref}><strong>There is a problem</strong><ul>{errors.map((e, i) => <li key={i}>{e.id ? <a href={`#${e.id}`} onClick={event => { event.preventDefault(); document.getElementById(e.id)?.focus(); }}>{e.message}</a> : e.message || e}</li>)}</ul></div>;
}
export function Empty({ title = 'No records found', children, action }) {
  return <div className="ad-empty"><span className="ad-empty-icon"><Icon name="inbox" size={26} /></span><h3>{title}</h3><p>{children || 'Try a different search or clear the filters.'}</p>{action}</div>;
}
export function DataTable({ columns, rows, rowKey = 'id', empty, sort, onSort, caption }) {
  return <div className="ad-table-wrap"><table className="ad-table"><caption className="sr-only">{caption || 'Records'}</caption><thead><tr>{columns.map(c => <th key={c.key} scope="col" aria-sort={sort?.key === c.key ? sort.direction === 'asc' ? 'ascending' : 'descending' : undefined}>{c.sortable && onSort ? <button type="button" onClick={() => onSort({ key: c.key, direction: sort?.key === c.key && sort.direction === 'asc' ? 'desc' : 'asc' })}>{c.label}<span aria-hidden="true">{sort?.key === c.key ? sort.direction === 'asc' ? ' ↑' : ' ↓' : ' ↕'}</span></button> : c.label}</th>)}</tr></thead><tbody>{rows.map(row => <tr key={row[rowKey]}>{columns.map(c => <td key={c.key}>{c.render ? c.render(row) : row[c.key]}</td>)}</tr>)}</tbody></table>{!rows.length && (empty || <Empty />)}</div>;
}
export function Modal({ title, children, onClose, wide = false }) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const element = ref.current, previous = document.activeElement;
    element.showModal();
    return () => { element.close(); if (previous?.isConnected) previous.focus(); };
  }, []);
  return <dialog className={`ad-dialog ${wide ? 'ad-dialog-wide' : ''}`} ref={ref} aria-labelledby="ad-dialog-title" onCancel={e => { e.preventDefault(); closeRef.current(); }} onClick={e => { if (e.target === ref.current) { const rect = ref.current.getBoundingClientRect(); if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) closeRef.current(); } }}><div className="ad-dialog-head"><h2 id="ad-dialog-title">{title}</h2><Button onClick={onClose} aria-label="Close dialog" icon="close" /></div><div className="ad-dialog-body">{children}</div></dialog>;
}

export function useUnsaved(dirty) {
  const state = useRef(dirty); state.current = dirty;
  useEffect(() => {
    let previous = location.hash, allowed = false, reverting = false;
    const unload = e => { if (state.current) { e.preventDefault(); e.returnValue = ''; } };
    const click = e => {
      const a = e.target.closest('a[href]');
      if (!state.current || !a || a.target === '_blank' || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (a.closest('.ad-error') || a.classList.contains('skip')) return;
      const target = new URL(a.href);
      if (target.href === location.href) return;
      if (!window.confirm('Leave this editor? Unsaved changes will be lost.')) { e.preventDefault(); e.stopPropagation(); }
      else allowed = true;
    };
    const hash = () => {
      if (reverting) { reverting = false; previous = location.hash; return; }
      if (state.current && !allowed && !window.confirm('Leave this editor? Unsaved changes will be lost.')) { reverting = true; location.replace(previous || '#admin'); }
      else previous = location.hash;
      allowed = false;
    };
    window.addEventListener('beforeunload', unload);
    document.addEventListener('click', click, true);
    window.addEventListener('hashchange', hash);
    return () => { window.removeEventListener('beforeunload', unload); document.removeEventListener('click', click, true); window.removeEventListener('hashchange', hash); };
  }, []);
}

export function useListView(key, defaults) {
  const { views, setViews } = useAdmin();
  const value = views[key] || defaults;
  const set = update => setViews(old => ({ ...old, [key]: { ...defaults, ...old[key], ...(typeof update === 'function' ? update(old[key] || defaults) : update) } }));
  useEffect(() => {
    const frame = requestAnimationFrame(() => window.scrollTo(0, value.scroll || 0));
    return () => { cancelAnimationFrame(frame); const scroll = window.scrollY; setViews(old => ({ ...old, [key]: { ...defaults, ...old[key], scroll } })); };
  }, []);
  return [value, set];
}

export function Search({ value, onChange, label = 'Search records', placeholder = 'Search…' }) {
  return <div className="ad-search"><Icon name="search" size={18} /><label className="sr-only" htmlFor="ad-search">{label}</label><input id="ad-search" type="search" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} /></div>;
}

export function RowEditor({ rows, columns, onChange, label = 'Items' }) {
  const labels = { applicationEmail: 'Application email', seoTitle: 'Search title', seoDescription: 'Search description' };
  const pretty = key => labels[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
  const move = (index, delta) => { const next = clone(rows); [next[index], next[index + delta]] = [next[index + delta], next[index]]; onChange(next); };
  return <div className="ad-row-editor"><div className="ad-section-line"><h3>{label} <span className="ad-muted">({rows.length})</span></h3><Button icon="plus" onClick={() => onChange([...rows, Object.fromEntries(columns.map(key => [key, '']))])}>Add item</Button></div>{!rows.length && <p className="ad-muted">No items yet. Add the first item above.</p>}{rows.map((row, index) => <fieldset className="ad-repeat" key={index}><legend>{label} {index + 1}</legend><div className="ad-form-grid">{columns.map(key => <InputField key={key} id={`row-${index}-${key}`} label={pretty(key)} multiline={['description', 'body', 'answer', 'summary', 'scope', 'address'].includes(key)} value={row[key]} onChange={value => onChange(rows.map((r, i) => i === index ? { ...r, [key]: value } : r))} />)}</div><div className="ad-actions"><Button disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Move item ${index + 1} up`}>↑ Move up</Button><Button disabled={index === rows.length - 1} onClick={() => move(index, 1)} aria-label={`Move item ${index + 1} down`}>↓ Move down</Button><Button variant="quiet" onClick={() => { if (window.confirm('Remove this item from the draft? Save or publish to apply the change.')) onChange(rows.filter((_, i) => i !== index)); }}>Remove</Button></div></fieldset>)}</div>;
}
