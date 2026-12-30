"use client";

import React, { useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Alert,
  Box,
  Button as BotonEnlace,
  Card,
  CardActionArea,
  Container,
  IconButton,
  Paper,
  Skeleton,
  Snackbar,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { ArrowBack, OpenInNew, PictureAsPdf } from "@mui/icons-material";
import Link from "next/link";
import { Button } from "@/components/ui/buttons/Button";
import { useConfirmar } from "@/components/ui/feedback/Confirmacion";
import { useMaterial } from "../../application/hooks/useMaterial";
import { usePuedeGestionarCharlas } from "../../application/hooks/usePuedeGestionarCharlas";
import { pesoLegible, type Charla, type TipoConCatalogo } from "../../domain/models/charla";
import { AgregarCharlaDialog } from "./AgregarCharlaDialog";
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";

/** Las charlas del PGR y las hojas HSDMS, con su PDF o el enlace a donde está. */
export function MaterialView() {
  const router = useRouter();
  const gestiona = usePuedeGestionarCharlas();
  const tipo: TipoConCatalogo = useSearchParams().get("tipo") === "hsdms" ? "hsdms" : "pgr";

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 2, md: 3 } }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap", mb: 3 }}>
        <IconButton component={Link} href="/dashboard/charlas/configuracion" aria-label="Volver a Configurar">
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" component="h1" sx={{ flex: 1 }}>
          <TextoEditable clave="pagina.charlas-material.titulo" />
        </Typography>
        <ToggleButtonGroup
          exclusive
          color="primary"
          value={tipo}
          onChange={(_, v: TipoConCatalogo | null) => v && router.replace(`/dashboard/charlas/material?tipo=${v}`)}
          aria-label="Tipo de charla"
        >
          <ToggleButton value="pgr" sx={{ px: 3 }}>
            PGR
          </ToggleButton>
          <ToggleButton value="hsdms" sx={{ px: 3 }}>
            HSDMS
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>
      {gestiona ? (
        <Contenido key={tipo} tipo={tipo} />
      ) : (
        <Alert severity="info">El material lo carga un administrador o el superintendente.</Alert>
      )}
    </Container>
  );
}

