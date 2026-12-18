import SessionGate from "./routes/SessionGate";
import AppRoutes from "./routes/AppRoutes";
import "./App.css";

export default function App() {
  return (
    <SessionGate>
      <AppRoutes />
    </SessionGate>
  );
}
