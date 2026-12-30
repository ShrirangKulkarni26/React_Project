import {supabase} from "../lib/supabase.js";
import {secondaryButtonClass} from "../utils/formStyles.js";

// AdminRoute hears about the sign-out and goes back to the admin login page by itself.
export default function SignOutButton() {
    return (
        // "local" signs out this browser only, not the admin's other devices.
        <button type="button" onClick={() => supabase.auth.signOut({scope: "local"})} className={secondaryButtonClass}>
            Sign out
        </button>
    );
}
