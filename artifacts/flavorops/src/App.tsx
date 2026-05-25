import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import Dashboard from "@/pages/dashboard";
import Marketplace from "@/pages/marketplace";
import Operations from "@/pages/operations";
import Analytics from "@/pages/analytics";
import Customers from "@/pages/customers";
import Delivery from "@/pages/delivery";
import Email from "@/pages/email";
import AiReport from "@/pages/ai-report";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/marketplace" component={Marketplace} />
      <Route path="/operations" component={Operations} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/customers" component={Customers} />
      <Route path="/delivery" component={Delivery} />
      <Route path="/email" component={Email} />
      <Route path="/ai-report" component={AiReport} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Layout>
            <Router />
          </Layout>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
