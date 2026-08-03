import { NavLink } from "react-router-dom";
function NotFoundPage() {
  return <main className="center-page"><h1>Page not found</h1><NavLink className="btn" to="/">Return home</NavLink></main>;
}
export {
  NotFoundPage as default
};
