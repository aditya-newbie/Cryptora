import { createBrowserRouter, RouterProvider } from "react-router";

import RootLayout from "./routes/layouts/RootLayout";
import AppLayout from "./routes/layouts/AppLayout"
import Dashboard from "./routes/pages/Dashboard";
import MarketLayout from "./routes/layouts/MarketLayout";
import Market from "./routes/pages/Market";
import AssetDetails from "./routes/pages/AssetDetails";
import Trading from "./routes/pages/Trading";
import Portfolio from "./routes/pages/Portfolio";
import Watchlist from "./routes/pages/Watchlist";


const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      {
        Component: AppLayout,
        children: [
          {
            index: true,
            Component: Dashboard,
          },
          {
            path: "/market",
            Component: MarketLayout,
            children: [
              {
                index: true,
                Component: Market,
              },
              {
                path: "/market/:coinId",
                Component: AssetDetails,
              },
            ]
          },
          {
            path: "/trade",
            Component: Trading,
          },
          {
            path: "/portfolio",
            Component: Portfolio,
          },
          {
            path: "/watchlist",
            Component: Watchlist,
          },
        ]
      },
    ]
  }
])

export default function AppRouter() {
  return <RouterProvider router={router} />;
}