import { Link } from "react-router-dom";
import { useApp } from "../store";
import { useT } from "../i18n";
import { Badge } from "./parent";

export default function Overview() {
  const { db, user, find } = useApp();
  const { t, kz } = useT();
  const sameId = (a, b) => String(a) === String(b);
  const mine = db.requests.filter((r) => (user.role === "tutor" ? sameId(r.tutorId, user.id) : user.role === "parent" ? sameId(r.parentId, user.id) : true));
  const myPayments = user.role === "parent" ? db.payments.filter((p) => sameId(p.parentId, user.id)) : [];
  const due = myPayments.filter((p) => p.status === "due" || p.status === "rejected").reduce((s, p) => s + Number(p.amount || 0), 0);
  const toReview = db.payments.filter((p) => p.status === "submitted").length;
  const stats = {
    parent: [["stat.children", db.children.filter((c) => sameId(c.parentId, user.id)).length], ["stat.requests", mine.length], ["stat.due", kz(due)]],
    tutor: [["stat.tutors", mine.filter((r) => r.status === "active").length], ["stat.sessions", db.sessions.filter((s) => sameId(s.tutorId, user.id)).length]],
    admin: [["stat.pending", mine.filter((r) => r.status === "pending").length], ["stat.payReview", toReview], ["stat.active", mine.filter((r) => r.status === "active").length], ["stat.requests", mine.length]],
  }[user.role];

  const cancelledMine = user.role === "parent"
    ? (db.cancellations || []).filter((c) => sameId(c.parentId, user.id)).slice(0, 5)
    : [];

  return (
    <>
      <h1>{t("hello")}, {user.name}</h1>
      <div className="stats">
        {stats.map(([k, v]) => <div key={k} className="stat"><strong>{v}</strong><span>{t(k)}</span></div>)}
      </div>

      {user.role === "parent" && (
        <section className="card mt-lg">
          <div className="modal-head">
            <h3>{t("dash.paymentsTitle")}</h3>
            <Link className="btn navy sm" to="/app/payments">{t("dash.goPayments")}</Link>
          </div>
          {myPayments.length === 0 ? (
            <p className="muted">{t("empty")}</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>{t("tbl.child")}</th>
                  <th>{t("tbl.type")}</th>
                  <th>{t("tbl.amount")}</th>
                  <th>{t("tbl.status")}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {[...myPayments].reverse().slice(0, 5).map((p) => {
                  const req = find("requests", p.requestId);
                  const childName = find("children", p.childId || req?.childId)?.name || "—";
                  return (
                    <tr key={p.id}>
                      <td><b>{childName}</b></td>
                      <td>{t("pay.type." + p.type)}{p.month ? ` (${p.month})` : ""}</td>
                      <td>{kz(p.paidAmount ?? p.amount)}</td>
                      <td><Badge s={p.status} p="pay" /></td>
                      <td>
                        {(p.status === "due" || p.status === "rejected") && (
                          <Link className="btn gold sm" to={`/app/payments?pay=${p.id}`}>
                            {t("dash.payNow")}
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>
      )}

      {cancelledMine.length > 0 && (
        <section className="card mt-lg">
          <h3>{t("cal.parentAlert")}</h3>
          <ul className="notice-list">
            {cancelledMine.map((c) => (
              <li key={c.id}>
                <b>{find("children", c.childId)?.name}</b> · {c.date} ({c.time}) — <span className="err">{t("cal.cancelled")}</span>
                {c.reason && <span className="muted"> · {c.reason}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
