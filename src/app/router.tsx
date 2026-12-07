import { createBrowserRouter } from "react-router-dom";
import App from "../App";
import { HorseListPage } from "../pages/horses/HorseListPage";
import { HorseRegistPage } from "../pages/horses/HorseRegistPage";
import { RaceListPage } from "../pages/races/RaceListPage";
import { RaceRegistPage } from "../pages/races/RaceRegistPage";
import { RaceEntryListPage } from "../pages/races/RaceEntryListPage";
import { HorseEditPage } from "../pages/horses/HorseEditPage";
import { RaceEditPage } from "../pages/races/RaceEditPage";
import { BalancePage } from "../pages/balance/BalancePage";
import { RaceImportPage } from "../pages/races/RaceImportPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        index: true,
        element: <HorseListPage />,
      },
      {
        path: "horses/new",
        element: <HorseRegistPage />,
      },
      {
        path: "races",
        element: <RaceListPage />,
      },
      {
        path: "/horses/:horseId/edit",
        element: <HorseEditPage />,
      },
      {
        path: "races/new",
        element: <RaceRegistPage />,
      },
      {
        path: "races/:raceId/entries",
        element: <RaceEntryListPage />,
      },
      {
        path: "races/:raceId/edit",
        element: <RaceEditPage />,
      },
      {
        path: "/balance",
        element: <BalancePage />,
      },
      {
        path: "races/import",
        element: <RaceImportPage />,
      },
    ],
  },
]);
