import { useCallback, useEffect, useState } from "react";
import {
  Alert, Box, Button, Card, CardContent, Chip, Container, Grid, Paper, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import api, { errorText } from "../api";

const iso = (d) => d.toISOString().slice(0, 10);
const today = new Date();
const monthAgo = new Date(Date.now() - 29 * 864e5);

function Bars({ data, label, value, color = "primary.main", format = (v) => v }) {
  const max = Math.max(1, ...data.map((d) => Number(d[value])));
  if (data.length === 0) return <Typography color="text.secondary" variant="body2">No data for this period.</Typography>;
  return (
    <Box sx={{ display: "flex", alignItems: "flex-end", gap: 0.5, height: 160, overflowX: "auto", pt: 2 }}>
      {data.map((d) => (
        <Box key={d[label]} sx={{ textAlign: "center", minWidth: 28 }} title={`${d[label]}: ${format(d[value])}`}>
          <Typography variant="caption" sx={{ fontSize: 9 }}>{format(d[value])}</Typography>
          <Box sx={{ bgcolor: color, height: `${(Number(d[value]) / max) * 110}px`, minHeight: 2, borderRadius: "3px 3px 0 0" }} />
          <Typography variant="caption" sx={{ fontSize: 9 }}>{String(d[label]).slice(-5)}</Typography>
        </Box>
      ))}
    </Box>
  );
}

export default function Reports() {
  const [range, setRange] = useState({ start: iso(monthAgo), end: iso(today) });
  const [sales, setSales] = useState(null);
  const [inv, setInv] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [s, i] = await Promise.all([api.get("/reports/sales/", { params: range }), api.get("/reports/inventory/")]);
      setSales(s.data); setInv(i.data); setError("");
    } catch (e) { setError(errorText(e)); }
  }, [range]);

  useEffect(() => { load(); }, [load]);

  const exportCsv = async () => {
    const { data } = await api.get("/reports/sales/", { params: { ...range, export: "csv" }, responseType: "blob" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(data);
    a.download = `sales_${range.start}_${range.end}.csv`;
    a.click();
  };

  const stat = (title, val) => (
    <Grid item xs={12} sm={4}><Card><CardContent><Typography color="text.secondary" variant="body2">{title}</Typography><Typography variant="h5">{val}</Typography></CardContent></Card></Grid>
  );

  return (
    <Container sx={{ py: 3 }}>
      <Typography variant="h4" gutterBottom>Sales & Inventory Reports</Typography>
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }}>
        <TextField size="small" type="date" label="From" InputLabelProps={{ shrink: true }} value={range.start} onChange={(e) => setRange({ ...range, start: e.target.value })} />
        <TextField size="small" type="date" label="To" InputLabelProps={{ shrink: true }} value={range.end} onChange={(e) => setRange({ ...range, end: e.target.value })} />
        <Button variant="outlined" startIcon={<DownloadIcon />} onClick={exportCsv}>Export CSV</Button>
      </Box>
      {error && <Alert severity="error">{error}</Alert>}
      {sales && (
        <>
          <Grid container spacing={2} sx={{ mb: 2 }}>
            {stat("Revenue", `₹${Number(sales.total_revenue).toLocaleString("en-IN")}`)}
            {stat("Orders", sales.total_orders)}
            {stat("Average order value", `₹${Number(sales.average_order_value).toFixed(2)}`)}
          </Grid>
          <Grid container spacing={2}>
            <Grid item xs={12}><Paper sx={{ p: 2 }}><Typography variant="h6">Daily revenue (₹)</Typography><Bars data={sales.daily} label="day" value="revenue" format={(v) => Math.round(v)} /></Paper></Grid>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6">Peak hours (orders)</Typography>
                <Bars data={sales.peak_hours.map((h) => ({ ...h, hour: `${String(h.hour).padStart(2, "0")}:00` }))} label="hour" value="orders" color="secondary.main" />
              </Paper>
            </Grid>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6">Top selling items</Typography>
                <Table size="small"><TableHead><TableRow><TableCell>Item</TableCell><TableCell align="right">Qty</TableCell><TableCell align="right">Revenue</TableCell></TableRow></TableHead>
                  <TableBody>{sales.top_items.map((t) => <TableRow key={t.name}><TableCell>{t.name}</TableCell><TableCell align="right">{t.quantity}</TableCell><TableCell align="right">₹{Number(t.revenue).toFixed(2)}</TableCell></TableRow>)}</TableBody>
                </Table>
              </Paper>
            </Grid>
          </Grid>
        </>
      )}
      {inv && (
        <Paper sx={{ p: 2, mt: 2 }}>
          <Typography variant="h6">Inventory <Chip size="small" color="warning" label={`${inv.low_stock} low`} sx={{ ml: 1 }} /> <Chip size="small" color="error" label={`${inv.out_of_stock} out`} sx={{ ml: 0.5 }} /></Typography>
          <Box sx={{ overflowX: "auto" }}>
            <Table size="small"><TableHead><TableRow><TableCell>Item</TableCell><TableCell>Category</TableCell><TableCell align="right">Stock</TableCell><TableCell>Status</TableCell></TableRow></TableHead>
              <TableBody>
                {inv.items.map((i) => (
                  <TableRow key={i.id} sx={i.status !== "ok" ? { bgcolor: i.status === "out" ? "#ffebee" : "#fff8e1" } : {}}>
                    <TableCell>{i.name}</TableCell><TableCell>{i.category}</TableCell><TableCell align="right">{i.stock}</TableCell>
                    <TableCell><Chip size="small" label={i.status} color={i.status === "out" ? "error" : i.status === "low" ? "warning" : "success"} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Paper>
      )}
    </Container>
  );
}
