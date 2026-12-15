import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useApp, uid } from "../store";
import { useT } from "../i18n";
import { PLANS } from "../data";
import { Badge } from "./parent";

const MAX_FILE_BYTES = 1.5 * 1024 * 1024;
const currentMonth = () => new Date().toISOString().slice(0, 7);

function ProofModal({ payment, studentName, parentName, onClose }) {
  const { t, kz } = useT();
  if (!payment?.proof) return null;
  const isPdf = payment.proof.type === "application/pdf" || payment.proof.name?.toLowerCase().endsWith(".pdf");

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{t("pay.proof")} — {studentName}</h3>
          <button type="button" className="btn sm outline" onClick={onClose}>{t("cal.close")}</button>
        </div>
        <p className="muted">
          {parentName && <><b>{t("tbl.parent")}:</b> {parentName} · </>}
          <b>{t("tbl.month")}:</b> {payment.month || "—"} · <b>{t("pay.declared")}:</b> {kz(payment.paidAmount ?? payment.amount)}
          {payment.paidAmount != null && payment.paidAmount !== payment.amount && (
            <> ({t("pay.expected")}: {kz(payment.amount)})</>
          )}
        </p>
        <div className="proof-box">
          {isPdf ? (
            <iframe className="proof-frame" src={payment.proof.dataUrl} title={payment.proof.name || "PDF"} />
          ) : (
            <img className="proof-img" src={payment.proof.dataUrl} alt={payment.proof.name || "Comprovativo"} />
          )}
        </div>
        <div className="actions">
          <a className="btn navy sm" href={payment.proof.dataUrl} download={payment.proof.name || "comprovativo"}>
            {t("pay.downloadProof")} ({payment.proof.name})
          </a>
        </div>
      </div>
    </div>
  );
}

