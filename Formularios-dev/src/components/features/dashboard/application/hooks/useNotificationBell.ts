"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useUserRole } from "@/hooks/useUserRole";
import {
  dashboardAdapter,
  type InspectionResponse,
} from "../../infrastructure/adapters/dashboardAdapter";
import {
  NOTIFICATION_LS_KEY,
  NOTIFICATION_POLL_INTERVAL_MS,
  SUPERVISOR_ROLES,
} from "../../domain/models/dashboardModels";
import type { AvisoDeEquipo } from "../../domain/models/avisos";

interface Novedades {
  actividad: InspectionResponse[] | null;
  avisos: AvisoDeEquipo[] | null;
}

/**
 * Estado y polling de la campana de notificaciones: trae actividad
 * reciente del área del supervisor, más los equipos que quedaron
 * inoperativos, y calcula cuántas son "no leídas"
 * respecto de la última vez que se abrió el panel.
 */
export function useNotificationBell() {
  // ✅ TODOS los hooks PRIMERO — nunca después de un return condicional
  const { user, hasAnyRole } = useUserRole();
  const [notifications, setNotifications] = useState<InspectionResponse[]>([]);
  const [avisos, setAvisos] = useState<AvisoDeEquipo[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isSupervisorLike = hasAnyRole(SUPERVISOR_ROLES);

  /** Solo consulta y devuelve; no toca el estado. */
  const consultarNotificaciones = useCallback(async (): Promise<Novedades | null> => {
    if (!user) return null;
    try {
      const [result, deEquipos] = await Promise.all([
        dashboardAdapter.getRecentActivityByArea({
          areas: user.area ? [user.area] : undefined,
          limit: 20,
          sinceHours: 8,
        }),
        dashboardAdapter.getAvisosDeEquipos(user.area),
      ]);
      return {
        actividad: result.success && result.data ? result.data : null,
        avisos: deEquipos.ok ? deEquipos.datos : null,
      };
    } catch {
      // Silencioso — la campana no es crítica
      return null;
    }
  }, [user]);

  const aplicar = useCallback(
    (novedades: Novedades | null) => {
      if (!novedades) return;
      // Lo que no se pudo consultar esta vez se queda como estaba.
      const { actividad, avisos: deEquipos } = novedades;
      if (actividad) setNotifications(actividad);
      if (deEquipos) setAvisos(deEquipos);

      // Contar nuevas desde la última vez que el usuario vio las notificaciones
      const lastSeen = localStorage.getItem(NOTIFICATION_LS_KEY);
      const lastSeenDate = lastSeen ? new Date(lastSeen) : new Date(0);
      const fechas = [
        ...(actividad ?? []).map((insp) => insp.submittedAt),
        ...(deEquipos ?? []).map((a) => a.fecha),
      ];
      setUnreadCount(fechas.filter((f) => new Date(f) > lastSeenDate).length);
    },
    [],
  );

  const fetchNotifications = useCallback(async () => {
    aplicar(await consultarNotificaciones());
  }, [consultarNotificaciones, aplicar]);

  useEffect(() => {
    // El efecto solo actúa si es supervisor; pero el hook siempre se llama
    if (!user || !isSupervisorLike) return;

    // La primera consulta se encadena aquí en vez de llamar a la función
    // `async`: el analizador rastrea dentro de ella y trataría sus setState
    // como síncronos. El `setInterval` sí puede llamarla: es un callback.
    let vigente = true;

    void consultarNotificaciones().then((data) => {
      if (vigente) aplicar(data);
    });

    intervalRef.current = setInterval(
      () => void fetchNotifications(),
      NOTIFICATION_POLL_INTERVAL_MS,
    );

    return () => {
      vigente = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [
    user,
    isSupervisorLike,
    consultarNotificaciones,
    aplicar,
    fetchNotifications,
  ]);

  /** Se llama al abrir el panel: marca como vistas y refresca. */
  const openAndRefresh = useCallback(async () => {
    localStorage.setItem(NOTIFICATION_LS_KEY, new Date().toISOString());
    setUnreadCount(0);
    setLoading(true);
    try {
      await fetchNotifications();
    } finally {
      setLoading(false);
    }
  }, [fetchNotifications]);

  return {
    user,
    isSupervisorLike,
    notifications,
    avisos,
    unreadCount,
    loading,
    openAndRefresh,
  };
}
