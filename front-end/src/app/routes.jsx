import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { Home } from "./components/Home";
import { Products } from "./components/Products";
import { ProductDetail } from "./components/ProductDetail";
import { Cart } from "./components/Cart";
import { Checkout } from "./components/Checkout";
import { Account } from "./components/Account";
import { SignIn } from "./components/SignIn";
import { SignUp } from "./components/SignUp";
import { NotFound } from "./components/NotFound";
import { AddSupply } from "./components/AddSupply";
import { ForgotPassword } from "./components/ForgotPassword";
import { AdminOrders } from "./components/AdminOrders";
import { ResetPassword } from "./components/ResetPassword";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: "products", Component: Products },
      { path: "products/:id", Component: ProductDetail },
      { path: "cart", Component: Cart },
      { path: "checkout", Component: Checkout },
      { path: "account", Component: Account },
      { path: "signin", Component: SignIn },
      { path: "signup", Component: SignUp },
      { path: "admin/supply", Component: AddSupply },
      { path: "admin/orders", Component: AdminOrders },
      { path: "forgot-password", Component: ForgotPassword },
      { path: "reset-password", Component: ResetPassword },
      { path: "*", Component: NotFound },
    ],
  },
]);
