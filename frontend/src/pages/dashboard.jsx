import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import SakuraEffect from "../components/SakuraEffect";

function Dashboard() {
    const location = useLocation();
    const userdata = location.state || null;
    const [val, setVal] = useState(0);

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#F5E6D3] via-[#F2CDBB] to-[#E8B6A1] text-[#5B4636] px-4 py-10">
            <SakuraEffect />
            <div className="max-w-4xl mx-auto space-y-6">
                <header className="flex flex-wrap items-center justify-between gap-4 px-7 py-5 bg-white/25 backdrop-blur-xl border border-white/45 rounded-3xl shadow-lg">
                    <div>
                        <h1 className="text-3xl font-bold">Dashboard</h1>
                        <p className="text-sm text-[#7C6453] mt-1">
                            {userdata?.username ? `Welcome back, ${userdata.username}` : "Welcome to your workspace"}
                        </p>
                    </div>
                    <Link
                        to="/Task"
                        className="px-5 py-2.5 rounded-2xl bg-[#5B4636] text-[#FFFAF5] font-semibold text-sm shadow hover:bg-[#473629] transition"
                    >
                        Go to Tasks
                    </Link>
                </header>

                <div className="hidden p-7 bg-white/25 backdrop-blur-xl border border-white/45 rounded-3xl shadow-lg items-center justify-between gap-4">
                    <div>
                        <h2 className="text-lg font-semibold">Quick Counter</h2>
                        <p className="text-sm text-[#7C6453]">Current value: {val}</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setVal(val + 1)}
                        className="px-5 py-2.5 rounded-2xl bg-white/45 border border-white/65 font-semibold text-[#5B4636] shadow hover:bg-white/70 transition cursor-pointer"
                    >
                        Increment ({val})
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
