import { AppDataSync } from "@/components/AppDataSync";
import { Outlet } from "react-router";


export default function RootLayout() {

  return (<>
    <AppDataSync />
    <Outlet />
  </>)
}