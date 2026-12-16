export const WHATSAPP = "244926396818";
export const WHATSAPP_LABEL = "926 39 68 18";
export const TIKTOK = "https://www.tiktok.com/@academia.luminar?_r=1&_t=ZS-9CGimbGUXLg";
export const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat"];
export const WEEK_DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
export const TIMES = ["14:00", "15:30", "17:00"];

// Plans come from the flyers. minSubjects: 0 = all subjects included.
export const PLANS = [
  { id: "primary", monthly: 40000, enrollment: 5000, subjects: [], minSubjects: 0, color: "green" },
  { id: "secondary", monthly: 50000, enrollment: 5000, subjects: ["math", "physics", "chemistry", "portuguese", "english"], minSubjects: 3, color: "navy" },
  { id: "english", monthly: 45000, enrollment: 5000, subjects: [], minSubjects: 0, color: "gold" },
];

const currentMonth = new Date().toISOString().slice(0, 7);

export const seed = {
  users: [
    { id: "u1", role: "admin", name: "Luminar Admin", email: "admin@luminar.ao", password: "admin123", phone: "" },
    { id: "u2", role: "tutor", name: "Ana Costa", email: "tutor@luminar.ao", password: "tutor123", phone: "924111222", plans: ["primary", "secondary", "english"], active: true },
    { id: "u3", role: "parent", name: "Maria Silva", email: "parent@luminar.ao", password: "parent123", phone: "923000000" },
  ],
  children: [{ id: "c1", parentId: "u3", name: "Pedro Silva", age: 9, year: "4" }],
  requests: [
    {
      id: "r1",
      childId: "c1",
      parentId: "u3",
      planId: "primary",
      subjects: [],
      days: ["mon", "wed", "fri"],
      time: "14:00",
      address: "Talatona, Rua 4, Casa 12",
      status: "active",
      tutorId: "u2",
      createdAt: "2026-12-01T09:00:00.000Z",
    },
  ],
  payments: [
    {
      id: "p1",
      requestId: "r1",
      parentId: "u3",
      type: "enrollment",
      amount: 5000,
      paidAmount: 5000,
      month: currentMonth,
      status: "paid",
      ref: "TRF-2026-001",
      submittedAt: "2026-12-01T10:00:00.000Z",
    },
    {
      id: "p2",
      requestId: "r1",
      parentId: "u3",
      type: "monthly",
      amount: 40000,
      month: currentMonth,
      status: "due",
      ref: "",
    },
  ],
  sessions: [],
  cancellations: [],
};
