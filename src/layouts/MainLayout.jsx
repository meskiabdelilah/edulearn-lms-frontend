import Header from "../components/Header";
import Notification from "../components/Notification";
import { Outlet } from "react-router";
import Footer from "../components/Footer";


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