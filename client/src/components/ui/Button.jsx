import { clsx } from "clsx";
function Button({ className, ...props }) {
  return <button className={clsx("btn", className)} {...props} />;
}
export {
  Button
};
