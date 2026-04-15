import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Pizza, ArrowRight, Github } from 'lucide-react'
import { Button } from './ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { toast } from './ui/sonner'

export default function Login() {
    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        // Simple mock login for demo
        setTimeout(() => {
            setLoading(false)
            toast.success("Welcome back to FoodBridge!")
            navigate('/donor')
        }, 1000)
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-orange-50 to-white">
            <div className="w-full max-w-md space-y-8 animate-in fade-in zoom-in duration-700">
                <div className="text-center space-y-2">
                    <div className="inline-flex p-3 bg-orange-500 rounded-2xl shadow-lg mb-4">
                        <Pizza className="text-white" size={32} />
                    </div>
                    <h1 className="text-4xl font-black tracking-tight text-slate-900">FoodBridge</h1>
                    <p className="text-slate-500 font-medium">Connecting surplus to those in need.</p>
                </div>

                <Card className="border-0 shadow-2xl bg-white/80 backdrop-blur-xl">
                    <CardHeader className="space-y-1">
                        <CardTitle className="text-2xl font-bold">Sign In</CardTitle>
                        <CardDescription>Enter your email to access your dashboard</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <form onSubmit={handleLogin} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email address</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="bg-white/50"
                                />
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password">Password</Label>
                                    <Link to="#" className="text-xs text-orange-600 hover:underline">Forgot password?</Link>
                                </div>
                                <Input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="bg-white/50"
                                />
                            </div>
                            <Button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 h-12 text-lg" disabled={loading}>
                                {loading ? "Authenticating..." : "Sign In"}
                            </Button>
                        </form>

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
                            <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-muted-foreground">Or continue with</span></div>
                        </div>

                        <Button variant="outline" className="w-full gap-2 h-12">
                            <Github size={20} />
                            GitHub
                        </Button>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-4">
                        <p className="text-sm text-center text-slate-500">
                            Don't have an account? <Link to="/signup" className="text-orange-600 font-bold hover:underline">Sign up for free</Link>
                        </p>
                    </CardFooter>
                </Card>

                <p className="text-center text-xs text-slate-400 px-8">
                    By clicking continue, you agree to our <Link to="#" className="underline">Terms of Service</Link> and <Link to="#" className="underline">Privacy Policy</Link>.
                </p>
            </div>
        </div>
    )
}
