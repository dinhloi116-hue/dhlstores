import { getClientLanguage } from "@/lib/i18n";
import AccountDialog from "@/components/AccountDialog";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/Home";
import { Route, Switch } from "wouter";
import { lazy, Suspense } from "react";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

const NotFound = lazy(() => import("@/pages/NotFound"));
const BioLanding = lazy(() => import("@/pages/BioLanding"));
const ThoBioLanding = lazy(() => import("@/pages/ThoBioLanding"));
const Products = lazy(() => import("@/pages/Products"));
const Clearance = lazy(() => import("@/pages/Clearance"));
const ProductDetail = lazy(() => import("@/pages/ProductDetail"));
const CompareProducts = lazy(() => import("@/pages/CompareProducts"));
const International = lazy(() => import("@/pages/International"));
const Checkout = lazy(() => import("@/pages/Checkout"));
const Account = lazy(() => import("@/pages/Account"));
const SavedForLater = lazy(() => import("@/pages/SavedForLater"));
const OrderHistory = lazy(() => import("@/pages/OrderHistory"));
const AdminOrders = lazy(() => import("@/pages/AdminOrders"));
const WholesalePricingAdmin = lazy(() => import("@/pages/WholesalePricingAdmin"));
const OperationsCenter = lazy(() => import("@/pages/OperationsCenter"));
const TestCustomerAccount = lazy(() => import("@/pages/TestCustomerAccount"));
const PetTramTool = lazy(() => import("@/pages/PetTramTool"));
const ToolsLibrary = lazy(() => import("@/pages/ToolsLibrary"));
const NotebookLabelMaker = lazy(() => import("@/pages/NotebookLabelMaker"));
const VideoCutterJoiner = lazy(() => import("@/pages/VideoCutterJoiner"));

function VideoCutterRoute() {
  return <Suspense fallback={<main className="grid min-h-screen place-items-center bg-slate-50 p-6 text-center text-sm font-semibold text-slate-600">Đang tải Công cụ Cắt & Nối Video…</main>}><VideoCutterJoiner /></Suspense>;
}

function Router() {
  return (
    <Suspense fallback={<main className="grid min-h-screen place-items-center bg-slate-50 p-6 text-center text-sm font-semibold text-slate-600">{getClientLanguage()==="vi"?"Đang tải trang…":"Loading…"}</main>}><Switch>
      <Route path={"/"} component={Home} />
      <Route path="/bio" component={BioLanding} />
      <Route path="/tho-bio" component={ThoBioLanding} />
      <Route path="/products/thanh-ly" component={Clearance} />
      <Route path={"/products/:slug"} component={ProductDetail} />
      <Route path={"/products"} component={Products} />
      <Route path="/product/thanh-ly" component={Clearance} />
      <Route path={"/product/:slug"} component={ProductDetail} />
      <Route path={"/compare"} component={CompareProducts} />
      <Route path={"/cart"} component={Checkout} />
      <Route path={"/international"} component={International} />
      <Route path={"/checkout"} component={Checkout} />
      <Route path={"/tools"} component={ToolsLibrary} />
      <Route path={"/tools/pet-tram"} component={PetTramTool} />
      <Route path={"/tools/notebook-labels"} component={NotebookLabelMaker} />
      <Route path={"/tools/video-cutter"} component={VideoCutterRoute} />
      <Route path={"/account"} component={Account} />
      <Route path={"/saved"} component={SavedForLater} />
      <Route path={"/orders"} component={OrderHistory} />
      <Route path={"/admin"} component={AdminOrders} />
      <Route path={"/admin/wholesale"} component={WholesalePricingAdmin} />
      <Route path={"/admin/operations"} component={OperationsCenter} />
      <Route path={"/admin/test-customer"} component={TestCustomerAccount} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch></Suspense>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster position="top-right" richColors />
          <Router />
          <AccountDialog />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
