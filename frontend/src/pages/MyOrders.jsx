import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Box, Button, Card, CardContent, Container, Step, StepLabel, Stepper, Typography } from "@mui/material";
import { cancelOrder, fetchOrders } from "../store/ordersSlice";
import StatusChip from "../components/StatusChip";

const steps = ["placed", "preparing", "ready", "delivered"];

export default function MyOrders() {
  const dispatch = useDispatch();
  const orders = useSelector((s) => s.orders.list);

  useEffect(() => {
    dispatch(fetchOrders());
    const t = setInterval(() => dispatch(fetchOrders()), 6000); // live order tracking
    return () => clearInterval(t);
  }, [dispatch]);

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Typography variant="h4" gutterBottom>My Orders</Typography>
      {orders.length === 0 && <Typography color="text.secondary">You haven't placed any orders yet.</Typography>}
      {orders.map((o) => (
        <Card key={o.id} sx={{ mb: 2 }}>
          <CardContent>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
              <Typography variant="h6">Order #{o.id}</Typography>
              <StatusChip status={o.status} label={o.status_display} />
            </Box>
            <Typography variant="caption" color="text.secondary">{new Date(o.created_at).toLocaleString()}</Typography>
            {o.status !== "cancelled" && (
              <Stepper activeStep={steps.indexOf(o.status)} alternativeLabel sx={{ my: 2 }}>
                {steps.map((s) => <Step key={s}><StepLabel>{s[0].toUpperCase() + s.slice(1)}</StepLabel></Step>)}
              </Stepper>
            )}
            {o.items.map((i) => (
              <Typography key={i.id} variant="body2">{i.quantity} × {i.name} — ₹{Number(i.subtotal).toFixed(2)}</Typography>
            ))}
            {o.notes && <Typography variant="body2" sx={{ mt: 1 }} color="text.secondary">Note: {o.notes}</Typography>}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 1 }}>
              <Typography variant="subtitle1" fontWeight={700}>Total ₹{Number(o.total).toFixed(2)}</Typography>
              {o.status === "placed" && <Button color="error" size="small" onClick={() => dispatch(cancelOrder(o.id))}>Cancel order</Button>}
            </Box>
          </CardContent>
        </Card>
      ))}
    </Container>
  );
}
