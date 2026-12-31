import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  listNotificationTemplatesAdmin,
  updateNotificationTemplateAdmin,
  type AdminNotificationTemplate,
} from "@/lib/notification-intelligence.functions";

export function NotificationTemplates() {
  const listTemplates = useServerFn(listNotificationTemplatesAdmin);
  const updateTemplate = useServerFn(updateNotificationTemplateAdmin);
  const [items, setItems] = useState<AdminNotificationTemplate[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listTemplates());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível carregar os modelos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  if (loading) return <div className="p-5 text-sm text-muted-foreground">Carregando modelos de notificação…</div>;
  if (error) return (
    <div className="p-5 space-y-3">
      <p role="alert" className="text-sm text-destructive">{error}</p>
      <button className="rounded-xl border px-4 py-2" onClick={() => void load()}>Tentar novamente</button>
    </div>
  );
  if (!items.length) return <div className="p-5 text-sm text-muted-foreground">Nenhum modelo de notificação cadastrado.</div>;

  return (
    <div className="space-y-4">\n      <p className="text-xs text-muted-foreground">Ativar ou desativar um modelo não dispara mensagens; apenas controla sua disponibilidade para os fluxos que o utilizam.</p>
      {items.map((item) => (
        <div key={item.id} className="p-5 rounded-2xl border border-glass-border bg-glass">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <b>{item.type}</b>
            <button
              disabled={saving}
              className="rounded-xl border px-3 py-2 text-sm"
              onClick={async () => {
                setSaving(true);
                setError(null);
                try {
                  await updateTemplate({ data: { id: item.id, template: item.template, is_active: !item.is_active } });
                  await load();
                } catch (cause) {
                  setError(cause instanceof Error ? cause.message : "Falha ao atualizar o modelo.");
                } finally {
                  setSaving(false);
                }
              }}
            >
              {item.is_active ? "Desativar" : "Ativar"}
            </button>
          </div>
          {editing === item.id ? (
            <>
              <textarea
                maxLength={5000}
                aria-label={`Modelo de notificação ${item.type}`}
                className="w-full mt-3 min-h-32 rounded-xl p-3 bg-background"
                value={value}
                onChange={(event) => setValue(event.target.value)}
              />
              <div className="mt-3 rounded-xl border border-primary/20 bg-background/70 p-3" aria-label="Prévia do modelo de notificação">
                <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-primary">Prévia do modelo · {item.type}</p>
                <p className="whitespace-pre-wrap break-words text-sm">{value || "O conteúdo do modelo aparecerá aqui."}</p>
                <p className="mt-2 text-[10px] text-muted-foreground">Placeholders e variáveis permanecem como estão; esta prévia não envia uma notificação.</p>
              </div>
              <div className="flex gap-2 mt-2">
                <button
                  disabled={saving || !value.trim()}
                  className="rounded-xl border px-4 py-2 disabled:opacity-50"
                  onClick={async () => {
                    setSaving(true);
                    setError(null);
                    try {
                      await updateTemplate({ data: { id: item.id, template: value, is_active: item.is_active } });
                      setEditing(null);
                      await load();
                    } catch (cause) {
                      setError(cause instanceof Error ? cause.message : "Falha ao salvar o modelo.");
                    } finally {
                      setSaving(false);
                    }
                  }}
                >
                  Salvar
                </button>
                <button disabled={saving} className="rounded-xl border px-4 py-2" onClick={() => setEditing(null)}>Cancelar</button>
              </div>
            </>
          ) : (
            <>
              <p className="mt-3 text-sm text-muted-foreground break-words">{item.template}</p>
              <button className="mt-2 rounded-xl border px-3 py-2 text-sm" onClick={() => { setEditing(item.id); setValue(item.template); }}>Editar</button>
            </>
          )}
          {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
        </div>
      ))}
    </div>
  );
}