function Contenido({ tipo }: { tipo: TipoConCatalogo }) {
  const material = useMaterial(tipo);
  const confirmar = useConfirmar();
  const [elegidaId, setElegidaId] = useState<string | null>(null);
  const [agregando, setAgregando] = useState(false);
  const [aviso, setAviso] = useState<{ tipo: "success" | "error"; texto: string } | null>(null);

  if (material.cargando) return <Skeleton variant="rounded" height={420} />;
  if (material.error)
    return (
      <Alert severity="error" action={<Button onClick={material.recargar}>Reintentar</Button>}>
        {material.error}
      </Alert>
    );

  const elegida = material.charlas.find((c) => c._id === elegidaId) ?? material.charlas[0];
  const avisar = (fallo: string | null, bien: string) =>
    setAviso(fallo ? { tipo: "error", texto: fallo } : { tipo: "success", texto: bien });

  const quitar = async (c: Charla) => {
    const ok = await confirmar({
      titulo: `Quitar «${c.titulo}»`,
      mensaje: "Ya no se podrá elegir. Las listas que se hicieron con ella no cambian.",
      textoConfirmar: "Quitar",
      peligro: true,
    });
    if (ok) avisar(await material.quitar(c._id), "Se quitó de la lista.");
  };

  return (
    <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { xs: "1fr", md: "400px 1fr" }, alignItems: "start" }}>
      <Paper sx={{ p: 2, display: "flex", flexDirection: "column", gap: 1.25 }}>
        {material.charlas.length === 0 && (
          <Typography color="text.secondary" sx={{ p: 1 }}>
            {tipo === "pgr" ? "Todavía no hay charlas del PGR." : "Todavía no hay hojas de seguridad."}
          </Typography>
        )}
        {material.charlas.map((c) => (
          <Card key={c._id} variant="outlined" sx={{ boxShadow: "none" }}>
            <CardActionArea
              onClick={() => setElegidaId(c._id)}
              aria-pressed={c._id === elegida?._id}
              sx={{
                p: 2,
                display: "flex",
                gap: 1.5,
                justifyContent: "flex-start",
                bgcolor: c._id === elegida?._id ? "action.selected" : undefined,
              }}
            >
              <Typography fontWeight={700} sx={{ flex: 1 }}>
                {c.titulo}
              </Typography>
              <Typography variant="body2" fontWeight={600} color={c.material ? "text.secondary" : "warning.main"}>
                {c.material ? (c.material.modo === "archivo" ? "Archivo" : "Enlace") : "Falta cargar"}
              </Typography>
            </CardActionArea>
          </Card>
        ))}
        <Button type="button" variant="outlined" onClick={() => setAgregando(true)}>
          {tipo === "pgr" ? "Agregar una charla del PGR" : "Agregar una hoja"}
        </Button>
      </Paper>

      {elegida && (
        <EditorMaterial
          key={elegida._id}
          charla={elegida}
          ocupado={material.ocupado}
          direccion={material.direccion(elegida.codigo)}
          urlDelQr={material.urlDelQr(elegida._id)}
          onArchivo={async (f) => avisar(await material.subirArchivo(elegida, f), "Archivo guardado.")}
          onEnlace={async (url) => avisar(await material.guardarEnlace(elegida, url), "Enlace guardado.")}
          onQuitar={() => quitar(elegida)}
        />
      )}

      {agregando && (
        <AgregarCharlaDialog
          tipo={tipo}
          ocupado={material.ocupado}
          onAgregar={material.agregar}
          onCerrar={() => setAgregando(false)}
        />
      )}
      <Snackbar open={aviso !== null} autoHideDuration={5000} onClose={() => setAviso(null)}>
        {aviso ? (
          <Alert severity={aviso.tipo} variant="filled" onClose={() => setAviso(null)}>
            {aviso.texto}
          </Alert>
        ) : undefined}
      </Snackbar>
    </Box>
  );
}

