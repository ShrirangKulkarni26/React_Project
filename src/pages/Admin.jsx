import {useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {Link} from "react-router-dom";
import LoadError from "../components/LoadError.jsx";
import SignOutButton from "../components/SignOutButton.jsx";
import {addCategory, addItem, loadCatalog} from "../catalog/catalogSlice.js";
import {cardClass, errorTextClass, inputClass, labelClass, submitClass} from "../utils/formStyles.js";
import {formatPrice} from "../utils/formatPrice.js";
import {makeSlug, RESERVED_SLUGS} from "../utils/slug.js";

const emptyCategory = {title: "", emoji: "", blurb: "", theme: "emerald"};
const emptyItem = {category_id: "", name: "", description: "", emoji: "", price: ""};

// value = key in categoryThemes.js, label = the colour the admin sees
const themeOptions = [
    {value: "emerald", label: "Green"},
    {value: "fashion", label: "Pink"},
    {value: "gadgets", label: "Blue"},
    {value: "home", label: "Yellow"},
    {value: "sports", label: "Red"},
];

const headingClass = "mb-4 text-xl font-bold tracking-tight text-slate-900 dark:text-white";

// Turns a database error into a sentence for the admin. The codes come from Postgres.
function friendlyError(err, duplicateMessage) {
    if (err.code === "23505") return duplicateMessage;                                   // already exists
    if (err.code === "42501") return "You do not have permission to do this. Try signing in again.";
    if (err.code === "22003") return "That price is too large.";
    return `Could not save: ${err.message}`;
}

// Label + input + error. `children` replaces the plain input (used for the dropdowns).
function Field({id, label, error, hint, children, ...inputProps}) {
    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={id} className={labelClass}>{label}</label>
            {children ?? (
                <input id={id} className={inputClass} aria-invalid={Boolean(error)} aria-describedby={`${id}-note`} {...inputProps} />
            )}
            <div id={`${id}-note`}>
                {hint && <p className="text-sm text-slate-500 dark:text-zinc-400">{hint}</p>}
                {error && <p className={errorTextClass}>{error}</p>}
            </div>
        </div>
    );
}

// The line above the submit button: a green success or a red error.
function FormMessage({success, error}) {
    return (
        <>
            <p role="status" className="text-sm text-emerald-700 dark:text-emerald-300">{success}</p>
            {error && <p role="alert" className={errorTextClass}>{error}</p>}
        </>
    );
}

