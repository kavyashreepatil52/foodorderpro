import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Alert, Box, Button, Divider, Drawer, IconButton, List, ListItem, ListItemText, TextField, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import { addToCart, clearCart, decrement, selectCartTotal } from "../store/cartSlice";
import { placeOrder } from "../store/ordersSlice";
import { fetchMenu } from "../store/menuSlice";

export default function CartDrawer({ open, onClose }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const lines = useSelector((s) => Object.values(s.cart.lines));
  const total = useSelector(selectCartTotal);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const checkout = async () => {
    setBusy(true);
    setError("");
    const res = await dispatch(placeOrder({ notes, items: lines.map((l) => ({ menu_item: l.item.id, quantity: l.quantity })) }));
    setBusy(false);
    if (placeOrder.fulfilled.match(res)) {
      dispatch(clearCart());
      dispatch(fetchMenu());
      setNotes("");
      onClose();
      navigate("/orders");
    } else {
      setError(res.payload || "Could not place order");
    }
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: 360, p: 2 }}>
        <Typography variant="h6" gutterBottom>Your Cart</Typography>
        {lines.length === 0 && <Typography color="text.secondary">Your cart is empty.</Typography>}
        <List>
          {lines.map(({ item, quantity }) => (
            <ListItem key={item.id} disableGutters secondaryAction={
              <Box>
                <IconButton size="small" onClick={() => dispatch(decrement(item.id))}><RemoveIcon fontSize="small" /></IconButton>
                {quantity}
                <IconButton size="small" onClick={() => dispatch(addToCart(item))} disabled={quantity >= item.stock}><AddIcon fontSize="small" /></IconButton>
              </Box>
            }>
              <ListItemText primary={item.name} secondary={`₹${(item.price * quantity).toFixed(2)}`} sx={{ pr: 12 }} />
            </ListItem>
          ))}
        </List>
        {lines.length > 0 && (
          <>
            <Divider sx={{ my: 1 }} />
            <TextField fullWidth size="small" label="Special instructions (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} inputProps={{ maxLength: 300 }} sx={{ mb: 2 }} />
            <Typography variant="h6">Total: ₹{total.toFixed(2)}</Typography>
            {error && <Alert severity="error" sx={{ my: 1 }}>{error}</Alert>}
            <Button fullWidth variant="contained" sx={{ mt: 1 }} disabled={busy} onClick={checkout}>{busy ? "Placing..." : "Place Order"}</Button>
          </>
        )}
      </Box>
    </Drawer>
  );
}
