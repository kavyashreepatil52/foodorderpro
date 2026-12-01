import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Alert, Box, Button, Container, Link, Paper, TextField, Typography } from "@mui/material";
import { login } from "../store/authSlice";

export default function Login() {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ username: "", password: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <Container maxWidth="xs" sx={{ mt: 8 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom>Sign in to FoodOrderPro</Typography>
        <Box component="form" onSubmit={(e) => { e.preventDefault(); dispatch(login(form)); }}>
          <TextField fullWidth margin="normal" label="Username" value={form.username} onChange={set("username")} autoFocus required />
          <TextField fullWidth margin="normal" label="Password" type="password" value={form.password} onChange={set("password")} required />
          {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
          <Button type="submit" fullWidth variant="contained" sx={{ mt: 2 }} disabled={loading}>{loading ? "Signing in..." : "Login"}</Button>
        </Box>
        <Typography variant="body2" sx={{ mt: 2 }}>New here? <Link component={RouterLink} to="/register">Create an account</Link></Typography>
        <Alert severity="info" sx={{ mt: 2 }}>
          Demo logins — admin / Admin@12345 · kitchen / Kitchen@12345 · customer / Customer@12345
        </Alert>
      </Paper>
    </Container>
  );
}
