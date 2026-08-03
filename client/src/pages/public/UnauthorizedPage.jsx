import { NavLink } from "react-router-dom";
function UnauthorizedPage() {
  return <main className="center-page"><h1>Access denied</h1><p>Your account does not have access to this workspace.</p><NavLink className="btn" to="/login">Choose a portal</NavLink></main>;
}
export {
  UnauthorizedPage as default
};
