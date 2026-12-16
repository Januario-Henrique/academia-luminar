import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { PLANS, seed } from "./data";
import { api, isApiEnabled } from "./services/api";

const DB_KEY = "luminar_db_v2";
const SESSION_KEY = "luminar_session_v2";
const EMPTY_DB = { users: [], children: [], requests: [], payments: [], sessions: [], cancellations: [] };

const Ctx = createContext(null);
// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => useContext(Ctx);
// eslint-disable-next-line react-refresh/only-export-components
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export function AppProvider({ children }) {
  const apiMode = isApiEnabled();

  const [db, setDb] = useState(() => {
    if (apiMode) return EMPTY_DB;
    try {
      const raw = localStorage.getItem(DB_KEY);
      return raw ? JSON.parse(raw) : seed;
    } catch {
      return seed;
    }
  });

  const [sessionId, setSessionId] = useState(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(apiMode);
  const [apiError, setApiError] = useState("");
  const [resetCodes, setResetCodes] = useState({});

  useEffect(() => {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(sessionId));
    } catch {
      // Ignore storage quota errors
    }
  }, [sessionId]);

  useEffect(() => {
    if (apiMode) return;
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch {
      // Ignore storage quota errors
    }
  }, [apiMode, db]);

  const refreshAll = useCallback(async () => {
    if (!apiMode) return;
    setLoading(true);
    setApiError("");
    try {
      const [users, kids, requests, payments, sessions, cancellations] = await Promise.all([
        api.listUsers(),
        api.listChildren(),
        api.listRequests(),
        api.listPayments(),
        api.listSessions(),
        api.listCancellations(),
      ]);
      setDb({ users, children: kids, requests, payments, sessions, cancellations });
    } catch (err) {
      setApiError(err.message || "Network error");
    } finally {
      setLoading(false);
    }
  }, [apiMode]);

  useEffect(() => {
    if (!apiMode) return;
    let active = true;
    (async () => {
      setLoading(true);
      setApiError("");
      try {
        const [users, kids, requests, payments, sessions, cancellations] = await Promise.all([
          api.listUsers(),
          api.listChildren(),
          api.listRequests(),
          api.listPayments(),
          api.listSessions(),
          api.listCancellations(),
        ]);
        if (active) {
          setDb({ users, children: kids, requests, payments, sessions, cancellations });
        }
      } catch (err) {
        if (active) setApiError(err.message || "Network error");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [apiMode]);

  const user = db.users.find((u) => String(u.id) === String(sessionId)) || null;
  const find = (list, id) => (db[list] || []).find((x) => String(x.id) === String(id));

  const login = async (email, password) => {
    if (apiMode) {
      try {
        const logged = await api.login(email, password);
        setSessionId(logged.id);
        await refreshAll();
        return "ok";
      } catch (err) {
        return err.message === "inactive" ? "inactive" : "invalid";
      }
    }
    const u = db.users.find((x) => x.email.toLowerCase() === email.toLowerCase() && x.password === password);
    if (!u) return "invalid";
    if (u.active === false) return "inactive";
    setSessionId(u.id);
    return "ok";
  };

  const logout = () => setSessionId(null);

  const register = async (form, role = "parent") => {
    if (apiMode) {
      try {
        if (role === "tutor") await api.createTutor(form);
        else await api.register(form);
        await refreshAll();
        return true;
      } catch {
        return false;
      }
    }
    if (db.users.some((u) => u.email.toLowerCase() === form.email.toLowerCase())) return false;
    setDb((d) => ({ ...d, users: [...d.users, { ...form, id: uid(), role }] }));
    return true;
  };

  const requestPasswordReset = async (email) => {
    const normalized = email.trim().toLowerCase();
    if (apiMode) {
      return api.forgotPassword(normalized);
    }
    const found = db.users.find((u) => u.email.toLowerCase() === normalized);
    if (!found) {
      throw new Error("forgot.notFound");
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setResetCodes((prev) => ({
      ...prev,
      [normalized]: { code, expiresAt: Date.now() + 15 * 60 * 1000 },
    }));
    return { message: "forgot.codeSent", resetCode: code };
  };

  const confirmPasswordReset = async ({ email, code, newPassword }) => {
    const normalized = email.trim().toLowerCase();
    if (apiMode) {
      await api.resetPassword({ email: normalized, code: code.trim(), newPassword });
      await refreshAll();
      return;
    }
    const entry = resetCodes[normalized];
    if (!entry || Date.now() > entry.expiresAt || entry.code !== code.trim()) {
      throw new Error("forgot.invalidCode");
    }
    setDb((d) => ({
      ...d,
      users: d.users.map((u) => (u.email.toLowerCase() === normalized ? { ...u, password: newPassword } : u)),
    }));
    setResetCodes((prev) => {
      const next = { ...prev };
      delete next[normalized];
      return next;
    });
  };

  const addChild = async (form) => {
    if (apiMode) {
      const created = await api.createChild({ ...form, age: Number(form.age), parentId: user.id });
      setDb((d) => ({ ...d, children: [...d.children, created] }));
      return;
    }
    setDb((d) => ({ ...d, children: [...d.children, { ...form, id: uid(), parentId: user.id }] }));
  };

  const updateChild = async (id, form) => {
    if (apiMode) {
      const updated = await api.updateChild(id, { ...form, age: Number(form.age) });
      setDb((d) => ({ ...d, children: d.children.map((c) => (String(c.id) === String(id) ? updated : c)) }));
      return;
    }
    setDb((d) => ({ ...d, children: d.children.map((c) => (c.id === id ? { ...c, ...form } : c)) }));
  };

  const deleteChild = async (id) => {
    if (apiMode) {
      await api.deleteChild(id);
    }
    setDb((d) => ({
      ...d,
      children: d.children.filter((c) => String(c.id) !== String(id)),
      requests: d.requests.filter((r) => String(r.childId) !== String(id)),
    }));
  };

  const createRequest = async (form) => {
    if (apiMode) {
      const created = await api.createRequest({ ...form, parentId: user.id });
      setDb((d) => ({ ...d, requests: [...d.requests, created] }));
      return;
    }
    setDb((d) => ({
      ...d,
      requests: [...d.requests, { ...form, id: uid(), parentId: user.id, status: "pending", tutorId: null, createdAt: new Date().toISOString() }],
    }));
  };

  const updateRequest = async (id, form) => {
    if (apiMode) {
      const updated = await api.updateRequest(id, form);
      setDb((d) => ({ ...d, requests: d.requests.map((r) => (String(r.id) === String(id) ? updated : r)) }));
      return;
    }
    setDb((d) => ({ ...d, requests: d.requests.map((r) => (r.id === id ? { ...r, ...form } : r)) }));
  };

  const deleteRequest = async (id) => {
    if (apiMode) {
      await api.deleteRequest(id);
    }
    setDb((d) => ({ ...d, requests: d.requests.filter((r) => String(r.id) !== String(id)) }));
  };

  const approveRequest = async (req, tutorId) => {
    if (apiMode) {
      await api.approveRequest(req.id, tutorId);
      await refreshAll();
      return;
    }
    const plan = PLANS.find((p) => p.id === req.planId);
    const base = { requestId: req.id, parentId: req.parentId, status: "due", ref: "" };
    setDb((d) => ({
      ...d,
      requests: d.requests.map((x) => (x.id === req.id ? { ...x, status: "approved", tutorId } : x)),
      payments: [
        ...d.payments,
        { ...base, id: uid(), type: "enrollment", amount: plan.enrollment },
        { ...base, id: uid(), type: "monthly", amount: plan.monthly, month: new Date().toISOString().slice(0, 7) },
      ],
    }));
  };

  const toggleTutor = async (id) => {
    if (apiMode) {
      const updated = await api.toggleTutor(id);
      setDb((d) => ({ ...d, users: d.users.map((u) => (String(u.id) === String(id) ? updated : u)) }));
      return;
    }
    setDb((d) => ({ ...d, users: d.users.map((u) => (u.id === id ? { ...u, active: u.active === false } : u)) }));
  };

  const submitPayment = async (payload, editingId) => {
    if (apiMode) {
      const saved = editingId
        ? await api.updatePayment(editingId, { ...payload, parentId: user.id })
        : await api.createPayment({ ...payload, parentId: user.id });
      setDb((d) => ({
        ...d,
        payments: editingId
          ? d.payments.map((x) => (String(x.id) === String(editingId) ? saved : x))
          : [saved, ...d.payments],
      }));
      return;
    }
    const now = new Date().toISOString();
    setDb((d) => {
      if (editingId) {
        return {
          ...d,
          payments: d.payments.map((x) =>
            x.id === editingId
              ? { ...x, ...payload, status: "submitted", rejectionReason: "", submittedAt: now }
              : x
          ),
        };
      }
      const newPayment = {
        id: uid(),
        ...payload,
        parentId: user.id,
        status: "submitted",
        submittedAt: now,
      };
      return { ...d, payments: [newPayment, ...d.payments] };
    });
  };

  const approvePayment = async (p) => {
    if (apiMode) {
      await api.approvePayment(p.id);
      await refreshAll();
      return;
    }
    setDb((d) => ({
      ...d,
      payments: d.payments.map((x) => (x.id === p.id ? { ...x, status: "paid", rejectionReason: "", reviewedAt: new Date().toISOString() } : x)),
      requests: p.type === "enrollment" && p.requestId
        ? d.requests.map((r) => (r.id === p.requestId ? { ...r, status: "active" } : r))
        : d.requests,
    }));
  };

  const rejectPayment = async (p, reason) => {
    if (apiMode) {
      const updated = await api.rejectPayment(p.id, reason);
      setDb((d) => ({ ...d, payments: d.payments.map((x) => (String(x.id) === String(p.id) ? updated : x)) }));
      return;
    }
    setDb((d) => ({
      ...d,
      payments: d.payments.map((x) => (x.id === p.id ? { ...x, status: "rejected", rejectionReason: reason, reviewedAt: new Date().toISOString() } : x)),
    }));
  };

  const deletePayment = async (id) => {
    if (apiMode) {
      await api.deletePayment(id);
    }
    setDb((d) => ({ ...d, payments: d.payments.filter((x) => String(x.id) !== String(id)) }));
  };

  const addSession = async (form) => {
    if (apiMode) {
      const created = await api.createSession({ ...form, tutorId: user.id });
      setDb((d) => ({ ...d, sessions: [created, ...d.sessions] }));
      return;
    }
    setDb((d) => ({ ...d, sessions: [{ ...form, id: uid(), tutorId: user.id }, ...d.sessions] }));
  };

  const deleteSession = async (id) => {
    if (apiMode) {
      await api.deleteSession(id);
    }
    setDb((d) => ({ ...d, sessions: d.sessions.filter((s) => String(s.id) !== String(id)) }));
  };

  const cancelLesson = async (payload) => {
    if (apiMode) {
      const created = await api.createCancellation({ requestId: payload.requestId, tutorId: user.id, date: payload.date, reason: payload.reason });
      setDb((d) => ({
        ...d,
        cancellations: [created, ...(d.cancellations || []).filter((c) => !(String(c.requestId) === String(payload.requestId) && c.date === payload.date))],
      }));
      return;
    }
    setDb((d) => ({
      ...d,
      cancellations: [
        { ...payload, id: uid(), tutorId: user.id, createdAt: new Date().toISOString() },
        ...(d.cancellations || []).filter((c) => !(c.requestId === payload.requestId && c.date === payload.date)),
      ],
    }));
  };

  const restoreLesson = async (requestId, dateStr) => {
    if (apiMode) {
      await api.restoreCancellation(requestId, dateStr);
    }
    setDb((d) => ({
      ...d,
      cancellations: (d.cancellations || []).filter((c) => !(String(c.requestId) === String(requestId) && c.date === dateStr)),
    }));
  };

  return (
    <Ctx.Provider
      value={{
        db,
        setDb,
        user,
        loading,
        apiError,
        refreshAll,
        find,
        login,
        logout,
        register,
        requestPasswordReset,
        confirmPasswordReset,
        addChild,
        updateChild,
        deleteChild,
        createRequest,
        updateRequest,
        deleteRequest,
        approveRequest,
        toggleTutor,
        submitPayment,
        approvePayment,
        rejectPayment,
        deletePayment,
        addSession,
        deleteSession,
        cancelLesson,
        restoreLesson,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
