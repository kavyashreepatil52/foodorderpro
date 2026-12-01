import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Alert, Box, Button, Container, Link, Paper, TextField, Typography } from "@mui/material";
import { register } from "../store/authSlice";

export default function Register() {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ username: "", email: "", first_name: "", phone: "", password: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <Container maxWidth="xs" sx={{ mt: 6 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom>Create your account</Typography>
        <Box component="form" onSubmit={(e) => { e.preventDefault(); dispatch(register(form)); }}>
          <TextField fullWidth margin="dense" label="Full name" value={form.first_name} onChange={set("first_name")} />
          <TextField fullWidth margin="dense" label="Username" value={form.username} onChange={set("username")} required />
          <TextField fullWidth margin="dense" label="Email" type="email" value={form.email} onChange={set("email")} required />
          <TextField fullWidth margin="dense" label="Phone" value={form.phone} onChange={set("phone")} />
          <TextField fullWidth margin="dense" label="Password (min 8 chars)" type="password" value={form.password} onChange={set("password")} required />
          {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
          <Button type="submit" fullWidth variant="contained" sx={{ mt: 2 }} disabled={loading}>{loading ? "Creating..." : "Register"}</Button>
        </Box>
        <Typography variant="body2" sx={{ mt: 2 }}>Already registered? <Link component={RouterLink} to="/login">Login</Link></Typography>
      </Paper>
    </Container>
  );
}
