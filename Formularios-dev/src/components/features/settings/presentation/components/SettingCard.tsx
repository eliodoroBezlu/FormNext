import StyledCard from "@/components/ui/cards/StyledCard";
import React from "react";
import SettingCardHeader from "./SettingCardHeader";
import SettingCardContent from "./SettingCardContent";
import { Box } from "@mui/material";
import type { IdDeTarjeta } from "@/components/features/textos/domain/models/textos";
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";

export interface SettingCardData {
  id: string;
  /** Su parte en las claves `configuracion.<texto>.titulo` y `.detalle`. */
  texto: IdDeTarjeta;
  icon: React.ElementType;
  color: string;
  items: string[];
}

interface SettingCardProps {
  setting: SettingCardData;
  onClick?: (settingId: string) => void;
}

const SettingCard: React.FC<SettingCardProps> = ({ setting, onClick }) => (
  <StyledCard
    onClick={() => onClick?.(setting.id)}
    sx={{
      borderLeft: `5px solid ${setting.color}`,
      height: "100%",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      transition: "all 0.2s ease-in-out",
      "&:hover": {
        borderLeftColor: "primary.main",
      },
    }}
  >
    <Box>
      <SettingCardHeader
        title={<TextoEditable clave={`configuracion.${setting.texto}.titulo`} />}
        description={<TextoEditable clave={`configuracion.${setting.texto}.detalle`} />}
        icon={setting.icon}
        color={setting.color}
      />
      <SettingCardContent items={setting.items} color={setting.color} />
    </Box>
  </StyledCard>
);

export default SettingCard;
