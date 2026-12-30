"use client";

import { useState } from "react";
import { Alert, Box, Skeleton, Snackbar, Tab, Tabs, TextField, Typography } from "@mui/material";
import { Edit } from "@mui/icons-material";
import { Button } from "@/components/ui/buttons/Button";
import { StickyBar } from "@/components/ui/buttons/StickyBar";
import { TarjetaDeTipo } from "@/components/features/charlas/presentation/components/TarjetaDeTipo";
import { BurbujaServicio } from "@/components/features/dashboard/presentation/components/BurbujaServicio";
import { SERVICIOS } from "@/components/features/dashboard/presentation/components/servicios";
import { useEditarTextos } from "../../application/hooks/useEditarTextos";
import { activarEdicion, useModoEdicion } from "../../application/hooks/useModoEdicion";
import { buscarElementos, LUGARES, type Elemento, type Lugar } from "../../domain/models/textos";
import { ElementoEditable } from "./ElementoEditable";

type Aviso = { tipo: "success" | "error"; texto: string } | null;

const ANCHO_MUESTRA: Partial<Record<Lugar, number>> = { inicio: 170, charlas: 260 };

/** Configuración › Textos. */
export function TextosView() {
  const t = useEditarTextos();
  const [lugar, setLugar] = useState<Lugar>("inicio");
  const [buscado, setBuscado] = useState("");
  const [aviso, setAviso] = useState<Aviso>(null);
  const { activo } = useModoEdicion();

  if (t.error)
    return (
      <Alert severity="error" action={<Button onClick={t.recargar}>Reintentar</Button>}>
        {t.error}
      </Alert>
    );
  if (t.cargando) return <Skeleton variant="rounded" height={480} />;

  const alGuardar = async () => {
    const fallo = await t.guardar();
    setAviso(
      fallo
        ? { tipo: "error", texto: fallo }
        : { tipo: "success", texto: "Guardado. Los demás lo ven cuando vuelvan a entrar a esa pantalla." },
    );
  };

  const muestra = (e: Elemento) => {
    if (lugar !== "inicio" && lugar !== "charlas") return undefined;
    const textos = { titulo: t.vista(e.titulo), detalle: e.detalle && t.vista(e.detalle) };
    if (lugar === "charlas")
      return (
        <TarjetaDeTipo
          titulo={textos.titulo}
          texto={textos.detalle}
          cifra="1 de 2"
          detalle="charlas dadas en el mes"
          principal={e.id === "pgr"}
        />
      );
    const servicio = SERVICIOS.find((s) => s.id === e.id);
    return servicio && <BurbujaServicio {...textos} icono={servicio.icon} color={servicio.color} />;
  };

  const elementos = buscarElementos(lugar, buscado, t.vista);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
      {!activo && (
        <Alert
          severity="info"
          action={
            <Button type="button" size="small" startIcon={<Edit />} onClick={() => activarEdicion(true)}>
              Editar con el lápiz
            </Button>
          }
        >
          También puede cambiarlos en su propia pantalla: aparece un lápiz junto a cada uno. Está en su menú de usuario,
          «Editar textos».
        </Alert>
      )}
      <Tabs value={lugar} onChange={(_, v: Lugar) => setLugar(v)} variant="scrollable" allowScrollButtonsMobile>
        {LUGARES.map((l) => (
          <Tab key={l.id} value={l.id} label={l.nombre} sx={{ textTransform: "none" }} />
        ))}
      </Tabs>
      <TextField
        label="Buscar un texto"
        size="small"
        value={buscado}
        onChange={(e) => setBuscado(e.target.value)}
        sx={{ maxWidth: 420 }}
      />
      {elementos.length === 0 && (
        <Typography color="text.secondary">No hay ninguno con esas palabras aquí. Pruebe en otra pestaña.</Typography>
      )}

      <Box
        sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "minmax(0, 1fr)", lg: "repeat(2, minmax(0, 1fr))" } }}
      >
        {elementos.map((e) => (
          <ElementoEditable
            key={e.titulo}
            elemento={e}
            muestra={muestra(e)}
            anchoMuestra={ANCHO_MUESTRA[lugar]}
            valor={t.valor}
            historial={t.historial}
            onCambiar={t.cambiar}
          />
        ))}
      </Box>

      {t.pendientes > 0 && (
        <StickyBar>
          <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5, px: 2 }}>
            <Typography sx={{ flex: "1 1 120px" }}>
              {t.pendientes === 1 ? "1 texto sin guardar" : `${t.pendientes} textos sin guardar`}
            </Typography>
            <Button type="button" onClick={t.deshacer} disabled={t.guardando}>
              Deshacer
            </Button>
            <Button type="button" variant="contained" onClick={alGuardar} loading={t.guardando}>
              Guardar
            </Button>
          </Box>
        </StickyBar>
      )}

      <Snackbar
        open={aviso !== null}
        autoHideDuration={6000}
        onClose={() => setAviso(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        {aviso ? (
          <Alert severity={aviso.tipo} onClose={() => setAviso(null)} variant="filled">
            {aviso.texto}
          </Alert>
        ) : undefined}
      </Snackbar>
    </Box>
  );
}
