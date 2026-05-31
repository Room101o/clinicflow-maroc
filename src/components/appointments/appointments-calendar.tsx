"use client";

import { useState, useEffect, useCallback } from "react";
import { addDays, format, startOfWeek, isToday, isSameDay } from "date-fns";
import { fr } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Plus, Clock, User2, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AppointmentForm } from "./appointment-form";

// ─── Types ────────────────────────────────────────────────────────────────────

type Appt = {
  id: string;
  patient_id: string;
  date: string;
  heure: string;
  duree_minutes: number;
  statut: string;
  notes?: string;
  patients: { nom: string; prenom: string; telephone: string } | null;
};

// ─── Config ───────────────────────────────────────────────────────────────────

const START_HOUR = 7;
const END_HOUR = 20;
const HOUR_H = 60;
const TOTAL_H = (END_HOUR - START_HOUR) * HOUR_H;
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);

const STATUS: Record<string, { card: string; dot: string; label: string; mobile: string }> = {
  planifie: { card: "bg-blue-50 border-l-2 border-blue-400 hover:bg-blue-100", dot: "bg-blue-400", label: "Planifié", mobile: "bg-blue-100 text-blue-800" },
  confirme: { card: "bg-green-50 border-l-2 border-green-400 hover:bg-green-100", dot: "bg-green-400", label: "Confirmé", mobile: "bg-green-100 text-green-800" },
  annule:   { card: "bg-red-50 border-l-2 border-red-300 hover:bg-red-100", dot: "bg-red-300", label: "Annulé", mobile: "bg-red-100 text-red-800" },
  complete: { card: "bg-gray-50 border-l-2 border-gray-300 hover:bg-gray-100", dot: "bg-gray-300", label: "Terminé", mobile: "bg-gray-100 text-gray-700" },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function timeToTop(heure: string): number {
  const [hStr, mStr] = heure.slice(0, 5).split(":");
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (isNaN(h) || isNaN(m)) return 0;
  return Math.max(0, Math.min(((h - START_HOUR) + m / 60) * HOUR_H, TOTAL_H - 2));
}

function durationToH(min: number): number {
  return Math.max((min / 60) * HOUR_H, 22);
}

function fmtTime(t: string) { return t.slice(0, 5); }
function fmtDate(d: Date) { return format(d, "yyyy-MM-dd"); }

// ─── Mobile day list ──────────────────────────────────────────────────────────

function MobileDayView({
  selectedDay,
  appts,
  onPrev,
  onNext,
  onToday,
  onAdd,
  onSelect,
}: {
  selectedDay: Date;
  appts: Appt[];
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onAdd: (date: string) => void;
  onSelect: (a: Appt) => void;
}) {
  const dateStr = fmtDate(selectedDay);
  const dayAppts = appts
    .filter((a) => String(a.date).slice(0, 10) === dateStr)
    .sort((a, b) => a.heure.localeCompare(b.heure));

  const todayFlag = isToday(selectedDay);

  return (
    <div className="flex flex-col gap-3">
      {/* Day navigation */}
      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" className="h-9 w-9 shrink-0" onClick={onPrev}>
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <div className={`flex-1 text-center px-3 py-2 rounded-lg ${todayFlag ? "bg-blue-50" : "bg-gray-50"}`}>
          <p className={`text-xs font-medium uppercase tracking-wide ${todayFlag ? "text-blue-500" : "text-gray-500"}`}>
            {format(selectedDay, "EEEE", { locale: fr })}
          </p>
          <p className={`text-xl font-bold leading-tight ${todayFlag ? "text-blue-700" : "text-gray-900"}`}>
            {format(selectedDay, "d MMMM yyyy", { locale: fr })}
          </p>
        </div>

        <Button variant="outline" size="icon" className="h-9 w-9 shrink-0" onClick={onNext}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Today shortcut if not today */}
      {!todayFlag && (
        <button
          onClick={onToday}
          className="text-xs text-blue-600 hover:underline self-center"
        >
          Revenir à aujourd'hui
        </button>
      )}

      {/* Appointment cards */}
      {dayAppts.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-12 text-gray-400">
          <Clock className="h-10 w-10 opacity-40" />
          <p className="text-sm">Aucun rendez-vous ce jour</p>
          <Button size="sm" onClick={() => onAdd(dateStr)}>
            <Plus className="mr-1.5 h-4 w-4" />
            Ajouter un RDV
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {dayAppts.map((appt) => {
            const st = STATUS[appt.statut] ?? STATUS.planifie;
            const patient = appt.patients;
            return (
              <button
                key={appt.id}
                type="button"
                onClick={() => onSelect(appt)}
                className="w-full text-left flex items-center gap-3 p-3 rounded-xl border bg-white hover:bg-gray-50 active:bg-gray-100 transition-colors shadow-sm"
              >
                {/* Time column */}
                <div className="shrink-0 w-12 text-center">
                  <p className="text-sm font-bold text-gray-900">{fmtTime(appt.heure)}</p>
                  <p className="text-xs text-gray-400">{appt.duree_minutes}min</p>
                </div>

                {/* Accent line */}
                <div className={`w-1 self-stretch rounded-full ${st.dot}`} />

                {/* Patient info */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">
                    {patient ? `${patient.prenom} ${patient.nom}` : "Patient inconnu"}
                  </p>
                  {patient?.telephone && (
                    <p className="text-xs text-gray-500 truncate">{patient.telephone}</p>
                  )}
                </div>

                {/* Status badge */}
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${st.mobile}`}>
                  {st.label}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Floating add button */}
      <button
        type="button"
        onClick={() => onAdd(dateStr)}
        className="fixed bottom-6 right-6 z-30 md:hidden flex items-center justify-center w-14 h-14 rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-700 active:scale-95 transition-transform"
        aria-label="Nouveau rendez-vous"
      >
        <Plus className="h-6 w-6" />
      </button>
    </div>
  );
}

// ─── Desktop week grid ────────────────────────────────────────────────────────

function WeekGrid({
  weekStart,
  appts,
  onPrevWeek,
  onNextWeek,
  onToday,
  onAdd,
  onSelect,
}: {
  weekStart: Date;
  appts: Appt[];
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onToday: () => void;
  onAdd: (date?: string, time?: string) => void;
  onSelect: (a: Appt) => void;
}) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={onPrevWeek}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="font-semibold text-gray-900 min-w-52 text-center text-sm">
            {format(weekStart, "d MMM", { locale: fr })} – {format(addDays(weekStart, 6), "d MMM yyyy", { locale: fr })}
          </span>
          <Button variant="outline" size="icon" onClick={onNextWeek}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={onToday}>
            Aujourd'hui
          </Button>
        </div>
        <Button onClick={() => onAdd()} size="sm">
          <Plus className="mr-1.5 h-4 w-4" />
          Nouveau RDV
        </Button>
      </div>

      {/* Grid */}
      <div className="rounded-xl border bg-white overflow-auto">
        {/* Day headers */}
        <div className="grid border-b" style={{ gridTemplateColumns: "56px repeat(7, 1fr)" }}>
          <div className="border-r" />
          {days.map((day) => (
            <div
              key={day.toISOString()}
              className={`border-r last:border-r-0 py-2 text-center text-sm ${
                isToday(day) ? "bg-blue-50 font-bold text-blue-700" : "text-gray-600"
              }`}
            >
              <div className="text-xs uppercase tracking-wide">
                {format(day, "EEE", { locale: fr })}
              </div>
              <div className={`text-lg leading-tight ${isToday(day) ? "text-blue-700" : "text-gray-900"}`}>
                {format(day, "d")}
              </div>
            </div>
          ))}
        </div>

        {/* Time grid */}
        <div className="grid" style={{ gridTemplateColumns: "56px repeat(7, 1fr)" }}>
          {/* Hour labels */}
          <div className="relative border-r" style={{ height: `${TOTAL_H}px` }}>
            {HOURS.map((h) => (
              <div
                key={h}
                className="absolute w-full text-right pr-2 text-xs text-gray-400 leading-none"
                style={{ top: `${(h - START_HOUR) * HOUR_H - 6}px` }}
              >
                {String(h).padStart(2, "0")}:00
              </div>
            ))}
          </div>

          {/* Day columns */}
          {days.map((day) => {
            const dateStr = fmtDate(day);
            const dayAppts = appts.filter((a) => String(a.date).slice(0, 10) === dateStr);
            return (
              <div
                key={day.toISOString()}
                className="relative border-r last:border-r-0 overflow-hidden"
                style={{ height: `${TOTAL_H}px` }}
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest("[data-appt]")) return;
                  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                  const y = e.clientY - rect.top;
                  const totalMin = (y / TOTAL_H) * (END_HOUR - START_HOUR) * 60;
                  const h = Math.floor(totalMin / 60) + START_HOUR;
                  const m = Math.round((totalMin % 60) / 15) * 15;
                  onAdd(dateStr, `${String(h).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
                }}
              >
                {HOURS.map((h) => (
                  <div
                    key={h}
                    className="absolute w-full border-t border-gray-100"
                    style={{ top: `${(h - START_HOUR) * HOUR_H}px` }}
                  />
                ))}

                {dayAppts.map((appt) => {
                  const st = STATUS[appt.statut] ?? STATUS.planifie;
                  const top = timeToTop(appt.heure);
                  const height = durationToH(appt.duree_minutes);
                  const patient = appt.patients;
                  return (
                    <div
                      key={appt.id}
                      data-appt="1"
                      className={`absolute left-0.5 right-0.5 rounded-sm px-1 py-0.5 cursor-pointer transition-colors ${st.card}`}
                      style={{ top: `${top}px`, height: `${height}px`, zIndex: 10 }}
                      onClick={(e) => { e.stopPropagation(); onSelect(appt); }}
                    >
                      <div className="flex items-center gap-1 overflow-hidden">
                        <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${st.dot}`} />
                        <span className="text-xs font-medium truncate text-gray-800">
                          {fmtTime(appt.heure)} {patient ? `${patient.prenom} ${patient.nom}` : ""}
                        </span>
                      </div>
                      {height >= 40 && (
                        <div className="text-xs text-gray-500 truncate pl-2.5">
                          {appt.duree_minutes} min
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Detail dialog ────────────────────────────────────────────────────────────

function DetailDialog({
  appt,
  onClose,
  onChangeStatus,
  actionLoading,
}: {
  appt: Appt | null;
  onClose: () => void;
  onChangeStatus: (id: string, statut: string) => void;
  actionLoading: boolean;
}) {
  return (
    <Dialog open={!!appt} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-md w-[calc(100vw-2rem)] sm:w-full">
        {appt && (
          <>
            <DialogHeader>
              <DialogTitle>Rendez-vous</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <User2 className="h-5 w-5 text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-gray-900">
                    {appt.patients ? `${appt.patients.prenom} ${appt.patients.nom}` : "Patient inconnu"}
                  </p>
                  {appt.patients?.telephone && (
                    <p className="text-sm text-gray-500">{appt.patients.telephone}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Clock className="h-5 w-5 text-gray-400 shrink-0" />
                <div>
                  <p className="font-medium text-gray-900">
                    {format(new Date(appt.date), "EEEE d MMMM yyyy", { locale: fr })}
                  </p>
                  <p className="text-sm text-gray-500">
                    {fmtTime(appt.heure)} · {appt.duree_minutes} min
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Statut :</span>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  appt.statut === "confirme" ? "bg-green-100 text-green-800" :
                  appt.statut === "annule"   ? "bg-red-100 text-red-800" :
                  appt.statut === "complete" ? "bg-gray-100 text-gray-800" :
                  "bg-blue-100 text-blue-800"
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${STATUS[appt.statut]?.dot ?? "bg-blue-400"}`} />
                  {STATUS[appt.statut]?.label ?? appt.statut}
                </span>
              </div>

              {appt.notes && (
                <div className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Notes</p>
                  <p>{appt.notes}</p>
                </div>
              )}

              {appt.statut !== "annule" && appt.statut !== "complete" && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {appt.statut === "planifie" && (
                    <Button
                      size="sm"
                      className="flex-1 min-w-[100px] bg-green-600 hover:bg-green-700"
                      disabled={actionLoading}
                      onClick={() => onChangeStatus(appt.id, "confirme")}
                    >
                      <CheckCircle2 className="mr-1.5 h-4 w-4" />
                      Confirmer
                    </Button>
                  )}
                  {(appt.statut === "planifie" || appt.statut === "confirme") && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 min-w-[100px]"
                      disabled={actionLoading}
                      onClick={() => onChangeStatus(appt.id, "complete")}
                    >
                      Terminer
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 min-w-[100px] text-red-600 border-red-200 hover:bg-red-50"
                    disabled={actionLoading}
                    onClick={() => onChangeStatus(appt.id, "annule")}
                  >
                    <XCircle className="mr-1.5 h-4 w-4" />
                    Annuler
                  </Button>
                </div>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function AppointmentsCalendar() {
  const [weekStart, setWeekStart] = useState(() =>
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  const [selectedDay, setSelectedDay] = useState(() => new Date());
  const [appts, setAppts] = useState<Appt[]>([]);
  const [loading, setLoading] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [addDefaults, setAddDefaults] = useState<{ date?: string; time?: string }>({});
  const [detail, setDetail] = useState<Appt | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // For mobile, fetch the week containing selectedDay
  const mobileWeekStart = startOfWeek(selectedDay, { weekStartsOn: 1 });

  const fetchAppts = useCallback(async (from: string, to: string) => {
    setLoading(true);
    const res = await fetch(`/api/appointments?from=${from}&to=${to}`);
    if (res.ok) setAppts(await res.json());
    setLoading(false);
  }, []);

  // Desktop: fetch by weekStart
  useEffect(() => {
    const from = fmtDate(weekStart);
    const to = fmtDate(addDays(weekStart, 6));
    fetchAppts(from, to);
  }, [weekStart, fetchAppts]);

  // Mobile: when selectedDay moves to a different week, re-fetch
  useEffect(() => {
    if (!isSameDay(mobileWeekStart, weekStart)) {
      const from = fmtDate(mobileWeekStart);
      const to = fmtDate(addDays(mobileWeekStart, 6));
      fetchAppts(from, to);
    }
  }, [mobileWeekStart, weekStart, fetchAppts]);

  function openAdd(date?: string, time?: string) {
    setAddDefaults({ date, time });
    setAddOpen(true);
  }

  async function changeStatus(id: string, statut: string) {
    setActionLoading(true);
    await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ statut }),
    });
    setActionLoading(false);
    setDetail(null);
    const from = fmtDate(weekStart);
    const to = fmtDate(addDays(weekStart, 6));
    fetchAppts(from, to);
  }

  function refreshAfterAdd() {
    setAddOpen(false);
    const from = fmtDate(weekStart);
    const to = fmtDate(addDays(weekStart, 6));
    fetchAppts(from, to);
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Mobile view — hidden on md+ */}
      <div className="md:hidden">
        <MobileDayView
          selectedDay={selectedDay}
          appts={appts}
          onPrev={() => setSelectedDay((d) => addDays(d, -1))}
          onNext={() => setSelectedDay((d) => addDays(d, 1))}
          onToday={() => setSelectedDay(new Date())}
          onAdd={(date) => openAdd(date)}
          onSelect={(a) => setDetail(a)}
        />
      </div>

      {/* Desktop week grid — hidden on mobile */}
      <div className="hidden md:block">
        <WeekGrid
          weekStart={weekStart}
          appts={appts}
          onPrevWeek={() => setWeekStart((d) => addDays(d, -7))}
          onNextWeek={() => setWeekStart((d) => addDays(d, 7))}
          onToday={() => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))}
          onAdd={openAdd}
          onSelect={(a) => setDetail(a)}
        />
      </div>

      {loading && (
        <p className="text-center text-sm text-gray-400">Chargement...</p>
      )}

      {/* Add dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-lg w-[calc(100vw-2rem)] sm:w-full">
          <DialogHeader>
            <DialogTitle>Nouveau rendez-vous</DialogTitle>
          </DialogHeader>
          <AppointmentForm
            defaultDate={addDefaults.date}
            defaultTime={addDefaults.time}
            onSuccess={refreshAfterAdd}
          />
        </DialogContent>
      </Dialog>

      {/* Detail dialog */}
      <DetailDialog
        appt={detail}
        onClose={() => setDetail(null)}
        onChangeStatus={changeStatus}
        actionLoading={actionLoading}
      />
    </div>
  );
}
