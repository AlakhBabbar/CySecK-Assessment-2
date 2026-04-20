import { useEffect, useState } from "react";
import { FiUserPlus, FiTrash2, FiPlusCircle, FiLogOut, FiClipboard, FiList, FiX, FiMessageSquare, FiEdit2 } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const BASE = "http://localhost:5000";

const TABS = [
    { key: "employees", label: "Employees", icon: FiUserPlus },
    { key: "create",    label: "Create Review", icon: FiPlusCircle },
    { key: "reviews",   label: "Reviews", icon: FiList },
];

function Admin({ setUser }) {
    const navigate = useNavigate();
    let user = null;
    try {
        const data = localStorage.getItem("user");
        if (data) user = JSON.parse(data);
    } catch {
        user = null;
    }

    const logout = () => {
        localStorage.removeItem("user");
        if (setUser) setUser(null);
        navigate("/");
    };

    const [tab, setTab] = useState("employees");
    const [emps, setEmps] = useState([]);
    const [revs, setRevs] = useState([]);

    // feedback modal
    const [selectedRev, setSelectedRev] = useState(null);
    const [feedback, setFeedback] = useState([]);
    const [fbLoading, setFbLoading] = useState(false);

    // edit emp popup
    const [editEmp, setEditEmp] = useState(null);
    const [editEmpName, setEditEmpName] = useState("");
    const [editEmpPin, setEditEmpPin] = useState("");

    // edit review popup
    const [editRev, setEditRev] = useState(null);
    const [editRevTitle, setEditRevTitle] = useState("");
    const [editRevEmpId, setEditRevEmpId] = useState("");
    const [editRevAssignIds, setEditRevAssignIds] = useState([]);

    // create review form
    const [name, setName] = useState("");
    const [title, setTitle] = useState("");
    const [empId, setEmpId] = useState("");
    const [assignIds, setAssignIds] = useState([]);

    const load = async () => {
        const e = await fetch(BASE + "/emps", { headers: { "x-user": user.id } });
        const r = await fetch(BASE + "/revs", { headers: { "x-user": user.id } });
        setEmps(await e.json());
        setRevs(await r.json());
    };

    useEffect(() => { load(); }, []);

    // feedback modal
    const openReview = (rev) => {
        setSelectedRev(rev);
        setFbLoading(true);
        setFeedback([]);
        fetch(`${BASE}/fb/${rev.id}`, { headers: { "x-user": user.id } })
            .then(r => r.json())
            .then(data => { setFeedback(data); setFbLoading(false); });
    };
    const closeReview = () => { setSelectedRev(null); setFeedback([]); };

    // edit emp
    const openEditEmp = (e) => {
        setEditEmp(e);
        setEditEmpName(e.name);
        setEditEmpPin(String(e.pin));
    };
    const closeEditEmp = () => setEditEmp(null);
    const saveEmp = async () => {
        await fetch(`${BASE}/emps/${editEmp.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", "x-user": user.id },
            body: JSON.stringify({ name: editEmpName, pin: editEmpPin })
        });
        closeEditEmp();
        load();
    };

    // edit review
    const openEditRev = (r, e) => {
        e.stopPropagation();
        setEditRev(r);
        setEditRevTitle(r.title);
        setEditRevEmpId(String(r.empId));
        setEditRevAssignIds([...r.assignedTo]);
    };
    const closeEditRev = () => setEditRev(null);
    const saveRev = async () => {
        await fetch(`${BASE}/revs/${editRev.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", "x-user": user.id },
            body: JSON.stringify({ title: editRevTitle, empId: Number(editRevEmpId), assignedTo: editRevAssignIds })
        });
        closeEditRev();
        load();
    };
    const toggleEditAssign = (id) => {
        setEditRevAssignIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    // create emp / review
    const addEmp = async () => {
        if (!name) return;
        await fetch(BASE + "/emps", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-user": user.id },
            body: JSON.stringify({ name })
        });
        setName("");
        load();
    };
    const delEmp = async (id) => {
        await fetch(BASE + "/emps/" + id, { method: "DELETE", headers: { "x-user": user.id } });
        load();
    };
    const addRev = async () => {
        if (!title || !empId) return;
        await fetch(BASE + "/revs", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-user": user.id },
            body: JSON.stringify({ title, empId: Number(empId), assignedTo: assignIds })
        });
        setTitle(""); setEmpId(""); setAssignIds([]);
        load();
    };
    const toggleAssign = (id) => {
        setAssignIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    return (
        <div className="min-h-screen bg-white flex justify-center text-black">
            <div className="w-full max-w-3xl px-6 py-8">

                {/* header */}
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-3xl font-semibold tracking-tight">Admin Dashboard</h1>
                    <button
                        onClick={logout}
                        className="flex items-center gap-2 text-sm border px-3 py-2 rounded-md hover:bg-black hover:text-white transition cursor-pointer"
                    >
                        <FiLogOut />
                        Logout
                    </button>
                </div>

                {/* tabs */}
                <div className="flex gap-1 border-b border-gray-200 mb-7">
                    {TABS.map(({ key, label, icon: Icon }) => (
                        <button
                            key={key}
                            onClick={() => setTab(key)}
                            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition cursor-pointer border-b-2 -mb-px
                                ${tab === key
                                    ? "border-black text-black"
                                    : "border-transparent text-gray-400 hover:text-black"
                                }`}
                        >
                            <Icon size={14} />
                            {label}
                        </button>
                    ))}
                </div>

                {/* enployees */}
                {tab === "employees" && (
                    <div className="bg-white shadow-md rounded-xl p-5 border border-gray-100">
                        <div className="flex items-center gap-2 mb-5">
                            <FiUserPlus />
                            <h2 className="font-medium text-lg">Employees</h2>
                        </div>

                        <div className="flex gap-2 mb-5">
                            <input
                                className="border rounded-md px-3 py-2 w-full outline-none focus:ring-1 focus:ring-black"
                                placeholder="Enter employee name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && addEmp()}
                            />
                            <button
                                onClick={addEmp}
                                className="flex items-center gap-1 border px-4 rounded-md hover:bg-black hover:text-white transition cursor-pointer whitespace-nowrap"
                            >
                                <FiPlusCircle />
                                Add
                            </button>
                        </div>

                        <div className="space-y-2">
                            {emps.length === 0 && (
                                <p className="text-sm text-gray-400 text-center py-4">No employees yet</p>
                            )}
                            {emps.map((e) => (
                                <div
                                    key={e.id}
                                    className="flex justify-between items-center px-3 py-2 rounded-md hover:bg-gray-50 transition"
                                >
                                    <span className="text-sm">
                                        {e.name} <span className="text-gray-400">({e.pin})</span>
                                    </span>
                                    <div className="flex items-center gap-3">
                                        <FiEdit2
                                            size={14}
                                            onClick={() => openEditEmp(e)}
                                            className="cursor-pointer text-gray-400 hover:text-black transition"
                                        />
                                        <FiTrash2
                                            onClick={() => delEmp(e.id)}
                                            className="cursor-pointer text-gray-400 hover:text-red-500 transition"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* create review */}
                {tab === "create" && (
                    <div className="bg-white shadow-md rounded-xl p-5 border border-gray-100">
                        <div className="flex items-center gap-2 mb-5">
                            <FiClipboard />
                            <h2 className="font-medium text-lg">Create Review</h2>
                        </div>

                        <input
                            className="border rounded-md px-3 py-2 w-full mb-3 outline-none focus:ring-1 focus:ring-black"
                            placeholder="Review title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />

                        <select
                            className="border rounded-md px-3 py-2 w-full mb-4 outline-none focus:ring-1 focus:ring-black"
                            value={empId}
                            onChange={(e) => setEmpId(e.target.value)}
                        >
                            <option value="">Select employee being reviewed</option>
                            {emps.map((e) => (
                                <option key={e.id} value={e.id}>{e.name}</option>
                            ))}
                        </select>

                        <p className="text-sm mb-2 text-gray-500">Assign reviewers</p>

                        <div className="flex flex-wrap gap-2 mb-5">
                            {emps.map((e) => (
                                <div
                                    key={e.id}
                                    onClick={() => toggleAssign(e.id)}
                                    className={`px-3 py-1 rounded-full text-sm border cursor-pointer transition ${
                                        assignIds.includes(e.id) ? "bg-black text-white" : "hover:bg-gray-100"
                                    }`}
                                >
                                    {e.name}
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={addRev}
                            className="w-full border py-2 rounded-md hover:bg-black hover:text-white transition cursor-pointer"
                        >
                            Create Review
                        </button>
                    </div>
                )}

                {/* reviews */}
                {tab === "reviews" && (
                    <div className="bg-white shadow-md rounded-xl p-5 border border-gray-100">
                        <div className="flex items-center gap-2 mb-5">
                            <FiList />
                            <h2 className="font-medium text-lg">Reviews</h2>
                        </div>

                        <div className="space-y-3">
                            {revs.length === 0 && (
                                <p className="text-sm text-gray-400 text-center py-4">No reviews created yet</p>
                            )}
                            {revs.map((r) => (
                                <div
                                    key={r.id}
                                    onClick={() => openReview(r)}
                                    className="p-4 border rounded-md hover:shadow-sm hover:border-gray-300 transition cursor-pointer"
                                >
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="font-medium">{r.title}</p>
                                            <p className="text-sm text-gray-500 mt-1">
                                                Employee: {emps.find(e => e.id === r.empId)?.name ?? r.empId}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">
                                                Assigned: {r.assignedTo.map(id => emps.find(e => e.id === id)?.name ?? id).join(", ") || "none"}
                                            </p>
                                        </div>
                                        <button
                                            onClick={(e) => openEditRev(r, e)}
                                            className="flex items-center gap-1 text-xs border px-2 py-1 rounded-md hover:bg-black hover:text-white transition cursor-pointer ml-3 shrink-0"
                                        >
                                            <FiEdit2 size={11} />
                                            Edit
                                        </button>
                                    </div>
                                    <p className="text-xs text-gray-300 mt-2">Click to view feedback →</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </div>

            {/* feedback modal */}
            {selectedRev && (
                <div
                    className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 px-4"
                    onClick={closeReview}
                >
                    <div
                        className="bg-white w-full max-w-md rounded-xl shadow-xl border border-gray-200 p-6"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* modal header */}
                        <div className="flex items-start justify-between mb-5">
                            <div>
                                <h3 className="font-semibold text-lg">{selectedRev.title}</h3>
                                <p className="text-sm text-gray-500 mt-0.5">
                                    Employee: {emps.find(e => e.id === selectedRev.empId)?.name ?? selectedRev.empId}
                                </p>
                            </div>
                            <button
                                onClick={closeReview}
                                className="text-gray-400 hover:text-black transition cursor-pointer ml-4 mt-0.5"
                            >
                                <FiX size={18} />
                            </button>
                        </div>

                        {/* feedback */}
                        <div className="space-y-3 max-h-72 overflow-y-auto">
                            {fbLoading && (
                                <p className="text-sm text-gray-400 text-center py-4">Loading...</p>
                            )}
                            {!fbLoading && feedback.length === 0 && (
                                <div className="flex flex-col items-center gap-2 py-6 text-gray-400">
                                    <FiMessageSquare size={24} />
                                    <p className="text-sm">No feedback submitted yet</p>
                                </div>
                            )}
                            {!fbLoading && feedback.map((f) => (
                                <div key={f.id} className="border rounded-md p-3">
                                    <p className="text-xs font-medium text-gray-500 mb-1">
                                        {emps.find(e => e.id === f.fromId)?.name ?? `Employee #${f.fromId}`}
                                    </p>
                                    <p className="text-sm text-black">{f.text}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* edit employee popup */}
            {editEmp && (
                <div
                    className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 px-4"
                    onClick={closeEditEmp}
                >
                    <div
                        className="bg-white w-full max-w-sm rounded-xl shadow-xl border border-gray-200 p-6"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-5">
                            <h3 className="font-semibold text-lg">Edit Employee</h3>
                            <button onClick={closeEditEmp} className="text-gray-400 hover:text-black transition cursor-pointer">
                                <FiX size={18} />
                            </button>
                        </div>

                        <input
                            className="border rounded-md px-3 py-2 w-full mb-3 outline-none focus:ring-1 focus:ring-black"
                            placeholder="Name"
                            value={editEmpName}
                            onChange={(e) => setEditEmpName(e.target.value)}
                        />
                        <input
                            className="border rounded-md px-3 py-2 w-full mb-5 outline-none focus:ring-1 focus:ring-black"
                            placeholder="PIN"
                            type="number"
                            value={editEmpPin}
                            onChange={(e) => setEditEmpPin(e.target.value)}
                        />

                        <button
                            onClick={saveEmp}
                            className="w-full border py-2 rounded-md hover:bg-black hover:text-white transition cursor-pointer"
                        >
                            Save
                        </button>
                    </div>
                </div>
            )}

            {/* edit review popup */}
            {editRev && (
                <div
                    className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 px-4"
                    onClick={closeEditRev}
                >
                    <div
                        className="bg-white w-full max-w-md rounded-xl shadow-xl border border-gray-200 p-6"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-5">
                            <h3 className="font-semibold text-lg">Edit Review</h3>
                            <button onClick={closeEditRev} className="text-gray-400 hover:text-black transition cursor-pointer">
                                <FiX size={18} />
                            </button>
                        </div>

                        <input
                            className="border rounded-md px-3 py-2 w-full mb-3 outline-none focus:ring-1 focus:ring-black"
                            placeholder="Review title"
                            value={editRevTitle}
                            onChange={(e) => setEditRevTitle(e.target.value)}
                        />

                        <select
                            className="border rounded-md px-3 py-2 w-full mb-4 outline-none focus:ring-1 focus:ring-black"
                            value={editRevEmpId}
                            onChange={(e) => setEditRevEmpId(e.target.value)}
                        >
                            <option value="">Select employee being reviewed</option>
                            {emps.map((e) => (
                                <option key={e.id} value={e.id}>{e.name}</option>
                            ))}
                        </select>

                        <p className="text-sm mb-2 text-gray-500">Assign reviewers</p>

                        <div className="flex flex-wrap gap-2 mb-5">
                            {emps.map((e) => (
                                <div
                                    key={e.id}
                                    onClick={() => toggleEditAssign(e.id)}
                                    className={`px-3 py-1 rounded-full text-sm border cursor-pointer transition ${
                                        editRevAssignIds.includes(e.id) ? "bg-black text-white" : "hover:bg-gray-100"
                                    }`}
                                >
                                    {e.name}
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={saveRev}
                            className="w-full border py-2 rounded-md hover:bg-black hover:text-white transition cursor-pointer"
                        >
                            Save
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Admin;