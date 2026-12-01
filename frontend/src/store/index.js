import { configureStore } from "@reduxjs/toolkit";
import auth from "./authSlice";
import cart from "./cartSlice";
import menu from "./menuSlice";
import orders from "./ordersSlice";
import notifications from "./notificationsSlice";

export const store = configureStore({ reducer: { auth, cart, menu, orders, notifications } });