function CategoryForm() {
    const [form, setForm] = useState(emptyCategory);
    const [errors, setErrors] = useState({});            // one message per field, plus "form"
    const [success, setSuccess] = useState("");
    const [saving, setSaving] = useState(false);
    const dispatch = useDispatch();

    const slug = makeSlug(form.title);

    // One handler for every field: the input's `name` says which one changed.
    function handleChange(e) {
        setForm({...form, [e.target.name]: e.target.value});
    }

    function validate() {
        const found = {};
        if (!form.title.trim()) found.title = "Enter a title.";
        else if (!slug) found.title = "Use at least one English letter or number, so the page can have an address.";
        else if (RESERVED_SLUGS.includes(slug)) found.title = "The shop already has a built-in page at this address. Choose another title.";
        if (!form.emoji.trim()) found.emoji = "Enter an emoji.";
        if (!form.blurb.trim()) found.blurb = "Enter a short description.";
        return found;
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSuccess("");
        const found = validate();
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        setSaving(true);
        try {
            // unwrap() makes a failed thunk throw, so we can catch it here.
            const saved = await dispatch(addCategory({
                id: slug,
                title: form.title.trim(),
                emoji: form.emoji.trim(),
                blurb: form.blurb.trim(),
                theme: form.theme,
            })).unwrap();
            setForm(emptyCategory);
            setSuccess(`Added "${saved.title}". You can now add items to it.`);
        } catch (err) {
            setErrors({form: friendlyError(err, `A category at /items/${slug} already exists. Choose another title.`)});
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className={cardClass}>
            <h2 className={headingClass}>Add a category</h2>
            {/* A disabled fieldset disables everything inside it. */}
            <form onSubmit={handleSubmit} noValidate>
                <fieldset disabled={saving} className="flex min-w-0 flex-col gap-4">
                    <Field id="category-title" name="title" label="Title" placeholder="Cosmetics" value={form.title} onChange={handleChange}
                        error={errors.title} hint={slug && `Page address: /items/${slug}`} />
                    <Field id="category-emoji" name="emoji" label="Emoji" placeholder="💄" value={form.emoji} onChange={handleChange} error={errors.emoji} />
                    <Field id="category-blurb" name="blurb" label="Short description" placeholder="Powder, lipstick and more" value={form.blurb} onChange={handleChange} error={errors.blurb} />
                    <Field id="category-theme" label="Colour">
                        <select id="category-theme" name="theme" className={inputClass} value={form.theme} onChange={handleChange}>
                            {themeOptions.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                        </select>
                    </Field>
                    <FormMessage success={success} error={errors.form} />
                    <button type="submit" className={submitClass}>{saving ? "Saving…" : "Add category"}</button>
                </fieldset>
            </form>
        </section>
    );
}

function ItemForm({categories}) {
    const [form, setForm] = useState(emptyItem);
    const [errors, setErrors] = useState({});
    const [success, setSuccess] = useState("");
    const [saving, setSaving] = useState(false);
    const dispatch = useDispatch();

    function handleChange(e) {
        setForm({...form, [e.target.name]: e.target.value});
    }

    function validate() {
        const found = {};
        const price = Number(form.price);                 // inputs always give text
        if (!form.category_id) found.category_id = "Choose a category.";
        if (!form.name.trim()) found.name = "Enter a name.";
        if (!form.description.trim()) found.description = "Enter the item's details.";
        if (!form.emoji.trim()) found.emoji = "Enter an emoji.";
        if (!Number.isInteger(price) || price <= 0) found.price = "Enter a whole number of rupees, 1 or more.";
        return found;
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSuccess("");
        const found = validate();
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        setSaving(true);
        try {
            const saved = await dispatch(addItem({
                category_id: form.category_id,
                name: form.name.trim(),
                description: form.description.trim(),
                emoji: form.emoji.trim(),
                price: Number(form.price),
            })).unwrap();
            // Keep the category, so adding several items in a row is quick.
            setForm({...emptyItem, category_id: form.category_id});
            setSuccess(`Added "${saved.name}".`);
        } catch (err) {
            setErrors({form: friendlyError(err, `An item called "${form.name.trim()}" already exists. Every item needs its own name.`)});
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className={cardClass}>
            <h2 className={headingClass}>Add an item</h2>
            {categories.length === 0 ? (
                <p className="text-slate-600 dark:text-zinc-400">Add a category first, then you can put items in it.</p>
            ) : (
                <form onSubmit={handleSubmit} noValidate>
                    <fieldset disabled={saving} className="flex min-w-0 flex-col gap-4">
                        <Field id="item-category" label="Category" error={errors.category_id}>
                            <select id="item-category" name="category_id" className={inputClass} value={form.category_id} onChange={handleChange}
                                aria-invalid={Boolean(errors.category_id)} aria-describedby="item-category-note">
                                <option value="">Choose a category</option>
                                {categories.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                            </select>
                        </Field>
                        <Field id="item-name" name="name" label="Name" placeholder="Powder" value={form.name} onChange={handleChange} error={errors.name} />
                        <Field id="item-description" name="description" label="Details" placeholder="Compact face powder, 9 g" value={form.description} onChange={handleChange} error={errors.description} />
                        <Field id="item-emoji" name="emoji" label="Emoji" placeholder="🧴" value={form.emoji} onChange={handleChange} error={errors.emoji} />
                        <Field id="item-price" name="price" type="number" min="1" step="1" label="Price (₹)" placeholder="299" value={form.price} onChange={handleChange} error={errors.price} />
                        <FormMessage success={success} error={errors.form} />
                        <button type="submit" className={submitClass}>{saving ? "Saving…" : "Add item"}</button>
                    </fieldset>
                </form>
            )}
        </section>
    );
}

// Every category with its items below it.
function CatalogTable({categories, items}) {
    const cell = "px-3 py-2.5 text-left align-top";

    if (categories.length === 0) {
        return <p className="text-slate-600 dark:text-zinc-400">Nothing added yet.</p>;
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-lg text-sm text-slate-700 dark:text-zinc-300">
                <thead className="border-b border-slate-200 text-slate-500 dark:border-zinc-700 dark:text-zinc-400">
                    <tr>
                        <th scope="col" className={cell}>Name</th>
                        <th scope="col" className={cell}>Details</th>
                        <th scope="col" className={cell}>Price</th>
                    </tr>
                </thead>
                {categories.map((c) => {
                    const categoryItems = items.filter((item) => item.category_id === c.id);
                    return (
                        <tbody key={c.id} className="border-b border-slate-200 dark:border-zinc-700">
                            <tr className="bg-slate-50 dark:bg-zinc-800/60">
                                <th scope="rowgroup" className={cell}>
                                    {c.emoji} <Link to={`/items/${c.id}`} className="font-semibold text-emerald-700 underline dark:text-emerald-400">{c.title}</Link>
                                </th>
                                <td className={cell}>{c.blurb}</td>
                                <td className={cell} />
                            </tr>
                            {categoryItems.map((item) => (
                                <tr key={item.id}>
                                    <td className={cell}>{item.emoji} {item.name}</td>
                                    <td className={cell}>{item.description}</td>
                                    <td className={cell}>{formatPrice(item.price)}</td>
                                </tr>
                            ))}
                            {categoryItems.length === 0 && (
                                <tr><td colSpan={3} className={`${cell} text-slate-500 dark:text-zinc-400`}>No items yet</td></tr>
                            )}
                        </tbody>
                    );
                })}
            </table>
        </div>
    );
}

// AdminRoute has already checked that the user is an admin before this page shows.
export default function Admin() {
    const {categories, items, status} = useSelector((state) => state.catalog);
    const dispatch = useDispatch();

    return (
        <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
            <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Admin</h1>
                <SignOutButton />
            </header>

            {status === "error" && (
                <LoadError message="We could not load the categories and items." onRetry={() => dispatch(loadCatalog())} />
            )}
            {(status === "idle" || status === "loading") && (
                <p role="status" className="text-slate-600 dark:text-zinc-400">Loading…</p>
            )}
            {status === "ready" && (
                <>
                    <div className="grid items-start gap-6 lg:grid-cols-2">
                        <CategoryForm />
                        <ItemForm categories={categories} />
                    </div>
                    <section className={`mt-6 ${cardClass}`}>
                        <h2 className={headingClass}>Categories and items</h2>
                        <CatalogTable categories={categories} items={items} />
                    </section>
                </>
            )}
        </main>
    );
}
