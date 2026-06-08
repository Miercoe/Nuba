import { useEffect, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import Nav from "./Nav";
import Footer from "./Footer";

export default function Layout({ children, solidNav = false }: { children: ReactNode; solidNav?: boolean }) {
  const loc = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [loc.pathname]);

  return (
    <>
      <Nav solid={solidNav} />
      <main>{children}</main>
      <Footer />
    </>
  );
}
