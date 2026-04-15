import React from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { Pizza, Heart, LayoutDashboard, UserCircle, LogOut } from 'lucide-react'
import { Button } from './ui/button'

export default function Root() {
    const location = useLocation()
    const isAuthPage = location.pathname === '/' || location.pathname === '/signup'

    if (isAuthPage) {
        return (
            <main className="min-h-screen bg-[#fafafa]">
                <Outlet />
            </main>
        )
    }

    return (
        <div className="min-h-screen flex flex-col bg-[#fdfdfd]">
            <nav className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="p-2 bg-orange-500 rounded-xl group-hover:rotate-12 transition-transform">
                            <Pizza className="text-white" size={24} />
                        </div>
                        <span className="text-2xl font-black tracking-tight text-slate-900">
                            Food<span className="text-orange-500">Bridge</span>
                        </span>
                    </Link>

                    <div className="hidden md:flex items-center gap-1">
                        <NavLink to="/donor" active={location.pathname === '/donor'}>Donor</NavLink>
                        <NavLink to="/volunteer" active={location.pathname === '/volunteer'}>Volunteer</NavLink>
                        <NavLink to="/ngo" active={location.pathname === '/ngo'}>NGO</NavLink>
                    </div>

                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" className="rounded-full">
                            <UserCircle size={24} className="text-slate-600" />
                        </Button>
                        <Link to="/">
                            <Button variant="outline" size="sm" className="gap-2 text-slate-600">
                                <LogOut size={16} /> Sign Out
                            </Button>
                        </Link>
                    </div>
                </div>
            </nav>

            <main className="flex-1 pb-12">
                <Outlet />
            </main>

            <footer className="border-t py-12 bg-slate-50">
                <div className="container mx-auto px-4 text-center space-y-4">
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <Heart className="text-red-500 fill-red-500" size={20} />
                        <span className="font-bold text-slate-900">Powered by Kindness & Technology</span>
                    </div>
                    <p className="text-slate-500 text-sm max-w-md mx-auto">
                        FoodBridge is a community-driven platform connecting surplus food with those in need to eliminate waste and hunger.
                    </p>
                </div>
            </footer>
        </div>
    )
}

function NavLink({ to, children, active }: { to: string, children: React.ReactNode, active: boolean }) {
    return (
        <Link to={to}>
            <Button
                variant={active ? "secondary" : "ghost"}
                className={`font-semibold ${active ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}
            >
                {children}
            </Button>
        </Link>
    )
}
