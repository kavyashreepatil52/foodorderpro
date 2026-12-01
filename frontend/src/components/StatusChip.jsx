import { Chip } from "@mui/material";

const colors = { placed: "info", preparing: "warning", ready: "success", delivered: "default", cancelled: "error" };
export default function StatusChip({ status, label }) {
  return <Chip size="small" color={colors[status] || "default"} label={label || status} />;
}
