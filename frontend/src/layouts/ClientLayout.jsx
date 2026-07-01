import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
export default function ClientLayout() {
  return (
    <div className="client-layout">
      {" "}
      <Header />{" "}
      <div className="client-layout-content">
        {" "}
        <Outlet />{" "}
      </div>{" "}
      <Footer />{" "}
    </div>
  );
}
