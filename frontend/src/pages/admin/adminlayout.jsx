import { Link, Outlet } from "react-router-dom";
import SakuraEffect from "../../components/SakuraEffect";

function Admin() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-[#F5E6D3] via-[#F2CDBB] to-[#E8B6A1] text-[#5B4636] px-4 py-8">
            <SakuraEffect />
            <div className="max-w-6xl mx-auto space-y-6">
                <nav className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 bg-white/25 backdrop-blur-xl border border-white/45 rounded-3xl shadow-lg">
                    <span className="font-bold text-lg">Admin Panel</span>
                    <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
                        <Link
                            to="Adashboard"
                            className="px-4 py-2 rounded-2xl bg-white/40 border border-white/60 hover:bg-white/70 transition"
                        >
                            Adashboard
                        </Link>
                        <Link
                            to="userdetails"
                            className="px-4 py-2 rounded-2xl bg-white/40 border border-white/60 hover:bg-white/70 transition"
                        >
                            User Details
                        </Link>
                        <Link
                            to="settings"
                            className="px-4 py-2 rounded-2xl bg-white/40 border border-white/60 hover:bg-white/70 transition"
                        >
                            Settings
                        </Link>
                        <Link
                            to="/Task"
                            className="px-4 py-2 rounded-2xl bg-[#5B4636] text-[#FFFAF5] hover:bg-[#473629] transition"
                        >
                            Tasks
                        </Link>
                    </div>
                </nav>
                <Outlet />
            </div>
        </div>
    );
}

export default Admin;
