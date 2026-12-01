import { useEffect, useState } from "react";
import { Alert, Container, MenuItem, Paper, Select, Switch, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import api, { errorText } from "../api";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const load = () => api.get("/auth/users/").then((r) => setUsers(r.data)).catch((e) => setError(errorText(e)));
  useEffect(() => { load(); }, []);

  const patch = async (id, body) => {
    try { await api.patch(`/auth/users/${id}/`, body); load(); } catch (e) { setError(errorText(e)); }
  };

  return (
    <Container sx={{ py: 3 }}>
      <Typography variant="h4" gutterBottom>User & Role Management</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Paper sx={{ overflowX: "auto" }}>
        <Table size="small">
          <TableHead><TableRow><TableCell>Username</TableCell><TableCell>Email</TableCell><TableCell>Role</TableCell><TableCell>Active</TableCell></TableRow></TableHead>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell>{u.username}</TableCell><TableCell>{u.email}</TableCell>
                <TableCell>
                  <Select size="small" value={u.role} onChange={(e) => patch(u.id, { role: e.target.value })}>
                    <MenuItem value="customer">Customer</MenuItem><MenuItem value="kitchen">Kitchen</MenuItem><MenuItem value="admin">Admin</MenuItem>
                  </Select>
                </TableCell>
                <TableCell><Switch checked={u.is_active} onChange={(e) => patch(u.id, { is_active: e.target.checked })} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Container>
  );
}
