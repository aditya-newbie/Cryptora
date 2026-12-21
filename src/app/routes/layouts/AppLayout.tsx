import { Outlet } from "react-router"
import { Header } from "@/components/Header"
import { SettingsDialog } from "@/components/SettingsDialog"
import { useRef, useState } from "react"
import { useEventListener } from "@/hooks/useEventListener"

export default function AppLayout() {
  const [isSettingsOpen, setIsSettingOpen] = useState(false)
  const settingsRef = useRef<HTMLDivElement | null>(null)

  useEventListener("mousedown", (event) => {
    if (!isSettingsOpen) return;
    if (!settingsRef.current?.contains(event.target as Node)) {
      setIsSettingOpen(false)
    }
  })

  return (
    <>
      <Header setIsSettingsOpen={setIsSettingOpen} />
      <SettingsDialog isSettingsOpen={isSettingsOpen} setIsSettingsOpen={setIsSettingOpen} settingsRef={settingsRef} />
      <Outlet />
    </>
  )
}