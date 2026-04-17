import { Routes, Route } from "react-router-dom";
import Pages from "./componets/pages/index";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Pages />} />
      <Route path="/:app" element={<Pages />} />
    </Routes>
  );
}
