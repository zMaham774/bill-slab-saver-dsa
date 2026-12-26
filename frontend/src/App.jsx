import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import ComingSoon from "./pages/ComingSoon";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Planner from "./pages/Planner";
import SignUp from "./pages/SignUp";
import { GuestOnly, RequireUser } from "./routes/guards";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
      </Route>
      <Route element={<RequireUser />}>
        <Route element={<AppLayout />}>
          <Route path="/planner" element={<Planner />} />
          <Route path="/alerts" element={<ComingSoon title="High-bill alerts and search" text="See your heaviest appliances and search them by units. Uses a heap and a binary search tree." />} />
          <Route path="/history" element={<ComingSoon title="Monthly history" text="Keep past bills and see how usage changes. Uses a linked list." />} />
          <Route path="/solar" element={<ComingSoon title="Solar and wiring paths" text="Explore how power reaches each room. Uses a graph and a minimum spanning tree." />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
