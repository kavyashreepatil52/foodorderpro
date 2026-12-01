import { useEffect, useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  AppBar, Badge, Box, Button, IconButton, List, ListItem, ListItemText, Popover, Toolbar, Typography,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import { logout } from "../store/authSlice";
import { fetchNotifications, markAllRead } from "../store/notificationsSlice";
import { selectCartCount } from "../store/cartSlice";
import CartDrawer from "./CartDrawer";

const links = {
  customer: [["Menu", "/menu"], ["My Orders", "/orders"]],
  kitchen: [["Kitchen Board", "/kitchen"]],
  admin: [["Reports", "/reports"], ["Kitchen", "/kitchen"], ["Menu Admin", "/admin/menu"], ["Users", "/users"], ["Storefront", "/menu"]],
};

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);
  const notes = useSelector((s) => s.notifications.list);
  const cartCount = useSelector(selectCartCount);
  const [anchor, setAnchor] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const unread = notes.filter((n) => !n.is_read).length;

  // Near real-time notifications via polling
  useEffect(() => {
    if (!user) return;
    dispatch(fetchNotifications());
    const t = setInterval(() => dispatch(fetchNotifications()), 8000);
    return () => clearInterval(t);
  }, [user, dispatch]);

  return (
    <AppBar position="sticky" color="primary" elevation={1}>
      <Toolbar sx={{ gap: 1, flexWrap: "wrap" }}>
        <RestaurantIcon />
        <Typography variant="h6" component={RouterLink} to="/" sx={{ color: "inherit", textDecoration: "none", mr: 2, fontWeight: 700 }}>
          FoodOrderPro
        </Typography>
        {user && links[user.role].map(([label, to]) => (
          <Button key={to} color="inherit" component={RouterLink} to={to}>{label}</Button>
        ))}
        <Box sx={{ flexGrow: 1 }} />
        {user ? (
          <>
            {user.role === "customer" && (
              <IconButton color="inherit" onClick={() => setCartOpen(true)} aria-label="cart">
                <Badge badgeContent={cartCount} color="secondary"><ShoppingCartIcon /></Badge>
              </IconButton>
            )}
            <IconButton color="inherit" onClick={(e) => { setAnchor(e.currentTarget); dispatch(markAllRead()); }} aria-label="notifications">
              <Badge badgeContent={unread} color="secondary"><NotificationsIcon /></Badge>
            </IconButton>
            <Typography variant="body2" sx={{ mx: 1 }}>{user.username} ({user.role})</Typography>
            <Button color="inherit" variant="outlined" size="small" onClick={() => { dispatch(logout()); navigate("/login"); }}>Logout</Button>
          </>
        ) : (
          <>
            <Button color="inherit" component={RouterLink} to="/login">Login</Button>
            <Button color="inherit" component={RouterLink} to="/register">Register</Button>
          </>
        )}
      </Toolbar>
      <Popover open={Boolean(anchor)} anchorEl={anchor} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: "bottom", horizontal: "right" }} transformOrigin={{ vertical: "top", horizontal: "right" }}>
        <List sx={{ width: 340, maxHeight: 380, overflow: "auto" }}>
          {notes.length === 0 && <ListItem><ListItemText primary="No notifications yet" /></ListItem>}
          {notes.map((n) => (
            <ListItem key={n.id} divider>
              <ListItemText primary={n.message} secondary={new Date(n.created_at).toLocaleString()} primaryTypographyProps={{ fontWeight: n.is_read ? 400 : 700 }} />
            </ListItem>
          ))}
        </List>
      </Popover>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </AppBar>
  );
}
