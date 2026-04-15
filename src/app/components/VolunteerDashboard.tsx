import React, { useState, useEffect } from 'react'
import { Search, MapPin, Clock, HandHelping, Filter } from 'lucide-react'
import { Button } from './ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './ui/card'
import { Input } from './ui/input'
import { donationService, type Donation } from '../../lib/supabase'
import { toast } from './ui/sonner'
import { Badge } from './ui/badge'

export default function VolunteerDashboard() {
    const [donations, setDonations] = useState<Donation[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')

    useEffect(() => {
        fetchDonations()
    }, [])

    async function fetchDonations() {
        try {
            const data = await donationService.getAll()
            setDonations(data.filter(d => d.status === 'available'))
        } finally {
            setLoading(false)
        }
    }

    async function handleClaim(id: string) {
        try {
            await donationService.claim(id)
            toast.success("Food rescue mission claimed!")
            fetchDonations()
        } catch (error) {
            toast.error("Failed to claim donation")
        }
    }

    const filteredDonations = donations.filter(d =>
        d.food_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.location.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="container mx-auto p-4 max-w-6xl space-y-8 animate-in slide-in-from-bottom duration-700">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-2">
                    <h1 className="text-4xl font-extrabold bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent">
                        Rescue Feed
                    </h1>
                    <p className="text-muted-foreground">Nearby surplus food waiting for a hero like you.</p>
                </div>

                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                    <Input
                        placeholder="Search by food or location..."
                        className="pl-10"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
            </header>

            {loading ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-48 bg-muted animate-pulse rounded-xl" />)}
                </div>
            ) : filteredDonations.length === 0 ? (
                <div className="text-center py-20 bg-muted/20 rounded-2xl border-2 border-dashed">
                    <Utensils className="mx-auto text-muted-foreground mb-4 opacity-20" size={64} />
                    <p className="text-xl font-medium text-muted-foreground">All food has been rescued! Check back soon.</p>
                </div>
            ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredDonations.map(donation => (
                        <Card key={donation.id} className="overflow-hidden border-2 hover:border-green-200 transition-all flex flex-col hover:shadow-lg">
                            <CardHeader className="bg-emerald-50/30 pb-4">
                                <div className="flex justify-between items-start mb-1">
                                    <Badge variant="outline" className="text-emerald-700 border-emerald-200 bg-emerald-50">
                                        Available
                                    </Badge>
                                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                                        <Clock size={12} /> {donation.expiry_time}
                                    </span>
                                </div>
                                <CardTitle className="text-xl">{donation.food_name}</CardTitle>
                                <CardDescription className="flex items-center gap-1">
                                    <MapPin size={14} className="shrink-0" /> {donation.location}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="pt-4 flex-1">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="p-2 bg-green-100 rounded-lg text-green-700">
                                        <HandHelping size={20} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold">{donation.quantity}</p>
                                        <p className="text-xs text-muted-foreground">ready for pickup</p>
                                    </div>
                                </div>
                            </CardContent>
                            <CardFooter className="bg-muted/5 p-4 border-t">
                                <Button
                                    onClick={() => handleClaim(donation.id)}
                                    className="w-full bg-emerald-600 hover:bg-emerald-700 font-bold"
                                >
                                    I'll Rescue This
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}

function Utensils(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
            <path d="M7 2v20" />
            <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
        </svg>
    )
}
