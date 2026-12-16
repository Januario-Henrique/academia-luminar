import { useState } from "react";
import { useApp } from "../store";
import { useT } from "../i18n";
import { PLANS, DAYS, TIMES } from "../data";

const Empty = () => { const { t } = useT(); return <p className="muted">{t("empty")}</p>; };
export const Badge = ({ s, p = "st" }) => { const { t } = useT(); return <span className={"badge " + s}>{t(`${p}.${s}`)}</span>; };

export function Children() {
  const { db, user, addChild, updateChild, deleteChild } = useApp();
  const { t } = useT();
  const [f, setF] = useState({ name: "", age: "", year: "" });
  const [editingId, setEditingId] = useState(null);
  const [err, setErr] = useState("");
  const mine = db.children.filter((c) => String(c.parentId) === String(user.id));

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      if (editingId) {
        await updateChild(editingId, { name: f.name.trim(), age: Number(f.age), year: f.year.trim() });
        setEditingId(null);
      } else {
        await addChild({ name: f.name.trim(), age: Number(f.age), year: f.year.trim() });
      }
      setF({ name: "", age: "", year: "" });
    } catch {
      setErr("err.api");
    }
  };

  const startEdit = (c) => {
    setEditingId(c.id);
    setF({ name: c.name, age: c.age, year: c.year });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setF({ name: "", age: "", year: "" });
  };

  return (
    <>
      <h1>{t("m.children")}</h1>
      {err && <p className="err">{t(err)}</p>}
      <form className="row" onSubmit={submit}>
        <input placeholder={t("name")} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
        <input type="number" min="3" max="19" placeholder={t("child.age")} value={f.age} onChange={(e) => setF({ ...f, age: e.target.value })} required />
        <input placeholder={t("child.year")} value={f.year} onChange={(e) => setF({ ...f, year: e.target.value })} required />
        <button className="btn navy">{editingId ? t("act.save") : t("child.add")}</button>
        {editingId && <button type="button" className="btn outline sm" onClick={cancelEdit}>{t("act.cancel")}</button>}
      </form>
      {mine.length === 0 ? <Empty /> : (
        <table>
          <tbody>
            {mine.map((c) => (
              <tr key={c.id}>
                <td><b>{c.name}</b></td>
                <td>{c.age}</td>
                <td>{t("child.year")}: {c.year}</td>
                <td>
                  <div className="row-tight">
                    <button type="button" className="btn outline sm" onClick={() => startEdit(c)}>{t("act.edit")}</button>
                    <button type="button" className="btn red sm" onClick={() => deleteChild(c.id)}>{t("act.delete")}</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

export function Enroll() {
  const { db, user, find, createRequest, updateRequest, deleteRequest } = useApp();
  const { t, kz } = useT();
  const kids = db.children.filter((c) => String(c.parentId) === String(user.id));
  const [editingId, setEditingId] = useState(null);
  const [f, setF] = useState({ childId: kids[0]?.id || "", planId: "primary", subjects: [], days: [], time: TIMES[0], address: "" });
  const [err, setErr] = useState("");
  const activeChildId = f.childId || kids[0]?.id || "";
  const plan = PLANS.find((p) => p.id === f.planId);
  const toggle = (k, v) => setF({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] });
  const mine = db.requests.filter((r) => String(r.parentId) === String(user.id));

  const submit = async (e) => {
    e.preventDefault();
    if (plan.minSubjects && f.subjects.length < plan.minSubjects) return setErr("err.subjects");
    if (f.days.length !== 3) return setErr("err.days");
    if (!editingId && mine.some((r) => String(r.childId) === String(activeChildId) && r.planId === f.planId)) return setErr("err.dup");
    setErr("");
    const subjects = plan.minSubjects ? f.subjects : [];
    try {
      if (editingId) {
        await updateRequest(editingId, { subjects, days: f.days, time: f.time, address: f.address.trim() });
        setEditingId(null);
      } else {
        await createRequest({ ...f, childId: activeChildId, subjects, address: f.address.trim() });
      }
      setF({ childId: kids[0]?.id || "", planId: "primary", subjects: [], days: [], time: TIMES[0], address: "" });
    } catch {
      setErr("err.api");
    }
  };

  const startEdit = (r) => {
    setEditingId(r.id);
    setErr("");
    setF({ childId: r.childId, planId: r.planId, subjects: r.subjects || [], days: r.days || [], time: r.time, address: r.address });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setErr("");
    setF({ childId: kids[0]?.id || "", planId: "primary", subjects: [], days: [], time: TIMES[0], address: "" });
  };

  return (
    <>
      <h1>{t("enroll.title")}</h1>
      {kids.length === 0 ? <p className="err">{t("enroll.noChild")}</p> : (
        <form className="stack" onSubmit={submit}>
          {err && <p className="err">{t(err)}</p>}
          <label>{t("enroll.child")}
            <select value={activeChildId} disabled={Boolean(editingId)} onChange={(e) => setF({ ...f, childId: e.target.value })}>
              {kids.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label>{t("enroll.plan")}
            <select value={f.planId} disabled={Boolean(editingId)} onChange={(e) => setF({ ...f, planId: e.target.value, subjects: [] })}>
              {PLANS.map((p) => <option key={p.id} value={p.id}>{t("plan." + p.id)} — {kz(p.monthly)}</option>)}
            </select>
          </label>
          {plan.minSubjects > 0 && (
            <fieldset><legend>{t("enroll.subjects")}</legend>
              {plan.subjects.map((s) => <label key={s} className="chk"><input type="checkbox" checked={f.subjects.includes(s)} onChange={() => toggle("subjects", s)} />{t("subj." + s)}</label>)}
            </fieldset>
          )}
          <fieldset><legend>{t("enroll.days")}</legend>
            {DAYS.map((d) => <label key={d} className="chk"><input type="checkbox" checked={f.days.includes(d)} onChange={() => toggle("days", d)} />{t("day." + d)}</label>)}
          </fieldset>
          <label>{t("enroll.time")}<select value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })}>{TIMES.map((x) => <option key={x}>{x}</option>)}</select></label>
          <label>{t("enroll.address")}<input value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} required /></label>
          <div className="row-tight">
            <button className="btn navy">{editingId ? t("act.save") : t("enroll.send")}</button>
            {editingId && <button type="button" className="btn outline" onClick={cancelEdit}>{t("act.cancel")}</button>}
          </div>
        </form>
      )}
      {mine.length > 0 && (
        <table>
          <thead><tr><th>{t("tbl.child")}</th><th>{t("tbl.plan")}</th><th>{t("tbl.schedule")}</th><th>{t("tbl.tutor")}</th><th>{t("tbl.status")}</th><th /></tr></thead>
          <tbody>{mine.map((r) => (
            <tr key={r.id}>
              <td>{find("children", r.childId)?.name}</td>
              <td>{t("plan." + r.planId)}</td>
              <td>{r.days.map((d) => t("day." + d).slice(0, 3)).join(", ")} · {r.time}</td>
              <td>{find("users", r.tutorId)?.name || "—"}</td>
              <td><Badge s={r.status} /></td>
              <td>
                {r.status === "pending" && (
                  <div className="row-tight">
                    <button type="button" className="btn outline sm" onClick={() => startEdit(r)}>{t("act.edit")}</button>
                    <button type="button" className="btn red sm" onClick={() => deleteRequest(r.id)}>{t("act.delete")}</button>
                  </div>
                )}
              </td>
            </tr>
          ))}</tbody>
        </table>
      )}
    </>
  );
}
