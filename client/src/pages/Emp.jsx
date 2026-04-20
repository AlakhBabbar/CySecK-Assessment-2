import { useEffect, useState } from "react";
import { FiFileText, FiSend, FiLogOut } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const BASE = "http://localhost:5000";

function Emp({ setUser }) {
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

    const [reviews, setReviews] = useState([]);
    const [feedbacks, setFeedbacks] = useState({});       // draft text per reviewId
    const [alreadyGiven, setAlreadyGiven] = useState({}); // submittedText per reviewId (from server)

    const load = async () => {
        const res = await fetch(`${BASE}/my-revs/${user.id}`, {
            headers: { "x-user": user.id }
        });
        const data = await res.json();
        setReviews(data);

        // For each review, check if this user already submitted feedback
        const results = await Promise.all(
            data.map(r =>
                fetch(`${BASE}/fb/${r.id}`, { headers: { "x-user": user.id } })
                    .then(res => res.json())
                    .then(fbList => {
                        const mine = fbList.find(f => f.fromId === user.id);
                        return { reviewId: r.id, text: mine ? mine.text : null };
                    })
            )
        );

        const given = {};
        results.forEach(({ reviewId, text }) => {
            if (text !== null) given[reviewId] = text;
        });
        setAlreadyGiven(given);
    };

    useEffect(() => { load(); }, []);

    const submitFeedback = async (id) => {
        if (!feedbacks[id]) return;

        await fetch(BASE + "/fb", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-user": user.id
            },
            body: JSON.stringify({
                reviewId: id,
                fromId: user.id,
                text: feedbacks[id]
            })
        });

        // Move draft into alreadyGiven so it renders as submitted
        setAlreadyGiven(prev => ({ ...prev, [id]: feedbacks[id] }));
    };

    return (
        <div className="min-h-screen bg-white flex justify-center text-black">
            <div className="w-full max-w-3xl px-6 py-8">

                {/* header */}
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-3xl font-semibold tracking-tight">My Reviews</h1>
                    <button
                        onClick={logout}
                        className="flex items-center gap-2 text-sm border px-3 py-2 rounded-md hover:bg-black hover:text-white transition cursor-pointer"
                    >
                        <FiLogOut />
                        Logout
                    </button>
                </div>

                {/* reviews */}
                <div className="space-y-5">
                    {reviews.length === 0 && (
                        <p className="text-center text-gray-400 text-sm">
                            No reviews assigned yet
                        </p>
                    )}

                    {reviews.map((r) => {
                        const isDone = alreadyGiven[r.id] !== undefined;

                        return (
                            <div
                                key={r.id}
                                className="bg-white shadow-md rounded-xl p-5 border border-gray-100"
                            >
                                {/* title */}
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-2">
                                        <FiFileText />
                                        <h2 className="font-medium text-lg">{r.title}</h2>
                                    </div>
                                    {isDone && (
                                        <span className="text-xs text-green-600 font-medium">Submitted</span>
                                    )}
                                </div>

                                <p className="text-sm text-gray-500 mb-4">
                                    Reviewing: <span className="font-medium text-black">{r.empName}</span>
                                </p>

                                {isDone ? (
                                    /* SHOW SUBMITTED FEEDBACK AS READ-ONLY */
                                    <div className="border border-gray-100 bg-gray-50 rounded-md px-3 py-3 text-sm text-gray-700 whitespace-pre-wrap">
                                        {alreadyGiven[r.id]}
                                    </div>
                                ) : (
                                    /* TEXTAREA + SUBMIT BUTTON */
                                    <>
                                        <textarea
                                            placeholder="Write your feedback..."
                                            className="w-full border rounded-md px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-black mb-3 resize-none"
                                            rows={3}
                                            value={feedbacks[r.id] || ""}
                                            onChange={(e) =>
                                                setFeedbacks({
                                                    ...feedbacks,
                                                    [r.id]: e.target.value
                                                })
                                            }
                                        />
                                        <button
                                            onClick={() => submitFeedback(r.id)}
                                            className="w-full flex items-center justify-center gap-2 border py-2 rounded-md hover:bg-black hover:text-white transition cursor-pointer"
                                        >
                                            <FiSend />
                                            Submit Feedback
                                        </button>
                                    </>
                                )}
                            </div>
                        );
                    })}
                </div>

            </div>
        </div>
    );
}

export default Emp;