import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Plus, Lock, Star, Trash2, Check } from "lucide-react";
import {
  getGuardians,
  saveGuardians,
  initials,
  type Guardian,
} from "@/lib/guardians";

export const Route = createFileRoute("/guardians")({
  head: () => ({
    meta: [
      { title: "Guardians — Sentinel" },
      { name: "description", content: "Manage trusted contacts who watch your walks." },
    ],
  }),
  component: Guardians,
});

function Guardians() {
  const [list, setList] = useState<Guardian[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState({ name: "", role: "", phone: "" });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setList(getGuardians());
  }, []);

  function persist(next: Guardian[]) {
    setList(next);
    saveGuardians(next);
  }

  function startEdit(g: Guardian) {
    setEditingId(g.id);
    setDraft({ name: g.name, role: g.role, phone: g.phone });
  }

  function saveEdit() {
    if (!editingId) return;
    persist(list.map((g) => (g.id === editingId ? { ...g, ...draft } : g)));
    setEditingId(null);
  }

  function setPrimary(id: string) {
    persist(list.map((g) => ({ ...g, primary: g.id === id })));
  }

  function remove(id: string) {
    persist(list.filter((g) => g.id !== id));
  }

  function addNew() {
    if (!draft.name) return;
    const g: Guardian = {
      id: Math.random().toString(36).slice(2),
      name: draft.name,
      role: draft.role || "Contact",
      phone: draft.phone,
      primary: list.length === 0,
    };
    persist([...list, g]);
    setDraft({ name: "", role: "", phone: "" });
    setAdding(false);
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-amber">
              Trust Network
            </p>
            <h1 className="mt-1 font-display text-3xl leading-tight">Guardians</h1>
          </div>
          <button
            onClick={() => {
              setAdding(true);
              setDraft({ name: "", role: "", phone: "" });
            }}
            className="flex items-center gap-1.5 rounded-full border border-amber/30 bg-amber/10 px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-amber"
          >
            <Plus className="size-3" strokeWidth={3} /> Add
          </button>
        </div>

        <div className="space-y-3">
          {list.map((g) => (
            <div
              key={g.id}
              className="rounded-2xl border border-white/5 bg-navy-900 p-4"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-amber/30 to-amber/10 text-sm font-bold text-amber">
                    {initials(g.name)}
                  </div>
                  {g.primary && (
                    <span className="absolute -bottom-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full border-2 border-navy-900 bg-amber text-navy-950">
                      <Star className="size-2" strokeWidth={3} fill="currentColor" />
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{g.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {g.role} · {g.phone || <span className="text-alert">No phone set</span>}
                  </p>
                </div>
                <button
                  onClick={() => startEdit(g)}
                  className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground"
                >
                  Edit
                </button>
              </div>

              {editingId === g.id && (
                <div className="mt-4 space-y-2 border-t border-white/5 pt-4">
                  <Field label="Name" value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} />
                  <Field label="Role" value={draft.role} onChange={(v) => setDraft({ ...draft, role: v })} />
                  <Field label="Phone" value={draft.phone} onChange={(v) => setDraft({ ...draft, phone: v })} type="tel" placeholder="+1 555 123 4567" />
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      onClick={saveEdit}
                      className="flex items-center gap-1.5 rounded-lg bg-amber px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-navy-950"
                    >
                      <Check className="size-3" strokeWidth={3} /> Save
                    </button>
                    {!g.primary && (
                      <button
                        onClick={() => setPrimary(g.id)}
                        className="flex items-center gap-1.5 rounded-lg border border-amber/30 bg-amber/10 px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-amber"
                      >
                        <Star className="size-3" /> Make Primary
                      </button>
                    )}
                    <button
                      onClick={() => remove(g.id)}
                      className="ml-auto flex items-center gap-1.5 rounded-lg border border-alert/30 bg-alert/10 px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-alert"
                    >
                      <Trash2 className="size-3" /> Remove
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}

          {adding ? (
            <div className="space-y-2 rounded-2xl border border-amber/30 bg-amber/5 p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-amber">
                New Guardian
              </p>
              <Field label="Name" value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} placeholder="Jane Doe" />
              <Field label="Role" value={draft.role} onChange={(v) => setDraft({ ...draft, role: v })} placeholder="Sister" />
              <Field label="Phone" value={draft.phone} onChange={(v) => setDraft({ ...draft, phone: v })} type="tel" placeholder="+1 555 123 4567" />
              <div className="flex gap-2 pt-1">
                <button
                  onClick={addNew}
                  className="rounded-lg bg-amber px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-navy-950"
                >
                  Add Guardian
                </button>
                <button
                  onClick={() => setAdding(false)}
                  className="rounded-lg border border-white/10 px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setAdding(true)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/10 bg-navy-900/40 p-5 text-xs font-medium uppercase tracking-widest text-muted-foreground hover:bg-white/5"
            >
              <Plus className="size-4" /> Add another guardian
            </button>
          )}
        </div>

        {/* Privacy */}
        <div className="rounded-2xl border border-white/5 bg-navy-900 p-5">
          <div className="mb-2 flex items-center gap-2">
            <Lock className="size-3.5 text-amber" />
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-amber">
              How sharing works
            </p>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            When you start a walk, your live location opens in your phone's share
            sheet (or as a pre-filled SMS) addressed to your <strong className="text-foreground">primary guardian</strong>.
            Add a phone number and tap the star to set a primary contact.
          </p>
        </div>
      </div>
    </AppShell>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-lg border border-white/10 bg-navy-950 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-amber focus:outline-none"
      />
    </label>
  );
}
