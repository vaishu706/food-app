import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Pizza, CheckCircle2, User, Heart, Building2 } from 'lucide-react'
import { Button } from './ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { toast } from './ui/sonner'
import { RadioGroup, RadioGroupItem } from './ui/radio-group'

export default function Signup() {
    const navigate = useNavigate()
    const [role, setRole] = useState('donor')
    const [loading, setLoading] = useState(false)

    const handleSignup = (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setTimeout(() => {
            setLoading(false)
            toast.success("Account created! Welcome to the movement.")
            navigate('/donor')
        }, 1000)
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-tr from-green-50 to-white">
            <div className="w-full max-w-md space-y-8 animate-in fade-in slide-in-from-top-4 duration-700">
                <div className="text-center space-y-2">
                    <div className="inline-flex p-3 bg-green-500 rounded-2xl shadow-lg mb-4">
                        <Pizza className="text-white" size={32} />
                    </div>
                    <h1 className="text-4xl font-black tracking-tight text-slate-900">Join FoodBridge</h1>
                    <p className="text-slate-500 font-medium">Start making an impact today.</p>
                </div>

                <Card className="border-0 shadow-2xl bg-white/80 backdrop-blur-xl">
                    <CardHeader>
                        <CardTitle className="text-2xl font-bold">Create Account</CardTitle>
                        <CardDescription>Choose your role and join our community</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSignup} className="space-y-6">
                            <div className="space-y-3">
                                <Label>I want to be a...</Label>
                                <RadioGroup defaultValue="donor" className="grid grid-cols-3 gap-4" onValueChange={setRole}>
                                    <div>
                                        <RadioGroupItem value="donor" id="donor" className="peer sr-only" />
                                        <Label
                                            htmlFor="donor"
                                            className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-white p-4 hover:bg-slate-50 peer-data-[state=checked]:border-green-500 peer-data-[state=checked]:text-green-700 cursor-pointer transition-all"
                                        >
                                            <User className="mb-2 h-6 w-6" />
                                            <span className="text-[10px] uppercase font-bold tracking-wider">Donor</span>
                                        </Label>
                                    </div>
                                    <div>
                                        <RadioGroupItem value="volunteer" id="volunteer" className="peer sr-only" />
                                        <Label
                                            htmlFor="volunteer"
                                            className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-white p-4 hover:bg-slate-50 peer-data-[state=checked]:border-green-500 peer-data-[state=checked]:text-green-700 cursor-pointer transition-all"
                                        >
                                            <Heart className="mb-2 h-6 w-6" />
                                            <span className="text-[10px] uppercase font-bold tracking-wider">Volunteer</span>
                                        </Label>
                                    </div>
                                    <div>
                                        <RadioGroupItem value="ngo" id="ngo" className="peer sr-only" />
                                        <Label
                                            htmlFor="ngo"
                                            className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-white p-4 hover:bg-slate-50 peer-data-[state=checked]:border-green-500 peer-data-[state=checked]:text-green-700 cursor-pointer transition-all"
                                        >
                                            <Building2 className="mb-2 h-6 w-6" />
                                            <span className="text-[10px] uppercase font-bold tracking-wider">NGO</span>
                                        </Label>
                                    </div>
                                </RadioGroup>
                            </div>

                            <div className="grid gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="fullname">Full Name</Label>
                                    <Input id="fullname" placeholder="John Doe" required />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input id="email" type="email" placeholder="john@example.com" required />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="password">Password</Label>
                                    <Input id="password" type="password" required />
                                </div>
                            </div>

                            <Button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 h-12 text-lg" disabled={loading}>
                                {loading ? "Creating Account..." : "Create Account"}
                            </Button>
                        </form>
                    </CardContent>
                    <CardFooter>
                        <p className="text-sm text-center w-full text-slate-500">
                            Already have an account? <Link to="/" className="text-green-600 font-bold hover:underline">Sign in</Link>
                        </p>
                    </CardFooter>
                </Card>
            </div>
        </div>
    )
}
