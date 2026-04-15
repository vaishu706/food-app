import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Donation = {
    id: string;
    food_name: string;
    quantity: string;
    expiry_time: string;
    location: string;
    status: 'available' | 'claimed' | 'completed';
    donor_id?: string;
    created_at: string;
};

export const donationService = {
    async getAll() {
        const { data, error } = await supabase
            .from('donations')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data as Donation[];
    },

    async create(donation: Omit<Donation, 'id' | 'created_at' | 'status'>) {
        const { data, error } = await supabase
            .from('donations')
            .insert([{ ...donation, status: 'available' }])
            .select();
        if (error) throw error;
        return data[0] as Donation;
    },

    async claim(id: string) {
        const { data, error } = await supabase
            .from('donations')
            .update({ status: 'claimed' })
            .eq('id', id)
            .select();
        if (error) throw error;
        return data[0] as Donation;
    },

    async complete(id: string) {
        const { data, error } = await supabase
            .from('donations')
            .update({ status: 'completed' })
            .eq('id', id)
            .select();
        if (error) throw error;
        return data[0] as Donation;
    },
};
