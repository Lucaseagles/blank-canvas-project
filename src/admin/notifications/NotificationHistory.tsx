import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  listNotificationHistoryAdmin,
  type AdminNotificationLog,
} from "@/lib/notification-intelligence.functions";

export function NotificationHistory() {
  const listHistory = useServerFn(listNotificationHistoryAdmin);
  const [logs, setLogs] = useState<AdminNotificationLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setLogs(await listHistory());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível carregar o histórico.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  if (loading) return <div className="p-5 text-sm text-muted-foreground">Carregando histórico…</div>;
  if (error) return (
    <div className="p-5 space-y-3">
      <p role="alert" className="text-sm text-destructive">{error}</p>
      <button className="rounded-xl border px-4 py-2" onClick={() => void load()}>Tentar novamente</button>
    </div>
  );
  if (!logs.length) return <div className="p-5 text-sm text-muted-foreground">Nenhuma notificação registrada no histórico disponível.</div>;

  return (
    <div className="overflow-x-auto rounded-2xl border border-glass-border">
      <table className="w-full min-w-[520px] text-sm">
        <thead>
          <tr>
            <th scope="col" className="p-4 text-left">Data</th>
            <th scope="col" className="p-4 text-left">Tipo</th>
            <th scope="col" className="p-4 text-left">Status registrado</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((item) => (
            <tr key={item.id} className="border-t border-glass-border">
              <td className="p-4 whitespace-nowrap">{item.sent_at ? new Date(item.sent_at).toLocaleString() : "—"}</td>
              <td className="p-4">{item.type ?? "—"}</td>
              <td className="p-4">{item.status ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="px-4 pb-3 text-xs text-muted-foreground">O status exibido é o registro interno disponível; não comprova entrega pelo provedor.</p>
    </div>
  );
}