function Row({ p, onViewProof, onStartPay }) {
  const { user, setDb, find } = useApp();
  const { t, kz } = useT();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const req = find("requests", p.requestId);
  const childName = find("children", p.childId || req?.childId)?.name || "—";
  const parentName = find("users", p.parentId)?.name || "—";

  const setStatus = (status, extra = {}) =>
    setDb((d) => {
      const payments = d.payments.map((x) => (x.id === p.id ? { ...x, status, ...extra } : x));
      const requests = status === "paid" && p.type === "enrollment"
        ? d.requests.map((r) => (r.id === p.requestId ? { ...r, status: "active" } : r))
        : d.requests;
      return { ...d, payments, requests };
    });

  const confirmReject = (e) => {
    e.preventDefault();
    setStatus("rejected", { rejectionReason: reason.trim() || t("pay.rejectHint"), reviewedAt: new Date().toISOString() });
    setRejecting(false);
    setReason("");
  };

  return (
    <tr>
      <td>
        <b>{childName}</b>
        {req && <><br /><small className="muted">{t("plan." + req.planId)}</small></>}
      </td>
      {user.role === "admin" && <td>{parentName}</td>}
      <td>
        {t("pay.type." + p.type)}
        {p.month && <><br /><small className="muted">{p.month}</small></>}
      </td>
      <td>
        <b>{kz(p.paidAmount ?? p.amount)}</b>
        {p.paidAmount != null && p.paidAmount !== p.amount && (
          <><br /><small className="muted">{t("pay.expected")}: {kz(p.amount)}</small></>
        )}
      </td>
      <td>
        <Badge s={p.status} p="pay" />
        {p.ref && <><br /><small className="muted">#{p.ref}</small></>}
        {p.status === "rejected" && p.rejectionReason && (
          <><br /><small className="err">{p.rejectionReason}</small></>
        )}
      </td>
      <td>
        {p.proof ? (
          <button type="button" className="btn outline sm" onClick={() => onViewProof(p, childName, parentName)}>
            {t("pay.viewProof")}
          </button>
        ) : (
          <small className="muted">{t("pay.noProof")}</small>
        )}
      </td>
      <td>
        {user.role === "parent" && (p.status === "due" || p.status === "rejected") && (
          <button type="button" className="btn navy sm" onClick={() => onStartPay(p)}>
            {p.status === "rejected" ? t("pay.resend") : t("pay.send")}
          </button>
        )}
        {user.role === "admin" && p.status !== "paid" && (
          <div className="stack-xs">
            <div className="row-tight">
              <button
                type="button"
                className="btn green sm"
                onClick={() => setStatus("paid", { rejectionReason: "", reviewedAt: new Date().toISOString() })}
              >
                {t("pay.confirm")}
              </button>
              {p.status !== "rejected" && (
                <button type="button" className="btn red sm" onClick={() => setRejecting((v) => !v)}>
                  {t("pay.reject")}
                </button>
              )}
            </div>
            {rejecting && (
              <form className="reject-box" onSubmit={confirmReject}>
                <input
                  placeholder={t("pay.rejectReason")}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                />
                <button className="btn red sm">{t("pay.reject")}</button>
              </form>
            )}
          </div>
        )}
      </td>
    </tr>
  );
}

export default function Payments() {
  const { db, setDb, user, find } = useApp();
  const { t, kz, lang } = useT();
  const [searchParams] = useSearchParams();

  const myRequests = db.requests.filter((r) => r.parentId === user.id);
  const myChildren = db.children.filter((c) => c.parentId === user.id);
  const targetOptions = myRequests.length > 0
    ? myRequests.map((r) => ({
        value: `req:${r.id}`,
        requestId: r.id,
        childId: r.childId,
        planId: r.planId,
        label: `${find("children", r.childId)?.name || "—"} — ${t("plan." + r.planId)}`,
      }))
    : myChildren.map((c) => ({
        value: `child:${c.id}`,
        requestId: "",
        childId: c.id,
        planId: "primary",
        label: c.name,
      }));

  const firstTarget = targetOptions[0];
  const firstPlan = PLANS.find((pl) => pl.id === firstTarget?.planId);
  const payParam = searchParams.get("pay");
  const initialPay = payParam ? db.payments.find((x) => x.id === payParam && x.parentId === user.id) : null;

  const [editingId, setEditingId] = useState(() => initialPay?.id || null);
  const [form, setForm] = useState(() =>
    initialPay
      ? {
          target: initialPay.requestId ? `req:${initialPay.requestId}` : `child:${initialPay.childId || ""}`,
          requestId: initialPay.requestId || "",
          childId: initialPay.childId || find("requests", initialPay.requestId)?.childId || "",
          type: initialPay.type,
          paidAmount: initialPay.paidAmount ?? initialPay.amount,
          month: initialPay.month || currentMonth(),
          ref: initialPay.ref || "",
          proof: initialPay.proof || null,
        }
      : {
          target: firstTarget?.value || "",
          requestId: firstTarget?.requestId || "",
          childId: firstTarget?.childId || "",
          type: "monthly",
          paidAmount: firstPlan?.monthly || 40000,
          month: currentMonth(),
          ref: "",
          proof: null,
        }
  );
  const [formMsg, setFormMsg] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterMonth, setFilterMonth] = useState("");
  const [preview, setPreview] = useState(null);

  const allMine = db.payments.filter((p) => user.role === "admin" || p.parentId === user.id);
  const list = allMine.filter((p) => {
    if (filterStatus !== "all" && p.status !== filterStatus) return false;
    if (filterMonth && p.month !== filterMonth) return false;
    return true;
  });

  const sumBy = (statuses) =>
    list.filter((p) => statuses.includes(p.status)).reduce((s, p) => s + Number(p.paidAmount ?? p.amount ?? 0), 0);

  const expectedFor = (requestId, type) => {
    const req = find("requests", requestId);
    const plan = PLANS.find((pl) => pl.id === req?.planId);
    if (!plan) return 0;
    return type === "enrollment" ? plan.enrollment : plan.monthly;
  };

  const handleTargetChange = (value) => {
    const chosen = targetOptions.find((o) => o.value === value);
    const expected = chosen?.requestId ? expectedFor(chosen.requestId, form.type) : 0;
    setForm((f) => ({
      ...f,
      target: value,
      requestId: chosen?.requestId || "",
      childId: chosen?.childId || "",
      paidAmount: expected || f.paidAmount,
    }));
  };

  const handleTypeChange = (type) => {
    const expected = form.requestId ? expectedFor(form.requestId, type) : 0;
    setForm((f) => ({ ...f, type, paidAmount: expected || f.paidAmount }));
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isAllowed = file.type.startsWith("image/") || file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isAllowed || file.size > MAX_FILE_BYTES) {
      setFormMsg({ type: "err", key: "pay.errFile" });
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFormMsg(null);
      setForm((f) => ({
        ...f,
        proof: { name: file.name, type: file.type || "application/pdf", size: file.size, dataUrl: reader.result },
      }));
    };
    reader.readAsDataURL(file);
  };

  const startPay = (p) => {
    setEditingId(p.id);
    setFormMsg(null);
    setForm({
      target: p.requestId ? `req:${p.requestId}` : `child:${p.childId || ""}`,
      requestId: p.requestId || "",
      childId: p.childId || find("requests", p.requestId)?.childId || "",
      type: p.type,
      paidAmount: p.paidAmount ?? p.amount,
      month: p.month || currentMonth(),
      ref: p.ref || "",
      proof: p.proof || null,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormMsg(null);
    const expected = firstTarget?.requestId ? expectedFor(firstTarget.requestId, "monthly") : 40000;
    setForm({
      target: firstTarget?.value || "",
      requestId: firstTarget?.requestId || "",
      childId: firstTarget?.childId || "",
      type: "monthly",
      paidAmount: expected || 40000,
      month: currentMonth(),
      ref: "",
      proof: null,
    });
  };

  const submitPayment = (e) => {
    e.preventDefault();
    const paidAmount = Number(form.paidAmount);
    if (!paidAmount || paidAmount <= 0) return setFormMsg({ type: "err", key: "pay.errAmount" });
    if (!form.proof) return setFormMsg({ type: "err", key: "pay.errProof" });

    const expected = form.requestId ? expectedFor(form.requestId, form.type) : paidAmount;
    const now = new Date().toISOString();

    setDb((d) => {
      if (editingId) {
        return {
          ...d,
          payments: d.payments.map((x) =>
            x.id === editingId
              ? {
                  ...x,
                  paidAmount,
                  month: form.month,
                  ref: form.ref.trim(),
                  proof: form.proof,
                  status: "submitted",
                  rejectionReason: "",
                  submittedAt: now,
                }
              : x
          ),
        };
      }
      const newPayment = {
        id: uid(),
        requestId: form.requestId || null,
        childId: form.childId || find("requests", form.requestId)?.childId || null,
        parentId: user.id,
        type: form.type,
        amount: expected || paidAmount,
        paidAmount,
        month: form.month,
        status: "submitted",
        ref: form.ref.trim(),
        proof: form.proof,
        submittedAt: now,
      };
      return { ...d, payments: [newPayment, ...d.payments] };
    });

    setEditingId(null);
    setForm((f) => ({ ...f, ref: "", proof: null }));
    setFormMsg({ type: "ok", key: "pay.submittedOk" });
  };

  const buildReportRows = () =>
    list.map((p) => {
      const req = find("requests", p.requestId);
      const child = find("children", p.childId || req?.childId)?.name || "—";
      const parent = find("users", p.parentId)?.name || "—";
      const plan = req ? t("plan." + req.planId) : "—";
      return {
        child,
        parent,
        plan,
        type: t("pay.type." + p.type),
        month: p.month || "—",
        expected: p.amount,
        declared: p.paidAmount ?? p.amount,
        ref: p.ref || "—",
        status: t("pay." + p.status),
        proof: p.proof ? p.proof.name : t("pay.noProof"),
      };
    });

  const exportExcel = () => {
    const rows = buildReportRows().map((r) => ({
      [t("tbl.child")]: r.child,
      [t("tbl.parent")]: r.parent,
      [t("tbl.plan")]: r.plan,
      [t("tbl.type")]: r.type,
      [t("tbl.month")]: r.month,
      [`${t("pay.expected")} (Kz)`]: r.expected,
      [`${t("pay.declared")} (Kz)`]: r.declared,
      [t("pay.ref")]: r.ref,
      [t("tbl.status")]: r.status,
      [t("tbl.proof")]: r.proof,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Pagamentos");
    XLSX.writeFile(wb, `academia-luminar-pagamentos-${filterMonth || "todos"}.xlsx`);
  };

  const exportPdf = () => {
    const doc = new jsPDF({ orientation: "landscape" });
    doc.setFillColor(11, 31, 75);
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), 24, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.text("Academia Luminar", 14, 11);
    doc.setFontSize(10);
    doc.text(`${t("m.payments")} — ${new Date().toLocaleDateString(lang === "pt" ? "pt-PT" : "en-US")}`, 14, 18);

    doc.setTextColor(28, 37, 64);
    doc.setFontSize(10);
    doc.text(
      `${t("pay.summaryPaid")}: ${kz(sumBy(["paid"]))}   |   ${t("pay.summaryReview")}: ${kz(sumBy(["submitted"]))}   |   ${t("pay.summaryDue")}: ${kz(sumBy(["due", "rejected"]))}`,
      14,
      32
    );

    const rows = buildReportRows();
    autoTable(doc, {
      startY: 38,
      head: [[
        t("tbl.child"),
        t("tbl.parent"),
        t("tbl.plan"),
        t("tbl.type"),
        t("tbl.month"),
        t("pay.expected"),
        t("pay.declared"),
        t("tbl.status"),
      ]],
      body: rows.map((r) => [r.child, r.parent, r.plan, r.type, r.month, kz(r.expected), kz(r.declared), r.status]),
      headStyles: { fillColor: [11, 31, 75] },
      styles: { fontSize: 9 },
    });

    doc.save(`academia-luminar-pagamentos-${filterMonth || "todos"}.pdf`);
  };

  return (
    <>
      <h1>{t("m.payments")}</h1>

      {user.role === "parent" && (
        targetOptions.length === 0 ? (
          <section className="card stack">
            <p className="err">{t("pay.noChildYet")}</p>
            <Link className="btn navy sm" to="/app/children">{t("m.children")}</Link>
          </section>
        ) : (
          <section className="card stack">
            <div className="modal-head">
              <h3>{editingId ? t("pay.payingFor") : t("pay.newTitle")}</h3>
              {editingId && (
                <button type="button" className="btn outline sm" onClick={cancelEdit}>{t("pay.cancelEdit")}</button>
              )}
            </div>
            {formMsg && <p className={formMsg.type}>{t(formMsg.key)}</p>}
            <form onSubmit={submitPayment}>
              <label>
                {t("pay.enrollment")}
                <select
                  value={form.target}
                  disabled={Boolean(editingId)}
                  onChange={(e) => handleTargetChange(e.target.value)}
                  required
                >
                  {targetOptions.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </label>
            <div className="row">
              <label style={{ flex: 1 }}>
                {t("tbl.type")}
                <select value={form.type} disabled={Boolean(editingId)} onChange={(e) => handleTypeChange(e.target.value)}>
                  <option value="monthly">{t("pay.type.monthly")}</option>
                  <option value="enrollment">{t("pay.type.enrollment")}</option>
                </select>
              </label>
              <label style={{ flex: 1 }}>
                {t("pay.month")}
                <input type="month" value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })} required />
              </label>
            </div>
            <div className="row">
              <label style={{ flex: 1 }}>
                {t("pay.amountPaid")}
                <input
                  type="number"
                  min="1"
                  step="100"
                  value={form.paidAmount}
                  onChange={(e) => setForm({ ...form, paidAmount: e.target.value })}
                  required
                />
              </label>
              <label style={{ flex: 1 }}>
                {t("pay.ref")}
                <input value={form.ref} onChange={(e) => setForm({ ...form, ref: e.target.value })} placeholder="TRF-..." />
              </label>
            </div>
            <label>
              {t("pay.proof")}
              <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf,.pdf" onChange={handleFile} />
              <small className="hint">{t("pay.proofHint")}</small>
              {form.proof && (
                <div className="file-chip">
                  <span>{form.proof.name} ({Math.round(form.proof.size / 1024)} KB)</span>
                </div>
              )}
            </label>
            <button className="btn navy">{t("pay.send")}</button>
          </form>
        </section>
        )
      )}

      {user.role === "admin" && (
        <>
          <div className="stats mb-md">
            <div className="stat"><strong>{kz(sumBy(["paid"]))}</strong><span>{t("pay.summaryPaid")}</span></div>
            <div className="stat"><strong>{kz(sumBy(["submitted"]))}</strong><span>{t("pay.summaryReview")}</span></div>
            <div className="stat"><strong>{kz(sumBy(["due", "rejected"]))}</strong><span>{t("pay.summaryDue")}</span></div>
          </div>

          <div className="row card filter-bar">
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} aria-label={t("pay.filterStatus")}>
              <option value="all">{t("pay.filterStatus")}: {t("pay.all")}</option>
              <option value="submitted">{t("pay.submitted")}</option>
              <option value="paid">{t("pay.paid")}</option>
              <option value="due">{t("pay.due")}</option>
              <option value="rejected">{t("pay.rejected")}</option>
            </select>
            <input type="month" value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)} aria-label={t("pay.filterMonth")} />
            {filterMonth && (
              <button type="button" className="btn outline sm" onClick={() => setFilterMonth("")}>{t("pay.all")}</button>
            )}
            <button type="button" className="btn green sm" disabled={list.length === 0} onClick={exportExcel}>
              {t("pay.exportExcel")}
            </button>
            <button type="button" className="btn navy sm" disabled={list.length === 0} onClick={exportPdf}>
              {t("pay.exportPdf")}
            </button>
          </div>
        </>
      )}

      {list.length === 0 ? <p className="muted">{t("empty")}</p> : (
        <table>
          <thead>
            <tr>
              <th>{t("tbl.child")}</th>
              {user.role === "admin" && <th>{t("tbl.parent")}</th>}
              <th>{t("tbl.type")}</th>
              <th>{t("tbl.amount")}</th>
              <th>{t("tbl.status")}</th>
              <th>{t("tbl.proof")}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {[...list].reverse().map((p) => (
              <Row
                key={p.id}
                p={p}
                onStartPay={startPay}
                onViewProof={(payment, studentName, parentName) => setPreview({ payment, studentName, parentName })}
              />
            ))}
          </tbody>
        </table>
      )}

      {preview && (
        <ProofModal
          payment={preview.payment}
          studentName={preview.studentName}
          parentName={preview.parentName}
          onClose={() => setPreview(null)}
        />
      )}
    </>
  );
}
