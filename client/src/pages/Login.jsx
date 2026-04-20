import { useState } from "react";
import { useNavigate } from "react-router-dom";

const BASE = "http://localhost:5000";

function Login({ setUser }) {
    const [name, setName] = useState("");
    const [pin, setPin] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const login = async () => {
        setError("");
        try {
            const res = await fetch(`${BASE}/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, pin }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Invalid credentials");
                return;
            }

            localStorage.setItem("user", JSON.stringify(data));
            if (setUser) setUser(data);

            if (data.name.toLowerCase() === "admin") {
                navigate("/admin");
            } else {
                navigate("/employee");
            }
        } catch (err) {
            setError("Server error. Please try again.");
        }
    };

    return (
        <div className="min-h-screen bg-white flex flex-col items-center justify-center text-black px-4">

            {/* app title */}
            <div className="mb-8 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">
                    CySecK Assessment 2
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                    Structured feedback
                </p>
            </div>

            {/* login card */}
            <div className="w-full max-w-sm px-6 py-8 bg-white rounded-xl shadow-md border border-gray-100">

                <div className="text-center mb-6">
                    <h2 className="text-xl font-medium">Welcome back</h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Login to continue
                    </p>
                </div>

                {/* name */}
                <div className="mb-4">
                    <div className="flex items-center border rounded-md px-3 py-2 focus-within:ring-1 focus-within:ring-black">
                        <input
                            type="text"
                            placeholder="Enter name"
                            className="w-full outline-none text-sm"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                </div>

                {/* pin */}
                <div className="mb-4">
                    <div className="flex items-center border rounded-md px-3 py-2 focus-within:ring-1 focus-within:ring-black">
                        <input
                            type="password"
                            placeholder="Enter PIN"
                            className="w-full outline-none text-sm"
                            value={pin}
                            onChange={(e) => setPin(e.target.value)}
                        />
                    </div>
                </div>

                {error && (
                    <p className="text-sm text-red-500 mb-3">{error}</p>
                )}

                <button
                    onClick={login}
                    className="w-full border py-2 rounded-md hover:bg-black hover:text-white transition cursor-pointer"
                >
                    Login
                </button>

            </div>
        </div>
    );
}

export default Login;