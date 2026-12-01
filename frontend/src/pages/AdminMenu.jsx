import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert, Box, Button, Chip, Container, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton,
  MenuItem, Paper, Switch, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { addCategory, deleteItem, fetchMenu, saveItem } from "../store/menuSlice";

const blank = { name: "", description: "", price: "", stock: 0, low_stock_threshold: 5, category: "", is_available: true };

export default function AdminMenu() {
  const dispatch = useDispatch();
  const { items, categories } = useSelector((s) => s.menu);
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [catName, setCatName] = useState("");

  useEffect(() => { dispatch(fetchMenu()); }, [dispatch]);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async () => {
    const res = await dispatch(saveItem(form));
    if (saveItem.rejected.match(res) || res.payload) setError(res.payload || "Save failed");
    else { setForm(null); setError(""); }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this item?")) return;
    const res = await dispatch(deleteItem(id));
    if (res.payload) setError(res.payload);
  };

  return (
    <Container sx={{ py: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 1, mb: 2 }}>
        <Typography variant="h4">Menu Management</Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <TextField size="small" label="New category" value={catName} onChange={(e) => setCatName(e.target.value)} />
          <Button variant="outlined" disabled={!catName.trim()} onClick={() => { dispatch(addCategory(catName.trim())); setCatName(""); }}>Add</Button>
          <Button variant="contained" disabled={categories.length === 0} onClick={() => setForm({ ...blank, category: categories[0]?.id })}>Add item</Button>
        </Box>
      </Box>
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>{error}</Alert>}
      <Paper sx={{ overflowX: "auto" }}>
        <Table size="small">
          <TableHead>
            <TableRow><TableCell>Name</TableCell><TableCell>Category</TableCell><TableCell align="right">Price</TableCell><TableCell align="right">Stock</TableCell><TableCell>Status</TableCell><TableCell /></TableRow>
          </TableHead>
          <TableBody>
            {items.map((i) => (
              <TableRow key={i.id} hover>
                <TableCell>{i.name}</TableCell>
                <TableCell>{i.category_name}</TableCell>
                <TableCell align="right">₹{Number(i.price).toFixed(2)}</TableCell>
                <TableCell align="right">{i.stock}</TableCell>
                <TableCell>
                  {!i.is_available ? <Chip size="small" label="Hidden" /> : i.stock === 0 ? <Chip size="small" color="error" label="Out" /> : i.low_stock ? <Chip size="small" color="warning" label="Low" /> : <Chip size="small" color="success" label="Live" />}
                </TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => setForm(i)}><EditIcon fontSize="small" /></IconButton>
                  <IconButton size="small" color="error" onClick={() => remove(i.id)}><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={Boolean(form)} onClose={() => setForm(null)} fullWidth maxWidth="sm">
        <DialogTitle>{form?.id ? "Edit item" : "Add item"}</DialogTitle>
        {form && (
          <DialogContent>
            <TextField fullWidth margin="dense" label="Name" value={form.name} onChange={set("name")} required />
            <TextField fullWidth margin="dense" label="Description" value={form.description} onChange={set("description")} multiline />
            <TextField select fullWidth margin="dense" label="Category" value={form.category} onChange={set("category")}>
              {categories.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
            </TextField>
            <Box sx={{ display: "flex", gap: 1 }}>
              <TextField margin="dense" label="Price (₹)" type="number" value={form.price} onChange={set("price")} />
              <TextField margin="dense" label="Stock" type="number" value={form.stock} onChange={set("stock")} />
              <TextField margin="dense" label="Low-stock alert at" type="number" value={form.low_stock_threshold} onChange={set("low_stock_threshold")} />
            </Box>
            <FormControlLabel control={<Switch checked={form.is_available} onChange={set("is_available")} />} label="Visible on menu" />
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={() => setForm(null)}>Cancel</Button>
          <Button variant="contained" onClick={submit}>Save</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
