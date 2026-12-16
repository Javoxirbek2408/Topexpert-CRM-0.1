import { useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  Trophy,
  Users,
  GraduationCap,
  Wallet,
  ChartNoAxesColumn,
  Zap,
  UserPlus,
  CreditCard,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useTheme } from "../context/useTheme";

const revenueData = [
  { day: "1 Dek", income: 80, expense: 50 },
  { day: "7 Dek", income: 115, expense: 83 },
  { day: "14 Dek", income: 145, expense: 112 },
  { day: "18 Dek", income: 140, expense: 105 },
  { day: "21 Dek", income: 155, expense: 122 },
  { day: "25 Dek", income: 165, expense: 125 },
  { day: "31 Dek", income: 185, expense: 130 },
];

const monthlyData = [
  { month: "Yan", amount: 120 },
  { month: "Fev", amount: 150 },
  { month: "Mar", amount: 175 },
  { month: "Apr", amount: 150 },
  { month: "May", amount: 175 },
  { month: "Iyun", amount: 200 },
  { month: "Iyul", amount: 225 },
];

const groupData = [
  { name: "1–3 guruh", value: 28, color: "#3B82F6" },
  { name: "4–6 guruh", value: 34, color: "#A855F7" },
  { name: "7–9 guruh", value: 24, color: "#10B981" },
  { name: "10+ guruh", value: 14, color: "#F59E0B" },
];

const rankings = {
  teachers: [
    { name: "Dostonbek Ergashev", detail: "Aniq fanlar · 8 guruh", score: 98, avatar: "DE" },
    { name: "Kamola Xasanova", detail: "Filologiya · 7 guruh", score: 95, avatar: "KX" },
    { name: "Shoxrux Olimov", detail: "IT va dasturlash · 6 guruh", score: 92, avatar: "SO" },
    { name: "Dilshod Rahimov", detail: "Tabiiy fanlar · 5 guruh", score: 89, avatar: "DR" },
  ],
  students: [
    { name: "Sardorbek Alimov", detail: "101-guruh", score: 99, avatar: "SA" },
    { name: "Zarina Umarova", detail: "102-guruh", score: 96, avatar: "ZU" },
    { name: "Malika Qodirova", detail: "103-guruh", score: 94, avatar: "MQ" },
    { name: "Bekzod Tursunov", detail: "104-guruh", score: 91, avatar: "BT" },
  ],
  lessons: [
    { name: "Frontend React", detail: "24 o‘quvchi · 6 guruh", score: 97, avatar: "FR" },
    { name: "UI/UX Dizayn", detail: "18 o‘quvchi · 5 guruh", score: 95, avatar: "UX" },
    { name: "Ingliz tili (IELTS)", detail: "22 o‘quvchi · 4 guruh", score: 93, avatar: "EN" },
    { name: "Backend Node.js", detail: "16 o‘quvchi · 3 guruh", score: 90, avatar: "BE" },
  ],
};

const activities = [
  { title: "Yangi talaba qo‘shildi", description: "Sardorbek Alimov · 2 daqiqa oldin", icon: UserPlus, color: "blue" },
  { title: "To‘lov amalga oshirildi", description: "248.5M so‘m · 5 daqiqa oldin", icon: CreditCard, color: "green" },
  { title: "Yangi guruh yaratildi", description: "Frontend React · 10 daqiqa oldin", icon: Users, color: "purple" },
];

function panel(dark) {
  return dark
    ? "border-slate-800 bg-[#111C2E] text-white"
    : "border-slate-200 bg-white text-slate-900";
}

function muted(dark) {
  return dark ? "text-slate-400" : "text-slate-500";
}

const chartText = (dark) => (dark ? "#94A3B8" : "#64748B");
const gridColor = (dark) => (dark ? "#263449" : "#E8EDF4");

