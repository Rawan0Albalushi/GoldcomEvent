import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { KioskShell } from "./components/KioskShell";
import { LanguageProvider } from "./i18n/language";
import { KioskProvider } from "./kiosk/context";
import { HomePage } from "./pages/HomePage";
import { InvestPage } from "./pages/InvestPage";
import { JourneyPage } from "./pages/JourneyPage";
import { MazePage } from "./pages/MazePage";
import { ShariaPage } from "./pages/ShariaPage";
import {
  AdminShell,
  ContentPage,
  DashboardPage,
  GamePage,
  LoginPage,
  ParticipantsPage,
  PricesPage,
  SettingsPage,
} from "./pages/admin/AdminPages";

export default function App() {
  return (
    <LanguageProvider>
      <KioskProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<KioskShell />}>
              <Route index element={<HomePage />} />
              <Route path="maze" element={<MazePage />} />
              <Route path="journey" element={<JourneyPage />} />
              <Route path="invest" element={<InvestPage />} />
              <Route path="sharia" element={<ShariaPage />} />
            </Route>
            <Route path="admin/login" element={<LoginPage />} />
            <Route path="admin" element={<AdminShell />}>
              <Route index element={<DashboardPage />} />
              <Route path="participants" element={<ParticipantsPage />} />
              <Route path="game" element={<GamePage />} />
              <Route path="prices" element={<PricesPage />} />
              <Route path="content" element={<ContentPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </KioskProvider>
    </LanguageProvider>
  );
}
