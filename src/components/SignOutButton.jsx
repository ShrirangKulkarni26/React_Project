import {Link} from "react-router-dom";
import {secondaryButtonClass} from "../utils/formStyles.js";

// The signing out itself happens on the /logout page (pages/Logout.jsx).
export default function SignOutButton() {
    return <Link to="/logout" className={secondaryButtonClass}>Sign out</Link>;
}
