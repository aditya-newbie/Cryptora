import { createBrowserRouter, RouterProvider } from "react-router";

import RootLayout from "./routes/app/layouts/RootLayout";
import AppLayout from "./routes/app/layouts/AppLayout"
import Dashboard from "./routes/app/pages/Dashboard";
import MarketLayout from "./routes/app/layouts/MarketLayout";
import Market from "./routes/app/pages/Market";
import AssetDetails from "./routes/app/pages/AssetDetails";
import Trading from "./routes/app/pages/Trading";
import Portfolio from "./routes/app/pages/Portfolio";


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
          }
        ]
      },
    ]
  }
])

export default function AppRouter() {
  return <RouterProvider router={router} />;
}