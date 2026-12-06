import { Outlet } from "react-router";
import { dbPromise, type Users } from "../../../../db";
import { useEffect } from "react";

const INITIAL_PAPER_BALANCE = 250000

export default function RootLayout() {

  useEffect(() => {
    async function initialiseUser() {
      const db = await dbPromise
      const existingUser = await db.get("users", "local-user")

      if (existingUser) return existingUser;

      const newUser: Users = {
        key: "local-user",
        theme: "dark",
        currency: "INR",
        paperCurrency: INITIAL_PAPER_BALANCE,

        trade: {
          selectedNetwork: "eth",
          selectedPool: "eth_0xe9c19e5bd10e5096519fe1d2a9d783f79b8211da",
        }
      }
      await db.add("users", newUser)

      return newUser;
    }

    initialiseUser();
  }, [])


  return <Outlet />
}