import React from "react";
import { Route } from "react-router-dom";

const AuthProtected = (props) => {
  // Always allow access - bypass authentication
  return <>{props.children}</>;
};

const AccessRoute = ({ component: Component, ...rest }) => {
  return (
    <Route
      {...rest}
      render={props => {
        return (<> <Component {...props} /> </>);
      }}
    />
  );
};

export { AuthProtected, AccessRoute };