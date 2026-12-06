import React, { useEffect, useRef } from 'react';
import { X, CheckCircle2, Clock3, CircleSlash, LoaderCircle, Workflow } from 'lucide-react';
export function Badge({ value }) {
  const icon =
    value === 'Completed' || value === 'Verified'
      ? CheckCircle2
      : /Denied|Failed|Rejected/.test(value)
        ? CircleSlash
        : Clock3;
  const Icon = icon;
  return (
    <span
      className={
        'badge ' +
        (/Completed|Verified|Delivered|Captured|Refunded/.test(value)
          ? 'good'
          : /Failed|Denied|Rejected|Cancelled/.test(value)
            ? 'bad'
            : 'hold')
      }
    >
      <Icon size={13} />
      {value}
    </span>
  );
}
export function Modal({ title, children, onClose, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={wide ? 'wide' : ''}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="modalhead">
        <h2>{title}</h2>
        <button className="iconbtn" onClick={onClose} aria-label="Close dialog">
          <X size={19} />
        </button>
      </div>
      <div className="modalbody">{children}</div>
    </dialog>
  );
}
export function Empty({ children }) {
  return (
    <div className="empty">
      <Workflow size={24} />
      <p>{children}</p>
    </div>
  );
}
export function Busy() {
  return (
    <div className="empty">
      <LoaderCircle className="spin" /> Loading workspace…
    </div>
  );
}
export function Table({ heads, rows }) {
  return (
    <div className="tablewrap">
      <table>
        <thead>
          <tr>
            {heads.map((h, i) => (
              <th key={i}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((v, k) => (
                <td key={k}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <Empty>No records match this view.</Empty>}
    </div>
  );
}
export function Title({ name, desc, children }) {
  return (
    <div className="pagetitle">
      <div>
        <h1>{name}</h1>
        {desc && <p>{desc}</p>}
      </div>
      {children}
    </div>
  );
}