function EditorMaterial({
  charla,
  ocupado,
  direccion,
  urlDelQr,
  onArchivo,
  onEnlace,
  onQuitar,
}: {
  charla: Charla;
  ocupado: boolean;
  direccion: string;
  urlDelQr: string;
  onArchivo: (archivo: File) => void;
  onEnlace: (url: string) => void;
  onQuitar: () => void;
}) {
  const { material } = charla;
  const [modo, setModo] = useState<"archivo" | "enlace">(material?.modo ?? "archivo");
  const [enlace, setEnlace] = useState(material?.modo === "enlace" ? material.url : "");
  const entrada = useRef<HTMLInputElement>(null);
  const archivo = material?.modo === "archivo" ? material : null;
  const enlaceBien = /^https:\/\/[^\s/]+\.[^\s]+$/i.test(enlace.trim());

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 }, display: "flex", flexDirection: "column", gap: 2.5 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h5" component="h2">
            {charla.titulo}
          </Typography>
          {charla.detalle && <Typography color="text.secondary">{charla.detalle}</Typography>}
        </Box>
        <Button type="button" color="error" onClick={onQuitar} disabled={ocupado}>
          Quitar
        </Button>
      </Box>

      <Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
        {(
          [
            ["archivo", "Subir el archivo", "Se guarda en el sistema y se abre sin cuenta."],
            ["enlace", "Pegar un enlace", "Lleva a donde ya está el PDF, como SharePoint."],
          ] as const
        ).map(([valor, titulo, texto]) => (
          <Card
            key={valor}
            variant="outlined"
            sx={{ boxShadow: "none", border: "2px solid", borderColor: modo === valor ? "primary.main" : "divider" }}
          >
            <CardActionArea onClick={() => setModo(valor)} aria-pressed={modo === valor} sx={{ p: 2, height: "100%" }}>
              <Typography fontWeight={700}>{titulo}</Typography>
              <Typography variant="body2" color="text.secondary">
                {texto}
              </Typography>
            </CardActionArea>
          </Card>
        ))}
      </Box>

      {modo === "archivo" ? (
        <Box
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files[0];
            if (f && !ocupado) onArchivo(f);
          }}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            flexWrap: "wrap",
            p: 2.5,
            border: "2px dashed",
            borderColor: "secondary.main",
            borderRadius: "12px",
            bgcolor: "action.hover",
          }}
        >
          <PictureAsPdf color="error" fontSize="large" />
          <Box sx={{ flex: 1, minWidth: 180 }}>
            <Typography fontWeight={700} sx={{ wordBreak: "break-word" }}>
              {archivo ? (archivo.nombre ?? "PDF cargado") : "Arrastre aquí el PDF"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {archivo?.peso ? pesoLegible(archivo.peso) : "Hasta 10 MB"}
            </Typography>
          </Box>
          <input
            ref={entrada}
            type="file"
            accept="application/pdf"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              // Se limpia para poder elegir el mismo archivo otra vez.
              e.target.value = "";
              if (f) onArchivo(f);
            }}
          />
          <Button
            type="button"
            variant={archivo ? "outlined" : "contained"}
            loading={ocupado}
            onClick={() => entrada.current?.click()}
          >
            {ocupado ? "Subiendo…" : archivo ? "Cambiar" : "Elegir archivo"}
          </Button>
        </Box>
      ) : (
        <Box>
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center" }}>
            <TextField
              label="Enlace del PDF"
              placeholder="https://"
              value={enlace}
              onChange={(e) => setEnlace(e.target.value)}
              error={enlace.trim() !== "" && !enlaceBien}
              helperText={enlace.trim() !== "" && !enlaceBien ? "Pegue la dirección completa, con https://" : undefined}
              sx={{ flex: 1, minWidth: 260 }}
            />
            <BotonEnlace
              variant="outlined"
              component="a"
              href={enlaceBien ? enlace.trim() : undefined}
              target="_blank"
              rel="noopener noreferrer"
              disabled={!enlaceBien}
              startIcon={<OpenInNew />}
            >
              Abrir y probar
            </BotonEnlace>
            <Button
              type="button"
              variant="contained"
              disabled={!enlaceBien || enlace.trim() === material?.url}
              loading={ocupado}
              onClick={() => onEnlace(enlace)}
            >
              Guardar enlace
            </Button>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Pruébelo desde un celular. Si pide iniciar sesión, quienes no tengan cuenta no podrán verlo: en ese caso
            conviene subir el archivo.
          </Typography>
        </Box>
      )}

      {material && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2.5,
            flexWrap: "wrap",
            pt: 2.5,
            borderTop: "1px solid",
            borderColor: "divider",
          }}
        >
          <Box
            component="img"
            src={urlDelQr}
            alt={`QR de ${charla.titulo}`}
            sx={{ width: 128, height: 128, borderRadius: "8px" }}
          />
          <Box sx={{ flex: 1, minWidth: 220 }}>
            <Typography fontWeight={700}>El QR es el mismo con las dos opciones.</Typography>
            <Typography variant="body2" color="text.secondary">
              Si después cambia el archivo o el enlace, no hay que imprimirlo de nuevo.
            </Typography>
          </Box>
          <BotonEnlace component="a" href={direccion} target="_blank" rel="noopener noreferrer">
            Ver el material
          </BotonEnlace>
          <BotonEnlace component="a" href={urlDelQr} download={`QR ${charla.titulo}.png`} variant="outlined">
            Descargar el QR
          </BotonEnlace>
        </Box>
      )}
    </Paper>
  );
}
