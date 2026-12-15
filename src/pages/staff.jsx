import { useState } from "react";
import { useApp, uid } from "../store";
import { useT } from "../i18n";
import { PLANS, WEEK_DAYS } from "../data";
import { Badge } from "./parent";

const slot = (r, t) => r.days.map((d) => t("day." + d).slice(0, 3)).join(", ") + " · " + r.time;

function RequestRow({ r }) {
  const { db, setDb, find } = useApp();
  const { t } = useT();
  const [tutor, setTutor] = useState("");
  const tutors = db.users.filter((u) => u.role === "tutor" && u.active !== false && u.plans?.includes(r.planId));

  const approve = () => {
    const plan = PLANS.find((p) => p.id === r.planId);
    const base = { requestId: r.id, parentId: r.parentId, status: "due", ref: "" };
    setDb((d) => ({
      ...d,
      requests: d.requests.map((x) => (x.id === r.id ? { ...x, status: "approved", tutorId: tutor } : x)),
      payments: [...d.payments,
        { ...base, id: uid(), type: "enrollment", amount: plan.enrollment },
        { ...base, id: uid(), type: "monthly", amount: plan.monthly, month: new Date().toISOString().slice(0, 7) }],
    }));
  };

  return (
    <tr>
      <td><b>{find("children", r.childId)?.name}</b><br /><small className="muted">{find("users", r.parentId)?.name}</small></td>
      <td>{t("plan." + r.planId)}<br /><small className="muted">{r.subjects.map((s) => t("subj." + s)).join(", ")}</small></td>
      <td>{slot(r, t)}<br /><small className="muted">{r.address}</small></td>
      <td>
        {r.status === "pending" ? (
          <span className="row">
            <select value={tutor} onChange={(e) => setTutor(e.target.value)}>
              <option value="">{t("pickTutor")}</option>{tutors.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
            <button className="btn green sm" disabled={!tutor} onClick={approve}>{t("approve")}</button>
          </span>
        ) : <><Badge s={r.status} /> <small>{find("users", r.tutorId)?.name}</small></>}
      </td>
    </tr>
  );
}

export function Requests() {
  const { db } = useApp();
  const { t } = useT();
  return (
    <>
      <h1>{t("m.requests")}</h1>
      {db.requests.length === 0 ? <p className="muted">{t("empty")}</p> : (
        <table>
          <thead><tr><th>{t("tbl.child")}</th><th>{t("tbl.plan")}</th><th>{t("tbl.schedule")}</th><th>{t("tbl.status")}</th></tr></thead>
          <tbody>{[...db.requests].reverse().map((r) => <RequestRow key={r.id} r={r} />)}</tbody>
        </table>
      )}
    </>
  );
}

export function Tutors() {
  const { db, setDb, register } = useApp();
  const { t } = useT();
  const empty = { name: "", email: "", phone: "", password: "", plans: [] };
  const [f, setF] = useState(empty);
  const [msg, setMsg] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const togglePlan = (id) => setF({ ...f, plans: f.plans.includes(id) ? f.plans.filter((x) => x !== id) : [...f.plans, id] });
  const tutors = db.users.filter((u) => u.role === "tutor");

  const submit = (e) => {
    e.preventDefault();
    const name = f.name.trim();
    if (!name) return setMsg("err.blank");
    if (f.plans.length === 0) return setMsg("err.plans");
    const ok = register({ ...f, name, email: f.email.trim(), active: true }, "tutor");
    setMsg(ok ? "tutor.created" : "reg.exists");
    if (ok) setF(empty);
  };
  const toggle = (id) => setDb((d) => ({ ...d, users: d.users.map((u) => (u.id === id ? { ...u, active: u.active === false } : u)) }));

  return (
    <>
      <h1>{t("m.tutors")}</h1>
      <form className="stack" onSubmit={submit}>
        {msg && <p className={msg === "tutor.created" ? "ok" : "err"}>{t(msg)}</p>}
        <label>{t("name")}<input value={f.name} onChange={set("name")} required /></label>
        <label>{t("email")}<input type="email" value={f.email} onChange={set("email")} required /></label>
        <label>{t("phone")}<input type="tel" value={f.phone} onChange={set("phone")} required /></label>
        <label>{t("tutor.temp")}<input value={f.password} onChange={set("password")} required minLength={6} /></label>
        <fieldset><legend>{t("tutor.plans")}</legend>
          {PLANS.map((p) => <label key={p.id} className="chk"><input type="checkbox" checked={f.plans.includes(p.id)} onChange={() => togglePlan(p.id)} />{t("plan." + p.id)}</label>)}
        </fieldset>
        <button className="btn navy">{t("tutor.add")}</button>
      </form>
      <table>
        <thead><tr><th>{t("name")}</th><th>{t("tbl.contact")}</th><th>{t("tbl.plans")}</th><th>{t("tbl.status")}</th><th /></tr></thead>
        <tbody>{tutors.map((u) => (
          <tr key={u.id}>
            <td><b>{u.name}</b></td><td>{u.email}<br /><small className="muted">{u.phone}</small></td>
            <td>{(u.plans || []).map((p) => t("plan." + p)).join(", ")}</td>
            <td><Badge s={u.active === false ? "inactive" : "active"} /></td>
            <td><button className="btn navy sm" onClick={() => toggle(u.id)}>{u.active === false ? t("tutor.activate") : t("tutor.deactivate")}</button></td>
          </tr>
        ))}</tbody>
      </table>
    </>
  );
}

const useMyStudents = () => {
  const { db, user } = useApp();
  return db.requests.filter((r) => r.tutorId === user.id && r.status === "active");
};

export function Students() {
  const { find } = useApp();
  const { t } = useT();
  const list = useMyStudents();
  return (
    <>
      <h1>{t("m.students")}</h1>
      {list.length === 0 ? <p className="muted">{t("empty")}</p> : (
        <table>
          <thead><tr><th>{t("tbl.child")}</th><th>{t("tbl.plan")}</th><th>{t("tbl.schedule")}</th><th>{t("tbl.address")}</th></tr></thead>
          <tbody>{list.map((r) => <tr key={r.id}><td>{find("children", r.childId)?.name}</td><td>{t("plan." + r.planId)}</td><td>{slot(r, t)}</td><td>{r.address}</td></tr>)}</tbody>
        </table>
      )}
    </>
  );
}

export function Sessions() {
  const { db, setDb, user, find } = useApp();
  const { t } = useT();
  const students = useMyStudents();
  const [f, setF] = useState({ requestId: "", date: new Date().toISOString().slice(0, 10), note: "" });
  const mine = db.sessions.filter((s) => s.tutorId === user.id);
  const add = (e) => {
    e.preventDefault();
    setDb((d) => ({ ...d, sessions: [{ ...f, id: uid(), tutorId: user.id }, ...d.sessions] }));
    setF({ ...f, note: "" });
  };
  const name = (reqId) => find("children", find("requests", reqId)?.childId)?.name;
  return (
    <>
      <h1>{t("m.sessions")}</h1>
      <form className="stack" onSubmit={add}>
        <label>{t("ses.student")}<select value={f.requestId} onChange={(e) => setF({ ...f, requestId: e.target.value })} required>
          <option value="" />{students.map((r) => <option key={r.id} value={r.id}>{name(r.id)}</option>)}</select></label>
        <label>{t("tbl.date")}<input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} required /></label>
        <label>{t("ses.note")}<textarea value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} required /></label>
        <button className="btn navy">{t("ses.add")}</button>
      </form>
      {mine.length > 0 && (
        <table>
          <thead><tr><th>{t("tbl.date")}</th><th>{t("ses.student")}</th><th>{t("tbl.note")}</th></tr></thead>
          <tbody>{mine.map((s) => <tr key={s.id}><td>{s.date}</td><td>{name(s.requestId)}</td><td>{s.note}</td></tr>)}</tbody>
        </table>
      )}
    </>
  );
}