function StatCard({ title, value, change, icon: Icon, color, bg, data, dark }) {
  const lineColor = {
    blue: "#3B82F6",
    purple: "#A855F7",
    green: "#10B981",
    amber: "#F59E0B",
  }[color];

  return (
    <div className={`flex min-w-0 items-center gap-3 rounded-2xl border p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${panel(dark)}`}>
      <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${bg}`}>
        <Icon size={28} className={`text-${color}-600`} style={{ color: lineColor }} />
      </div>

      <div className="min-w-0 flex-1">
        <p className={`truncate text-sm ${muted(dark)}`}>{title}</p>
        <p className={`mt-1 text-2xl font-extrabold ${dark ? "text-white" : "text-slate-900"}`}>
          {value}
        </p>
        <p className="mt-1 text-xs font-bold text-emerald-500">↑ {change}</p>
      </div>

      <div className="hidden h-16 w-20 shrink-0 sm:block">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <Area
              type="monotone"
              dataKey="value"
              stroke={lineColor}
              strokeWidth={2}
              fill={lineColor}
              fillOpacity={0.1}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function RevenueChart({ dark }) {
  const [range, setRange] = useState("30 kun");

  return (
    <section className={`rounded-2xl border p-4 md:p-5 ${panel(dark)}`}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-500/10 p-2 text-blue-500">
            <ChartNoAxesColumn size={21} />
          </div>
          <div>
            <h2 className="font-bold">Daromad va xarajatlar dinamikasi</h2>
            <p className={`mt-1 text-xs ${muted(dark)}`}>Moliyaviy ko‘rsatkichlar</p>
          </div>
        </div>

        <div className={`flex rounded-xl p-1 ${dark ? "bg-slate-800" : "bg-slate-100"}`}>
          {["7 kun", "30 kun", "90 kun"].map((item) => (
            <button
                          key={item}
                          type="button"
                          onClick={() => setRange(item)}
                          className={`rounded-lg px-3 py-2 text-xs font-semibold ${range === item ? "bg-blue-600 text-white shadow" : muted(dark)}`}
                        >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-3 flex justify-end gap-4 text-xs">
        <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-blue-500" /> Daromad</span>
        <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-purple-500" /> Xarajat</span>
      </div>

      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={revenueData} margin={{ top: 10, right: 5, left: -15, bottom: 0 }}>
            <defs>
              <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#A855F7" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#A855F7" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor(dark)} />
                        <XAxis dataKey="day" tick={{ fill: chartText(dark), fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: chartText(dark), fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}M`} />
            <Tooltip
              contentStyle={{
                background: dark ? "#17243A" : "#fff",
                border: `1px solid ${dark ? "#334155" : "#E2E8F0"}`,
                borderRadius: 12,
                color: dark ? "#fff" : "#0F172A",
              }}
              formatter={(value) => [`${value}M so‘m`]}
            />
            <Area type="monotone" dataKey="income" stroke="#3B82F6" strokeWidth={3} fill="url(#incomeFill)" />
            <Area type="monotone" dataKey="expense" stroke="#A855F7" strokeWidth={3} fill="url(#expenseFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function RankingPanel({ dark }) {
  const [tab, setTab] = useState("teachers");

  const tabs = [
    { id: "teachers", label: "O‘qituvchilar" },
    { id: "students", label: "O‘quvchilar" },
    { id: "lessons", label: "Darslar" },
  ];

  const data = rankings[tab];

  return (
    <section className={`rounded-2xl border p-4 md:p-5 ${panel(dark)}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Trophy size={22} className="text-amber-500" />
          <h2 className="font-bold">Reytinglar</h2>
        </div>
        <span className={`rounded-full px-2 py-1 text-[10px] ${dark ? "bg-slate-800" : "bg-slate-100"}`}>
          Top 4
        </span>
      </div>

      <div className={`mb-3 flex rounded-xl p-1 ${dark ? "bg-slate-800" : "bg-slate-100"}`}>
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`flex-1 rounded-lg px-2 py-2 text-[11px] font-semibold transition ${
              tab === item.id ? "bg-blue-600 text-white shadow" : muted(dark)
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div>
        {data.map((person, index) => (
          <div key={person.name} className={`flex items-center gap-2 border-b py-3 last:border-0 ${dark ? "border-slate-800" : "border-slate-100"}`}>
            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
              index === 0 ? "bg-amber-100 text-amber-700" :
              index === 1 ? "bg-slate-200 text-slate-600" :
              index === 2 ? "bg-orange-100 text-orange-700" :
              "bg-blue-100 text-blue-700"
            }`}>
              {index + 1}
            </div>

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-xs font-bold text-white">
              {person.avatar}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold">{person.name}</p>
              <p className={`mt-1 truncate text-[10px] ${muted(dark)}`}>{person.detail}</p>
            </div>

            <div className="hidden w-16 shrink-0 sm:block">
              <div className={`h-1.5 overflow-hidden rounded-full ${dark ? "bg-slate-700" : "bg-slate-100"}`}>
                <div
                  className={`h-full rounded-full ${
                    index === 0 ? "bg-blue-500" :
                    index === 1 ? "bg-purple-500" :
                    index === 2 ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                  style={{ width: `${person.score}%` }}
                />
              </div>
            </div>

            <span className="w-10 shrink-0 text-right text-sm font-extrabold">{person.score}%</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function GroupStatistics({ dark }) {
  return (
    <section className={`rounded-2xl border p-4 md:p-5 ${panel(dark)}`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Users size={20} className="text-blue-500" />
          <h2 className="text-sm font-bold">Guruhlar bo‘yicha statistika</h2>
        </div>
        <button className={`rounded-lg px-2 py-1.5 text-[10px] ${dark ? "bg-slate-800" : "bg-slate-100"}`}>
          Barcha guruhlar <ChevronDown size={12} className="ml-1 inline" />
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="relative h-[175px] w-[175px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={groupData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={82}
                paddingAngle={3}
                stroke="none"
              >
                {groupData.map((item) => (
                  <Cell key={item.name} fill={item.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-extrabold">46</span>
            <span className={`text-[10px] ${muted(dark)}`}>Jami guruh</span>
          </div>
        </div>

        <div className="min-w-[115px] flex-1 space-y-3">
          {groupData.map((item) => (
            <div key={item.name} className="flex items-center justify-between gap-2 text-xs">
              <span className={`flex items-center gap-2 ${muted(dark)}`}>
                <i className="h-2.5 w-2.5 rounded-full" style={{ background: item.color }} />
                {item.name}
              </span>
              <b>{item.value}%</b>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function MonthlyRevenue({ dark }) {
  const [year, setYear] = useState("2026");

  return (
    <section className={`rounded-2xl border p-4 md:p-5 ${panel(dark)}`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ChartNoAxesColumn size={21} className="text-blue-500" />
          <h2 className="text-sm font-bold">Oylar kesimida tushum</h2>
        </div>
        <select
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className={`rounded-lg border px-2 py-1.5 text-xs outline-none ${
            dark ? "border-slate-700 bg-slate-800 text-white" : "border-slate-200 bg-white"
          }`}
        >
          <option>2026</option>
          <option>2025</option>
        </select>
      </div>

      <div className="h-[190px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={monthlyData} margin={{ top: 8, right: 5, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor(dark)} />
                        <XAxis dataKey="month" tick={{ fill: chartText(dark), fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: chartText(dark), fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}M`} />
            <Tooltip
              formatter={(value) => [`${value}M so‘m`, "Tushum"]}
              contentStyle={{
                background: dark ? "#17243A" : "#fff",
                border: `1px solid ${dark ? "#334155" : "#E2E8F0"}`,
                borderRadius: 12,
              }}
            />
            <Bar dataKey="amount" fill="#4F8FF7" radius={[7, 7, 0, 0]} maxBarSize={34} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function RecentActivities({ dark }) {
  const colorClasses = {
    blue: "bg-blue-500/10 text-blue-500",
    green: "bg-emerald-500/10 text-emerald-500",
    purple: "bg-purple-500/10 text-purple-500",
  };

  return (
    <section className={`rounded-2xl border p-4 md:p-5 ${panel(dark)}`}>
      <div className="mb-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Zap size={21} className="text-blue-500" />
          <h2 className="text-sm font-bold">So‘nggi faolliklar</h2>
        </div>
        <button className="text-xs font-semibold text-blue-500">Barchasi →</button>
      </div>

      <div className="relative space-y-4">
        <div className="absolute bottom-5 left-[7px] top-5 w-px bg-blue-500/30" />

        {activities.map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.title} className="relative flex gap-3">
              <div className="z-10 mt-3 h-3.5 w-3.5 shrink-0 rounded-full border-[3px] border-blue-500 bg-white" />

              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${colorClasses[item.color]}`}>
                <Icon size={20} />
              </div>

              <div className="min-w-0 pt-1">
                <p className="text-xs font-bold">{item.title}</p>
                <p className={`mt-1 text-[10px] ${muted(dark)}`}>{item.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function Dashboard() {
  const { dark } = useTheme();

  const mini = (values) => values.map((value) => ({ value }));

  return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold md:text-2xl">
              Dashboard
            </h1>
            <p className={`mt-1 text-sm ${muted(dark)}`}>
              Topex School CRM boshqaruv paneli
            </p>
          </div>

          <button className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${panel(dark)}`}>
            <CalendarDays size={17} className="text-blue-500" />
            01.12.2026 – 31.12.2026
            <ChevronDown size={15} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
          <StatCard
            title="Faol o‘quvchilar"
            value="1,248"
            change="+12.5%"
            icon={Users}
                        color="blue"
                        bg="bg-blue-500/10"
                        data={mini([3, 4, 4, 6, 5, 8, 10])}
            dark={dark}
          />
          <StatCard
            title="O‘qituvchilar soni"
            value="32"
            change="+4.2%"
            icon={GraduationCap}
                        color="purple"
                        bg="bg-purple-500/10"
                        data={mini([2, 3, 3, 5, 4, 6, 8])}
            dark={dark}
          />
          <StatCard
            title="Faol guruhlar"
            value="46"
            change="+8.8%"
            icon={Users}
                        color="green"
                        bg="bg-emerald-500/10"
                        data={mini([2, 4, 3, 5, 6, 5, 8])}
            dark={dark}
          />
          <StatCard
            title="Oylik tushum rejasi"
            value="92%"
            change="+6.1%"
            icon={Wallet}
                        color="amber"
                        bg="bg-amber-500/10"
                        data={mini([2, 3, 3, 5, 4, 7, 9])}
            dark={dark}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 2xl:grid-cols-[1.5fr_1fr]">
          <RevenueChart dark={dark} />
          <RankingPanel dark={dark} />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <GroupStatistics dark={dark} />
          <MonthlyRevenue dark={dark} />
          <RecentActivities dark={dark} />
        </div>

        <footer className={`border-t pt-4 text-center text-xs ${
          dark ? "border-slate-800 text-slate-500" : "border-slate-200 text-slate-400"
        }`}>
          © 2026 Tashkent Topexpert Technikum. Barcha huquqlar himoyalangan.
        </footer>
            </div>
          );
        }