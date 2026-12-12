import Footer from "../Footer";
import Header from "../Header";

function StoreLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="w-full flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default StoreLayout;