const getMonday = (base) => {
  const d = new Date(base);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  d.setDate(d.getDate() + (day === 0 ? -6 : 1 - day));
  return d;
};

const addDays = (base, n) => {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
};

const isoDate = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const endTime = (timeStr) => {
  const [hh, mm] = (timeStr || "14:00").split(":").map(Number);
  const total = hh * 60 + mm + 90;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
};

const waHref = (phone, msg) => {
  const digits = (phone || "").replace(/\D/g, "");
  const normalized = digits.length === 9 && digits.startsWith("9") ? `244${digits}` : digits;
  const base = normalized ? `https://wa.me/${normalized}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(msg)}`;
};

export function Calendar() {
  const { db, setDb, user, find } = useApp();
  const { t, lang } = useT();
  const students = useMyStudents();
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()));
  const [modal, setModal] = useState(null);
  const [copied, setCopied] = useState(false);

  const cancellations = db.cancellations || [];
  const todayStr = isoDate(new Date());
  const locale = lang === "pt" ? "pt-PT" : "en-US";
  const fmtShort = (d) => d.toLocaleDateString(locale, { day: "2-digit", month: "short" });
  const weekEnd = addDays(weekStart, 6);

  const buildWaMessage = ({ childName, parent, dateStr, req, reason }) => {
    const [y, m, d] = dateStr.split("-");
    const niceDate = `${d}/${m}/${y}`;
    const range = `${req.time} – ${endTime(req.time)}`;
    if (lang === "pt") {
      return `Olá ${parent?.name || ""}, informamos pela Academia Luminar que a aula de ${childName} marcada para ${niceDate} às ${range} (${req.address}) foi cancelada pelo professor ${user.name}. Motivo: ${reason}. Entraremos em contacto para reagendar.`;
    }
    return `Hello ${parent?.name || ""}, Academia Luminar informs you that ${childName}'s lesson scheduled for ${niceDate} at ${range} (${req.address}) has been cancelled by tutor ${user.name}. Reason: ${reason}. We will reach out to reschedule.`;
  };

  const openCancel = (req, dateStr, childName, parent) => {
    setCopied(false);
    setModal({ req, dateStr, childName, parent, reason: t("cal.preset1"), done: false });
  };

  const openNotifyExisting = (req, dateStr, childName, parent, cancellation) => {
    setCopied(false);
    setModal({ req, dateStr, childName, parent, reason: cancellation.reason, done: true });
  };

  const confirmCancel = (e) => {
    e.preventDefault();
    if (!modal) return;
    const reason = modal.reason.trim() || t("cal.preset1");
    setDb((d) => ({
      ...d,
      cancellations: [
        {
          id: uid(),
          requestId: modal.req.id,
          tutorId: user.id,
          parentId: modal.req.parentId,
          childId: modal.req.childId,
          date: modal.dateStr,
          time: modal.req.time,
          address: modal.req.address,
          reason,
          createdAt: new Date().toISOString(),
        },
        ...(d.cancellations || []).filter((c) => !(c.requestId === modal.req.id && c.date === modal.dateStr)),
      ],
    }));
    setModal((m) => ({ ...m, reason, done: true }));
  };

  const restoreLesson = (requestId, dateStr) => {
    setDb((d) => ({
      ...d,
      cancellations: (d.cancellations || []).filter((c) => !(c.requestId === requestId && c.date === dateStr)),
    }));
  };

  const copyMessage = async (msg) => {
    try {
      await navigator.clipboard.writeText(msg);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <h1>{t("m.calendar")}</h1>

      <div className="cal-bar card">
        <div className="row-tight">
          <button type="button" className="btn outline sm" onClick={() => setWeekStart((w) => addDays(w, -7))}>
            ← {t("cal.prev")}
          </button>
          <button type="button" className="btn navy sm" onClick={() => setWeekStart(getMonday(new Date()))}>
            {t("cal.today")}
          </button>
          <button type="button" className="btn outline sm" onClick={() => setWeekStart((w) => addDays(w, 7))}>
            {t("cal.next")} →
          </button>
        </div>
        <strong className="cal-range">
          {fmtShort(weekStart)} – {fmtShort(weekEnd)} {weekEnd.getFullYear()}
        </strong>
      </div>

      <div className="cal-grid">
        {WEEK_DAYS.map((dayKey, idx) => {
          const dayDate = addDays(weekStart, idx);
          const dateStr = isoDate(dayDate);
          const lessons = students
            .filter((r) => r.days.includes(dayKey))
            .sort((a, b) => a.time.localeCompare(b.time));

          return (
            <div key={dayKey} className={"cal-day" + (dateStr === todayStr ? " today" : "")}>
              <div className="cal-day-head">
                <b>{t("day." + dayKey)}</b>
                <span>{fmtShort(dayDate)}</span>
              </div>
              <div className="cal-day-body">
                {lessons.length === 0 ? (
                  <p className="muted cal-empty">{t("cal.noLessons")}</p>
                ) : (
                  lessons.map((r) => {
                    const child = find("children", r.childId);
                    const parent = find("users", r.parentId);
                    const cancelled = cancellations.find((c) => c.requestId === r.id && c.date === dateStr);
                    return (
                      <article key={r.id} className={"cal-card" + (cancelled ? " cancelled" : "")}>
                        <div className="cal-time">
                          <strong>{r.time} – {endTime(r.time)}</strong>
                          {cancelled && <span className="badge rejected">{t("cal.cancelled")}</span>}
                        </div>
                        <div className="cal-student">{child?.name || "—"}</div>
                        <small className="muted">
                          {t("plan." + r.planId)}
                          {r.subjects?.length > 0 && ` (${r.subjects.map((s) => t("subj." + s)).join(", ")})`}
                        </small>
                        <div className="cal-loc">
                          <small><b>{t("cal.location")}:</b> {r.address}</small>
                        </div>
                        <div className="cal-parent">
                          <small className="muted">{parent?.name}{parent?.phone ? ` · ${parent.phone}` : ""}</small>
                        </div>
                        {cancelled ? (
                          <div className="stack-xs mt-sm">
                            <small className="err">{cancelled.reason}</small>
                            <div className="row-tight">
                              <button
                                type="button"
                                className="btn green sm"
                                onClick={() => openNotifyExisting(r, dateStr, child?.name || "—", parent, cancelled)}
                              >
                                {t("cal.notifyWa")}
                              </button>
                              <button
                                type="button"
                                className="btn outline sm"
                                onClick={() => restoreLesson(r.id, dateStr)}
                              >
                                {t("cal.restore")}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-sm">
                            <button
                              type="button"
                              className="btn red sm"
                              onClick={() => openCancel(r, dateStr, child?.name || "—", parent)}
                            >
                              {t("cal.cancel")}
                            </button>
                          </div>
                        )}
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {modal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>{t("cal.cancelTitle")}</h3>
              <button type="button" className="btn sm outline" onClick={() => setModal(null)}>{t("cal.close")}</button>
            </div>
            <p className="muted">
              <b>{modal.childName}</b> · {modal.dateStr} ({modal.req.time} – {endTime(modal.req.time)})<br />
              <b>{t("cal.location")}:</b> {modal.req.address}<br />
              <b>{t("tbl.parent")}:</b> {modal.parent?.name} ({modal.parent?.phone || "—"})
            </p>

            {!modal.done ? (
              <form onSubmit={confirmCancel}>
                <div className="chips mb-sm">
                  {["cal.preset1", "cal.preset2", "cal.preset3", "cal.preset4"].map((k) => (
                    <button
                      key={k}
                      type="button"
                      className="chip-btn"
                      onClick={() => setModal((m) => ({ ...m, reason: t(k) }))}
                    >
                      {t(k)}
                    </button>
                  ))}
                </div>
                <label>
                  {t("cal.reason")}
                  <textarea
                    value={modal.reason}
                    onChange={(e) => setModal((m) => ({ ...m, reason: e.target.value }))}
                    required
                  />
                </label>
                <div className="row-tight">
                  <button className="btn red">{t("cal.confirmCancel")}</button>
                  <button type="button" className="btn outline" onClick={() => setModal(null)}>{t("pay.cancelEdit")}</button>
                </div>
              </form>
            ) : (
              <div>
                <p className="ok">{t("cal.cancelled")}: {modal.reason}</p>
                <textarea readOnly value={buildWaMessage(modal)} />
                <div className="actions">
                  <a
                    className="btn green"
                    href={waHref(modal.parent?.phone, buildWaMessage(modal))}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t("cal.notifyWa")}
                  </a>
                  <button type="button" className="btn navy" onClick={() => copyMessage(buildWaMessage(modal))}>
                    {copied ? t("cal.copied") : t("cal.copyMsg")}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
