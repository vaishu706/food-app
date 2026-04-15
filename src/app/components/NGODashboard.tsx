import React, { useState, useEffect } from 'react'
import { Building2, Heart, Award, ArrowRight, ShieldCheck } from 'lucide-react'
import { Button } from './ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './ui/card'
import { donationService, type Donation } from '../../lib/supabase'
import { toast } from './ui/sonner'
import { Badge } from './ui/badge'
import { Progress } from './ui/progress'

export default function NGODashboard() {
    const [donations, setDonations] = useState<Donation[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchDonations()
    }, [])

    async function fetchDonations() {
        try {
            const data = await donationService.getAll()
            // NGOs might be interested in larger quantities or high impact
            setDonations(data.filter(d => d.status === 'available'))
        } finally {
            setLoading(false)
        }
    }

    async function handleClaim(id: string) {
        try {
            await donationService.claim(id)
            toast.success("Food rescue mission assigned to your organization!")
            fetchDonations()
        } catch (error) {
            toast.error("Failed to assign mission")
        }
    }

    return (
        <div className="container mx-auto p-4 max-w-6xl space-y-8 animate-in zoom-in duration-500">
            <header className="space-y-2">
                <h1 className="text-4xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    NGO Command Center
                </h1>
                <p className="text-muted-foreground">Manage large-scale food distribution and track your organization's impact.</p>
            </header>

            <div className="grid md:grid-cols-3 gap-6">
                <Card className="bg-blue-600 text-white border-0 shadow-lg hover:-translate-y-1 transition-transform">
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            Active Missions
                            <Building2 size={24} className="opacity-50" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold">12</div>
                        <p className="text-blue-100 text-sm mt-1">rescues in progress</p>
                    </CardContent>
                </Card>

                <Card className="bg-indigo-600 text-white border-0 shadow-lg hover:-translate-y-1 transition-transform">
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            Meals Distributed
                            <Heart size={24} className="opacity-50" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold">1,240</div>
                        <p className="text-indigo-100 text-sm mt-1">+24% from last month</p>
                    </CardContent>
                </Card>

                <Card className="bg-slate-900 text-white border-0 shadow-lg hover:-translate-y-1 transition-transform">
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            Eco impact
                            <Award size={24} className="opacity-50" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="flex justify-between text-sm">
                            <span>Goal: 2k meals</span>
                            <span>62%</span>
                        </div>
                        <Progress value={62} className="bg-slate-700" />
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-4">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                    <ShieldCheck size={24} className="text-blue-500" />
                    High Priority Rescues
                </h2>

                {loading ? (
                    <div className="space-y-4">
                        {[1, 2].map(i => <div key={i} className="h-32 bg-muted animate-pulse rounded-2xl" />)}
                    </div>
                ) : donations.length === 0 ? (
                    <div className="text-center py-20 bg-muted/20 rounded-2xl border-2 border-dashed">
                        <p className="text-muted-foreground">No urgent rescues at the moment. You're all caught up!</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {donations.map(donation => (
                            <Card key={donation.id} className="hover:shadow-md transition-shadow">
                                <CardContent className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-xl">{donation.food_name}</span>
                                            <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">NGO PRIORITY</Badge>
                                        </div>
                                        <p className="text-muted-foreground flex items-center gap-2 font-medium">
                                            {donation.quantity} • {donation.location}
                                        </p>
                                        <p className="text-xs text-slate-400 capitalize">posted at {new Date(donation.created_at).toLocaleTimeString()}</p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Button variant="outline" className="gap-2">
                                            Details
                                        </Button>
                                        <Button
                                            onClick={() => handleClaim(donation.id)}
                                            className="bg-blue-600 hover:bg-blue-700 gap-2"
                                        >
                                            Assign Mission <ArrowRight size={16} />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
