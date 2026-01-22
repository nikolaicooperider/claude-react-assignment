import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "todo_items_v1";

export default function TodoApp() {
    const [text, setText] = useState("");
    const [filter, setFilter] = useState("all"); // all | active | done
    const [items, setItems] = useState(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }, [items]);

    const remaining = useMemo(
        () => items.filter((t) => !t.done).length,
        [items]
    );

    const filtered = useMemo(() => {
        if (filter === "active") return items.filter((t) => !t.done);
        if (filter === "done") return items.filter((t) => t.done);
        return items;
    }, [items, filter]);

    function addItem(e) {
        e.preventDefault();
        const trimmed = text.trim();
        if (!trimmed) return;

        setItems((prev) => [
            { id: crypto.randomUUID(), label: trimmed, done: false, createdAt: Date.now() },
            ...prev,
        ]);
        setText("");
    }

    function toggleItem(id) {
        setItems((prev) =>
            prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
        );
    }

    function removeItem(id) {
        setItems((prev) => prev.filter((t) => t.id !== id));
    }

    function clearDone() {
        setItems((prev) => prev.filter((t) => !t.done));
    }

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <div style={styles.header}>
                    <h1 style={styles.title}>Todo Lite</h1>
                    <p style={styles.subTitle}>
                        {remaining} remaining • autosaves to localStorage
                    </p>
                </div>

                <form onSubmit={addItem} style={styles.form}>
                    <input
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Add a task…"
                        style={styles.input}
                        aria-label="New todo"
                    />
                    <button type="submit" style={styles.primaryBtn}>
                        Add
                    </button>
                </form>

                <div style={styles.filters}>
                    {["all", "active", "done"].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            style={{
                                ...styles.filterBtn,
                                ...(filter === f ? styles.filterBtnActive : {}),
                            }}
                        >
                            {f.toUpperCase()}
                        </button>
                    ))}
                    <div style={{ flex: 1 }} />
                    <button onClick={clearDone} style={styles.ghostBtn}>
                        Clear done
                    </button>
                </div>

                <ul style={styles.list}>
                    {filtered.length === 0 ? (
                        <li style={styles.empty}>No items in this view.</li>
                    ) : (
                        filtered.map((t) => (
                            <li key={t.id} style={styles.item}>
                                <label style={styles.label}>
                                    <input
                                        type="checkbox"
                                        checked={t.done}
                                        onChange={() => toggleItem(t.id)}
                                    />
                                    <span style={{ ...styles.text, ...(t.done ? styles.done : {}) }}>
                                        {t.label}
                                    </span>
                                </label>
                                <button onClick={() => removeItem(t.id)} style={styles.deleteBtn}>
                                    ✕
                                </button>
                            </li>
                        ))
                    )}
                </ul>
            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 20,
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
        background: "linear-gradient(180deg, #f6f7fb, #eef1ff)",
    },
    card: {
        width: "min(560px, 100%)",
        background: "white",
        borderRadius: 16,
        padding: 18,
        boxShadow: "0 12px 30px rgba(0,0,0,0.08)",
        border: "1px solid rgba(0,0,0,0.06)",
    },
    header: { marginBottom: 12 },
    title: { margin: 0, fontSize: 26, letterSpacing: -0.5 },
    subTitle: { margin: "6px 0 0", color: "#555", fontSize: 13 },
    form: { display: "flex", gap: 10, marginTop: 12 },
    input: {
        flex: 1,
        padding: "10px 12px",
        borderRadius: 12,
        border: "1px solid #ddd",
        outline: "none",
        fontSize: 14,
    },
    primaryBtn: {
        padding: "10px 14px",
        borderRadius: 12,
        border: "none",
        cursor: "pointer",
        fontWeight: 600,
    },
    filters: { display: "flex", gap: 8, alignItems: "center", marginTop: 12 },
    filterBtn: {
        padding: "8px 10px",
        borderRadius: 999,
        border: "1px solid #ddd",
        background: "#fff",
        cursor: "pointer",
        fontSize: 12,
    },
    filterBtnActive: { borderColor: "#000", fontWeight: 700 },
    ghostBtn: {
        padding: "8px 10px",
        borderRadius: 999,
        border: "1px solid #ddd",
        background: "#fff",
        cursor: "pointer",
        fontSize: 12,
    },
    list: { listStyle: "none", padding: 0, margin: "14px 0 0" },
    item: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "10px 10px",
        borderRadius: 12,
        border: "1px solid #eee",
        marginBottom: 8,
    },
    label: { display: "flex", alignItems: "center", gap: 10 },
    text: { fontSize: 14 },
    done: { textDecoration: "line-through", color: "#888" },
    deleteBtn: {
        border: "none",
        background: "transparent",
        cursor: "pointer",
        fontSize: 18,
        lineHeight: 1,
    },
    empty: { color: "#666", padding: 10 },
};
