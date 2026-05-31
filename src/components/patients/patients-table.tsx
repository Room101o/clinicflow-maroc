"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Plus, Search, User2, Phone, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PatientForm } from "./patient-form";
import { formatDate } from "@/lib/utils";
import type { Patient } from "@/types/database";

export function PatientsTable() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    const params = search ? `?search=${encodeURIComponent(search)}` : "";
    const res = await fetch(`/api/patients${params}`);
    if (res.ok) setPatients(await res.json());
    setLoading(false);
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(fetchPatients, 300);
    return () => clearTimeout(timer);
  }, [fetchPatients]);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            className="pl-9"
            placeholder="Rechercher un patient..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button size="sm" onClick={() => setOpen(true)} className="shrink-0">
          <Plus className="mr-1.5 h-4 w-4" />
          <span className="hidden sm:inline">Nouveau patient</span>
          <span className="sm:hidden">Ajouter</span>
        </Button>
      </div>

      {/* ── Mobile card list (< sm) ── */}
      <div className="sm:hidden space-y-2">
        {loading ? (
          <div className="py-10 text-center text-sm text-gray-400">Chargement...</div>
        ) : patients.length === 0 ? (
          <div className="py-10 text-center flex flex-col items-center gap-3 text-gray-400">
            <User2 className="h-10 w-10 opacity-50" />
            <p className="text-sm">{search ? "Aucun résultat." : "Aucun patient enregistré."}</p>
            {!search && (
              <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
                Ajouter le premier patient
              </Button>
            )}
          </div>
        ) : (
          patients.map((p) => (
            <Link
              key={p.id}
              href={`/patients/${p.id}`}
              className="flex items-center gap-3 p-4 bg-white rounded-xl border hover:bg-gray-50 active:bg-gray-100 transition-colors shadow-sm"
            >
              <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                <span className="text-sm font-semibold text-blue-700">
                  {p.prenom[0]}{p.nom[0]}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 truncate">{p.prenom} {p.nom}</p>
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                  <Phone className="h-3 w-3" />
                  {p.telephone}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {p.groupe_sanguin && (
                  <span className="rounded-full bg-red-50 border border-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                    {p.groupe_sanguin}
                  </span>
                )}
                <ChevronRight className="h-4 w-4 text-gray-300" />
              </div>
            </Link>
          ))
        )}
        {patients.length > 0 && (
          <p className="text-xs text-center text-gray-400 pt-1">
            {patients.length} patient{patients.length > 1 ? "s" : ""}
          </p>
        )}
      </div>

      {/* ── Desktop table (sm+) ── */}
      <div className="hidden sm:block rounded-xl border bg-white overflow-x-auto">
        <table className="w-full min-w-[560px]">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Patient</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Téléphone</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide hidden md:table-cell">Naissance</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide hidden md:table-cell">Groupe</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-sm text-gray-400">Chargement...</td></tr>
            ) : patients.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center">
                  <div className="flex flex-col items-center gap-2 text-gray-400">
                    <User2 className="h-8 w-8" />
                    <p className="text-sm">{search ? "Aucun patient trouvé." : "Aucun patient enregistré."}</p>
                    {!search && (
                      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
                        Ajouter le premier patient
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              patients.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{p.prenom} {p.nom}</div>
                    {p.email && <div className="text-xs text-gray-500">{p.email}</div>}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    <div className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-gray-400" />
                      {p.telephone}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 hidden md:table-cell">
                    {p.date_naissance ? formatDate(p.date_naissance) : <span className="text-gray-400">—</span>}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    {p.groupe_sanguin ? (
                      <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700 border border-red-100">
                        {p.groupe_sanguin}
                      </span>
                    ) : <span className="text-gray-400 text-sm">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/patients/${p.id}`} className="text-blue-600 hover:text-blue-800 text-sm font-medium hover:underline whitespace-nowrap">
                      Voir dossier
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {patients.length > 0 && (
          <div className="border-t px-4 py-2.5 text-xs text-gray-500 bg-gray-50">
            {patients.length} patient{patients.length > 1 ? "s" : ""}
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg w-[calc(100vw-2rem)] sm:w-full">
          <DialogHeader><DialogTitle>Nouveau patient</DialogTitle></DialogHeader>
          <PatientForm onSuccess={() => { setOpen(false); fetchPatients(); }} />
        </DialogContent>
      </Dialog>

      {/* Mobile FAB */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-4 z-30 sm:hidden flex items-center justify-center w-14 h-14 rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-700 active:scale-95 transition-transform"
        aria-label="Nouveau patient"
      >
        <Plus className="h-6 w-6" />
      </button>
    </div>
  );
}
