import React, { Component } from "react";
import {
  BrowserRouter,
  Switch,
  Route
} from "react-router-dom";
import i18n from "i18next";
import { withNamespaces } from "react-i18next";
import { AppRoutes } from "./app-routes.js";
import MenuPage from "./pages/menu-page.jsx";

class App extends Component {

  render() {
    return (
      <main className="app" data-lang={i18n.language} data-path={window.location.pathname}>
        <BrowserRouter>
          <Switch>
            {AppRoutes.map((route, i) =>
              <Route key={i} path={`/:lang/${route.path}`} component={() => route.component} />
            )}
            <Route exact component={MenuPage} />
          </Switch>
        </BrowserRouter>
      </main>
    );
  }
}

export default withNamespaces()(App);