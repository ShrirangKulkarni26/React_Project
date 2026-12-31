import {NavLink} from 'react-router-dom';
import ThemeToggle from './ThemeToggle.jsx';
import SignOutButton from './SignOutButton.jsx';
import {useAuth} from '../context/AuthContext.js';
import {useWishlist} from '../wishlistReducer/useWishlist.js';

const linkClass = ({isActive}) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
        isActive
            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
    }`;

export default  function Header(){
    const {isLoggedIn, isAdmin, loading} = useAuth();
    const {count: wishlistCount} = useWishlist();

    return(
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/80">
            <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                    E<span className="text-emerald-600 dark:text-emerald-400">Com</span>
                </span>
                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex flex-wrap items-center gap-1">
                        <NavLink to='/' className={linkClass}>Home</NavLink>
                        <NavLink to='/dashboard' className={linkClass}>Dashboard</NavLink>
                        {/* Wait until we know, so these don't flash for someone who is signed in */}
                        {!loading && !isLoggedIn && (
                            <>
                                <NavLink to="/register" className={linkClass}>Register</NavLink>
                                <NavLink to='/login' className={linkClass}>Login</NavLink>
                            </>
                        )}
                        <NavLink to='/items' className={linkClass}>Items</NavLink>
                        {isLoggedIn && (
                            <NavLink to='/wishlist' className={linkClass}>
                                Wishlist
                                {wishlistCount > 0 && (
                                    <span className="ml-1.5 rounded-full bg-rose-100 px-1.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                                        {wishlistCount}<span className="sr-only"> saved</span>
                                    </span>
                                )}
                            </NavLink>
                        )}
                        <NavLink to='/Profile' className={linkClass}>Profile</NavLink>
                        {isAdmin && <NavLink to='/admin' className={linkClass}>Admin</NavLink>}
                    </div>
                    {isLoggedIn && <SignOutButton />}
                    <ThemeToggle />
                </div>
            </nav>
        </header>
    );
}
