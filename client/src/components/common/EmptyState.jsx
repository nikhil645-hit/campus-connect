export const EmptyState = ({ icon = '📭', title, message }) => (
  <div className="flex flex-col items-center justify-center text-center py-16 px-4 text-slate-500">
    <div className="text-4xl mb-3">{icon}</div>
    <h3 className="text-lg font-semibold text-slate-700 mb-1">{title}</h3>
    <p className="text-sm max-w-md">{message}</p>
  </div>
);
