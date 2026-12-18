import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import Notification from "../components/shared/Notification";
import { Outlet } from "react-router";

export default function MainLayout() {
  return (
    <>
      <Header />
      <Notification />
      <Outlet />
      <Footer />
    </>
  );
}