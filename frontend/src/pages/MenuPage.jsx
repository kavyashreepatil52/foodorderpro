import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Box, Button, Card, CardActions, CardContent, Chip, CircularProgress, Container, Grid, Tab, Tabs, Typography } from "@mui/material";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import { fetchMenu } from "../store/menuSlice";
import { addToCart } from "../store/cartSlice";

export default function MenuPage() {
  const dispatch = useDispatch();
  const { items, categories, loading } = useSelector((s) => s.menu);
  const cart = useSelector((s) => s.cart.lines);
  const [cat, setCat] = useState("all");

  useEffect(() => { dispatch(fetchMenu()); }, [dispatch]);
  const shown = cat === "all" ? items : items.filter((i) => i.category === cat);

  return (
    <Container sx={{ py: 3 }}>
      <Typography variant="h4" gutterBottom>Our Menu</Typography>
      <Tabs value={cat} onChange={(_, v) => setCat(v)} variant="scrollable" sx={{ mb: 2 }}>
        <Tab label="All" value="all" />
        {categories.map((c) => <Tab key={c.id} label={c.name} value={c.id} />)}
      </Tabs>
      {loading && items.length === 0 && <Box sx={{ textAlign: "center", mt: 4 }}><CircularProgress /></Box>}
      <Grid container spacing={2}>
        {shown.map((item) => {
          const inCart = cart[item.id]?.quantity || 0;
          const out = item.stock === 0;
          return (
            <Grid item xs={12} sm={6} md={4} key={item.id}>
              <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="overline" color="text.secondary">{item.category_name}</Typography>
                  <Typography variant="h6">{item.name}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{item.description}</Typography>
                  <Typography variant="h6" color="primary">₹{Number(item.price).toFixed(2)}</Typography>
                  {out ? <Chip size="small" color="error" label="Sold out" /> : item.low_stock && <Chip size="small" color="warning" label={`Only ${item.stock} left`} />}
                </CardContent>
                <CardActions>
                  <Button startIcon={<AddShoppingCartIcon />} disabled={out || inCart >= item.stock} onClick={() => dispatch(addToCart(item))}>
                    Add{inCart ? ` (${inCart})` : ""}
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Container>
  );
}
