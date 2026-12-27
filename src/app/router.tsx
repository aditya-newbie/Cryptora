import { createBrowserRouter, RouterProvider } from "react-router";
import { lazy } from "react"

const RootLayout = lazy(() => import("./routes/layouts/RootLayout"));
const AppLayout = lazy(() => import("./routes/layouts/AppLayout"));
const MarketLayout = lazy(() => import("./routes/layouts/MarketLayout"));

const Dashboard = lazy(() => import("./routes/pages/Dashboard"));
const Market = lazy(() => import("./routes/pages/Market"));
const AssetDetails = lazy(() => import("./routes/pages/AssetDetails"));
const Trading = lazy(() => import("./routes/pages/Trading"));
const Portfolio = lazy(() => import("./routes/pages/Portfolio"));
const Watchlist = lazy(() => import("./routes/pages/Watchlist"));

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