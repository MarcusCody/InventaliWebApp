import React from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
export default function withRouter(Component) {
  return function (props) {
    const push = useNavigate();
    const match = useParams();
    const location = useLocation();
    // const useLocation = useLocation();
    return <Component {...props} history={{ push, match, location }} />;
  };
}
