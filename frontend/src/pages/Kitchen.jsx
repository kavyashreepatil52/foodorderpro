import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Alert, Box, Button, Card, CardContent, Container, Grid, Typography } from "@mui/material";
import { fetchOrders, updateStatus } from "../store/ordersSlice";

const columns = [
  { status: "placed", title: "New Orders", next: "preparing", action: "Start preparing" },
  { status: "preparing", title: "Preparing", next: "ready", action: "Mark ready" },
  { status: "ready", title: "Ready for Pickup / Delivery", next: "delivered", action: "Mark delivered" },
];

export default function Kitchen() {
  const dispatch = useDispatch();
  const orders = useSelector((s) => s.orders.list);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = () => dispatch(fetchOrders("placed,preparing,ready"));
    load();
    const t = setInterval(load, 5000); // kitchen board refreshes every 5s
    return () => clearInterval(t);
  }, [dispatch]);

  const move = async (id, status) => {
    setError("");
    const res = await dispatch(updateStatus({ id, status }));
    if (updateStatus.rejected.match(res)) setError(res.payload || "Update failed");
  };

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Typography variant="h4" gutterBottom>Kitchen Board</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>{error}</Alert>}
      <Grid container spacing={2}>
        {columns.map((col) => {
          const list = orders.filter((o) => o.status === col.status).slice().reverse();
          return (
            <Grid item xs={12} md={4} key={col.status}>
              <Typography variant="h6" sx={{ mb: 1 }}>{col.title} ({list.length})</Typography>
              {list.length === 0 && <Typography color="text.secondary" variant="body2">Nothing here.</Typography>}
              {list.map((o) => (
                <Card key={o.id} sx={{ mb: 2 }}>
                  <CardContent>
                    <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                      <Typography fontWeight={700}>#{o.id} · {o.customer_name}</Typography>
                      <Typography variant="caption">{new Date(o.created_at).toLocaleTimeString()}</Typography>
                    </Box>
                    {o.items.map((i) => <Typography key={i.id} variant="body2">{i.quantity} × {i.name}</Typography>)}
                    {o.notes && <Alert severity="warning" sx={{ mt: 1, py: 0 }}>{o.notes}</Alert>}
                    <Box sx={{ mt: 1.5, display: "flex", gap: 1 }}>
                      <Button size="small" variant="contained" onClick={() => move(o.id, col.next)}>{col.action}</Button>
                      {col.status !== "ready" && <Button size="small" color="error" onClick={() => move(o.id, "cancelled")}>Cancel</Button>}
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Grid>
          );
        })}
      </Grid>
    </Container>
  );
}
