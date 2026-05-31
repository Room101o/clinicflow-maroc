"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, FileText, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency, formatDate } from "@/lib/utils";
import { InvoicePDFButton } from "./invoice-pdf";

type Facture = {
  id: string;
  montant: number;
  statut: "en_attente" | "payee" | "annulee";
  date_emission: string;
  patient_id: string;
  patients: { nom: string; prenom: string } | null;
};

type Patient = { id: string; nom: string; prenom: string };

const STATUS_BADGE: Record<string, string> = {
  en_attente: "bg-yellow-100 text-yellow-800",
  payee: "bg-green-100 text-green-800",
  annulee: "bg-red-100 text-red-800",
};
const STATUS_LABEL: Record<string, string> = {
  en_attente: "En attente",
  payee: "Payée",
  annulee: "Annulée",
};

interface BillingTableProps {
  cabinetName: string;
}

export function BillingTable({ cabinetName }: BillingTableProps) {
  const { toast } = useToast();
  const [factures, setFactures] = useState<Facture[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [paying, setPaying] = useState<string | null>(null);
  const [form, setForm] = useState({
    patient_id: "",
    montant: "",
    date_emission: new Date().toISOString().slice(0, 10),
  });

  const fetchFactures = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/factures");
    if (res.ok) setFactures(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => { fetchFactures(); }, [fetchFactures]);

  useEffect(() => {
    fetch("/api/patients").then((r) => r.json()).then((d) => { if (Array.isArray(d)) setPatients(d); });
  }, []);

  async function markPaid(id: string) {
    setPaying(id);
    const res = await fetch(`/api/factures/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ statut: "payee" }),
    });
    if (res.ok) {
      toast({ title: "Facture marquée payée" });
      fetchFactures();
    } else {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de mettre à jour." });
    }
    setPaying(null);
  }

  async function createFacture(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/factures", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patient_id: form.patient_id,
        montant: parseFloat(form.montant),
        date_emission: form.date_emission,
        statut: "en_attente",
      }),
    });
    if (res.ok) {
      toast({ title: "Facture créée" });
      setOpen(false);
      fetchFactures();
      setForm({ patient_id: "", montant: "", date_emission: new Date().toISOString().slice(0, 10) });
    } else {
      const err = await res.json();
      toast({ variant: "destructive", title: "Erreur", description: typeof err.error === "string" ? err.error : "Erreur lors de la création." });
    }
  }

  const emptyState = (
    <div className="py-12 text-center flex flex-col items-center gap-3 text-gray-400">
      <FileText className="h-10 w-10 opacity-50" />
      <p className="text-sm">Aucune facture enregistrée.</p>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>Créer la première facture</Button>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex justify-end">
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="mr-1.5 h-4 w-4" />
          <span className="hidden sm:inline">Nouvelle facture</span>
          <span className="sm:hidden">Ajouter</span>
        </Button>
      </div>

      {/* ── Mobile card list (< sm) ── */}
      <div className="sm:hidden space-y-2">
        {loading ? (
          <div className="py-10 text-center text-sm text-gray-400">Chargement...</div>
        ) : factures.length === 0 ? emptyState : (
          factures.map((f) => (
            <div key={f.id} className="bg-white rounded-xl border p-4 space-y-3 shadow-sm">
              {/* Top row */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 truncate">
                    {f.patients ? `${f.patients.prenom} ${f.patients.nom}` : "—"}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">{formatDate(f.date_emission)}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[f.statut]}`}>
                  {STATUS_LABEL[f.statut]}
                </span>
              </div>
              {/* Amount + actions */}
              <div className="flex items-center justify-between pt-1 border-t">
                <span className="font-bold text-gray-900 text-lg">{formatCurrency(f.montant)}</span>
                <div className="flex items-center gap-2">
                  <InvoicePDFButton facture={f} cabinetName={cabinetName} />
                  {f.statut === "en_attente" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-green-700 border-green-200 hover:bg-green-50 text-xs h-7 px-2"
                      disabled={paying === f.id}
                      onClick={() => markPaid(f.id)}
                    >
                      {paying === f.id ? "..." : "Payée ✓"}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
        {factures.length > 0 && (
          <p className="text-xs text-center text-gray-400 pt-1">
            {factures.length} facture{factures.length > 1 ? "s" : ""}
          </p>
        )}
      </div>

      {/* ── Desktop table (sm+) ── */}
      <div className="hidden sm:block rounded-xl border bg-white overflow-x-auto">
        <table className="w-full min-w-[580px]">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Patient</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Date</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Montant</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Statut</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wide">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-sm text-gray-400">Chargement...</td></tr>
            ) : factures.length === 0 ? (
              <tr><td colSpan={5}>{emptyState}</td></tr>
            ) : (
              factures.map((f) => (
                <tr key={f.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {f.patients ? `${f.patients.prenom} ${f.patients.nom}` : "—"}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{formatDate(f.date_emission)}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{formatCurrency(f.montant)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[f.statut]}`}>
                      {STATUS_LABEL[f.statut]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <InvoicePDFButton facture={f} cabinetName={cabinetName} />
                      {f.statut === "en_attente" && (
                        <Button
                          size="sm" variant="outline"
                          className="text-green-700 border-green-200 hover:bg-green-50"
                          disabled={paying === f.id}
                          onClick={() => markPaid(f.id)}
                        >
                          {paying === f.id ? "..." : "Marquer payée"}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {factures.length > 0 && (
          <div className="border-t px-4 py-2.5 text-xs text-gray-500 bg-gray-50">
            {factures.length} facture{factures.length > 1 ? "s" : ""}
          </div>
        )}
      </div>

      {/* Create dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md w-[calc(100vw-2rem)] sm:w-full">
          <DialogHeader><DialogTitle>Nouvelle facture</DialogTitle></DialogHeader>
          <form onSubmit={createFacture} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="f-patient">Patient *</Label>
              <select
                id="f-patient" required value={form.patient_id}
                onChange={(e) => setForm((p) => ({ ...p, patient_id: e.target.value }))}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="" disabled>Choisir un patient</option>
                {patients.map((p) => <option key={p.id} value={p.id}>{p.prenom} {p.nom}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="f-montant">Montant (MAD) *</Label>
              <Input id="f-montant" type="number" min="0" step="0.01" required placeholder="200.00"
                value={form.montant} onChange={(e) => setForm((p) => ({ ...p, montant: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="f-date">Date d'émission *</Label>
              <Input id="f-date" type="date" required value={form.date_emission}
                onChange={(e) => setForm((p) => ({ ...p, date_emission: e.target.value }))} />
            </div>
            <Button type="submit" className="w-full">Créer la facture</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Mobile FAB */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-4 z-30 sm:hidden flex items-center justify-center w-14 h-14 rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-700 active:scale-95 transition-transform"
        aria-label="Nouvelle facture"
      >
        <Plus className="h-6 w-6" />
      </button>
    </div>
  );
}
