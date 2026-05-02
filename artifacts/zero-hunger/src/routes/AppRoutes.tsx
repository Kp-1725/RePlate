import { Switch, Route } from "wouter";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Map from "@/pages/map";
import Donate from "@/pages/donate";
import Requests from "@/pages/requests";
import Deliveries from "@/pages/deliveries";
import Admin from "@/pages/admin";
import FoodBridgePage from "@/pages/foodbridge";
import FoodClockPage from "@/pages/foodclock";
import ExpiryRoutePage from "@/pages/expiry-route";
import MyListings from "@/pages/my-listings";
import Impact from "@/pages/impact";
import Profile from "@/pages/profile";
import Browse from "@/pages/browse";
import VolunteerRoute from "@/pages/volunteer-route";
import { MainLayout } from "@/components/layout/MainLayout";
import { APP_ROUTES } from "@/constants/routes";

export function AppRoutes() {
  return (
    <MainLayout>
      <Switch>
        <Route path={APP_ROUTES.HOME} component={Landing} />
        <Route path={APP_ROUTES.LOGIN} component={Login} />
        <Route path={APP_ROUTES.DASHBOARD} component={Dashboard} />
        <Route path={APP_ROUTES.MAP} component={Map} />
        <Route path={APP_ROUTES.DONATE} component={Donate} />
        <Route path={APP_ROUTES.REQUESTS} component={Requests} />
        <Route path={APP_ROUTES.DELIVERIES} component={Deliveries} />
        <Route path={APP_ROUTES.ADMIN} component={Admin} />
        <Route path={APP_ROUTES.FOODBRIDGE} component={FoodBridgePage} />
        <Route path={APP_ROUTES.FOODCLOCK} component={FoodClockPage} />
        <Route path={APP_ROUTES.EXPIRY_ROUTE} component={ExpiryRoutePage} />
        <Route path={APP_ROUTES.MY_LISTINGS} component={MyListings} />
        <Route path={APP_ROUTES.IMPACT} component={Impact} />
        <Route path={APP_ROUTES.PROFILE} component={Profile} />
        <Route path={APP_ROUTES.NGO_BROWSE} component={Browse} />
        <Route path={APP_ROUTES.VOLUNTEER_ROUTE} component={VolunteerRoute} />
        <Route component={NotFound} />
      </Switch>
    </MainLayout>
  );
}
