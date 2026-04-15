import React, { useState, useEffect } from 'react'
import { PlusCircle, Utensils, MapPin, Clock, CheckCircle2 } from 'lucide-react'
import { Button } from './ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { donationService, type Donation } from '../../lib/supabase'
import { toast } from './ui/sonner'
import { Badge } from './ui/badge'

export default function DonorDashboard() {
    const [donations, setDonations] = useState<Donation[]>([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [formData, setFormData] = useState({
        food_name: '',
        quantity: '',
        expiry_time: '',
        location: '',
    })

    useEffect(() => {
        fetchDonations()
    }, [])

    async function fetchDonations() {
        try {
            const data = await donationService.getAll()
            setDonations(data)
        } finally {
            setLoading(false)
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setSubmitting(true)
        try {
            await donationService.create(formData)
            toast.success("Donation posted successfully!")
            setFormData({ food_name: '', quantity: '', expiry_time: '', location: '' })
            fetchDonations()
        } catch (error) {
            toast.error("Failed to post donation")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="container mx-auto p-4 max-w-4xl space-y-8 animate-in fade-in duration-700">
            <header className="space-y-2">
                <h1 className="text-4xl font-extrabold bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
                    Donor Dashboard
                </h1>
                <p className="text-muted-foreground">Share your surplus food and help reduce waste in your community.</p>
            </header>

            <div className="grid md:grid-cols-5 gap-8">
                <section className="md:col-span-2">
                    <Card className="border-2 border-orange-100 shadow-xl overflow-hidden">
                        <CardHeader className="bg-orange-50/50">
                            <CardTitle className="flex items-center gap-2">
                                <PlusCircle className="text-orange-500" size={20} />
                                Post New Donation
                            </CardTitle>
                            <CardDescription>Fill in the details for the food you want to share.</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="food_name">Food Name</Label>
                                    <Input
                                        id="food_name"
                                        placeholder="e.g., Veggie Biryani, Apples"
                                        value={formData.food_name}
                                        onChange={e => setFormData({ ...formData, food_name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="quantity">Quantity</Label>
                                    <Input
                                        id="quantity"
                                        placeholder="e.g., 5 servings, 2kg"
                                        value={formData.quantity}
                                        onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="expiry_time">Expiry info / Pickup by</Label>
                                    <Input
                                        id="expiry_time"
                                        placeholder="e.g., Today by 8 PM"
                                        value={formData.expiry_time}
                                        onChange={e => setFormData({ ...formData, expiry_time: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="location">Pickup Location</Label>
                                    <Input
                                        id="location"
                                        placeholder="Enter street or area"
                                        value={formData.location}
                                        onChange={e => setFormData({ ...formData, location: e.target.value })}
                                        required
                                    />
                                </div>
                                <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700" disabled={submitting}>
                                    {submitting ? "Posting..." : "Share Donation"}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </section>

                <section className="md:col-span-3 space-y-4">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <Utensils size={18} className="text-muted-foreground" />
                        Your Impact
                    </h2>
                    {loading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map(i => <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />)}
                        </div>
                    ) : donations.length === 0 ? (
                        <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed">
                            <p className="text-muted-foreground italic">No donations posted yet. Be the first to help!</p>
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {donations.map(donation => (
                                <Card key={donation.id} className="group hover:border-orange-200 transition-all cursor-default">
                                    <CardContent className="p-4 flex justify-between items-start">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-lg">{donation.food_name}</span>
                                                <Badge variant={donation.status === 'available' ? 'default' : 'secondary'}>
                                                    {donation.status}
                                                </Badge>
                                            </div>
                                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                                <span className="flex items-center gap-1"><MapPin size={14} /> {donation.location}</span>
                                                <span className="flex items-center gap-1"><Clock size={14} /> {donation.expiry_time}</span>
                                            </div>
                                        </div>
                                        {donation.status === 'completed' && <CheckCircle2 className="text-green-500" size={20} />}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    )
}
