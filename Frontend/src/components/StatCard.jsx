export default function StatCard({ label, value, icon: Icon, color = 'text-indigo-600 bg-indigo-100 dark:bg-indigo-900/40' }) {
  return (
    <div className="card flex items-center gap-4 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className={`grid h-12 w-12 place-items-center rounded-xl ${color}`}>
        <Icon size={22} />
      </div>
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </div>
  );
}
