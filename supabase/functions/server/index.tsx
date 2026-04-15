import type { Context } from "hono";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Helper function to hash passwords (simple for demo)
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Helper function to generate a simple token
function generateToken(): string {
  return crypto.randomUUID();
}

// Helper function to calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of Earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distance in km
}

// Helper function to verify token and get user
async function verifyToken(token: string | undefined): Promise<any> {
  if (!token) return null;
  
  const session = await kv.get(`session:${token}`);
  if (!session) return null;
  
  const user = await kv.get(`user:${session.userId}`);
  return user;
}

// Health check endpoint
app.get("/make-server-431f3ff3/health", (c: Context) => {
  return c.json({ status: "ok" });
});

// Sign up endpoint
app.post("/make-server-431f3ff3/signup", async (c: Context) => {
  try {
    const { email, password, name, role, phone, address } = await c.req.json();
    
    if (!email || !password || !name || !role) {
      return c.json({ error: "Missing required fields" }, 400);
    }

    if (!["donor", "volunteer", "ngo"].includes(role)) {
      return c.json({ error: "Invalid role. Must be donor, volunteer, or ngo" }, 400);
    }

    // Check if user already exists
    const existingUser = await kv.get(`email:${email}`);
    if (existingUser) {
      return c.json({ error: "User with this email already exists" }, 400);
    }

    // Create user
    const userId = crypto.randomUUID();
    const hashedPassword = await hashPassword(password);
    
    const user = {
      id: userId,
      email,
      name,
      role,
      phone: phone || '',
      address: address || '',
      passwordHash: hashedPassword,
      createdAt: new Date().toISOString()
    };

    // Store user by ID and email
    await kv.set(`user:${userId}`, user);
    await kv.set(`email:${email}`, { userId });

    console.log('User created successfully:', userId);

    return c.json({ 
      message: "User created successfully",
      user: { id: userId, email, name, role }
    });
  } catch (error) {
    console.log('Error during signup:', error);
    return c.json({ error: "Internal server error during signup" }, 500);
  }
});

// Login endpoint
app.post("/make-server-431f3ff3/login", async (c: Context) => {
  try {
    const { email, password } = await c.req.json();
    
    if (!email || !password) {
      return c.json({ error: "Missing email or password" }, 400);
    }

    // Find user by email
    const emailData = await kv.get(`email:${email}`);
    if (!emailData) {
      return c.json({ error: "Invalid login credentials" }, 401);
    }

    const user = await kv.get(`user:${emailData.userId}`);
    if (!user) {
      return c.json({ error: "Invalid login credentials" }, 401);
    }

    // Verify password
    const hashedPassword = await hashPassword(password);
    if (user.passwordHash !== hashedPassword) {
      return c.json({ error: "Invalid login credentials" }, 401);
    }

    // Create session
    const token = generateToken();
    await kv.set(`session:${token}`, {
      userId: user.id,
      createdAt: new Date().toISOString()
    });

    console.log('User logged in successfully:', user.id);

    return c.json({ 
      accessToken: token,
      user: { 
        id: user.id, 
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone,
        address: user.address
      }
    });
  } catch (error) {
    console.log('Error during login:', error);
    return c.json({ error: "Internal server error during login" }, 500);
  }
});

// Get current user
app.get("/make-server-431f3ff3/user", async (c: Context) => {
  try {
    const token = c.req.header('Authorization')?.split(' ')[1];
    const user = await verifyToken(token);
    
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    return c.json({ 
      user: { 
        id: user.id, 
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone,
        address: user.address
      }
    });
  } catch (error) {
    console.log('Error getting user:', error);
    return c.json({ error: "Internal server error while getting user" }, 500);
  }
});

// Create food listing (donors only)
app.post("/make-server-431f3ff3/listings", async (c: Context) => {
  try {
    const token = c.req.header('Authorization')?.split(' ')[1];
    const user = await verifyToken(token);
    
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    if (user.role !== 'donor') {
      return c.json({ error: "Only donors can create listings" }, 403);
    }

    const { foodType, quantity, servings, freshnessHours, pickupLocation, latitude, longitude, description } = await c.req.json();
    
    if (!foodType || !quantity || !servings || !freshnessHours || !pickupLocation || latitude === undefined || longitude === undefined) {
      return c.json({ error: "Missing required fields" }, 400);
    }

    const listingId = `listing:${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const expiryTime = new Date(Date.now() + freshnessHours * 60 * 60 * 1000).toISOString();
    const isHighImpact = servings >= 20;

    const listing = {
      id: listingId,
      donorId: user.id,
      donorName: user.name,
      donorPhone: user.phone,
      foodType,
      quantity,
      servings,
      freshnessHours,
      expiryTime,
      pickupLocation,
      latitude,
      longitude,
      description: description || '',
      status: 'posted',
      isHighImpact,
      createdAt: new Date().toISOString(),
      claimedBy: null,
      claimedAt: null,
      completedAt: null
    };

    await kv.set(listingId, listing);

    console.log('Listing created:', listingId);

    return c.json({ listing });
  } catch (error) {
    console.log('Error creating listing:', error);
    return c.json({ error: "Internal server error while creating listing" }, 500);
  }
});

// Get all active listings (with location sorting and expiry filtering)
app.get("/make-server-431f3ff3/listings", async (c: Context) => {
  try {
    const lat = c.req.query('lat');
    const lon = c.req.query('lon');
    const userLat = lat ? parseFloat(lat) : null;
    const userLon = lon ? parseFloat(lon) : null;

    // Get all listings
    const allListings = await kv.getByPrefix('listing:');
    const now = new Date();

    // Filter out expired and completed listings
    let activeListings = allListings.filter((listing: any) => {
      const isExpired = new Date(listing.expiryTime) < now;
      const isCompleted = listing.status === 'completed';
      return !isExpired && !isCompleted;
    });

    // Calculate distances if user location is provided
    if (userLat !== null && userLon !== null) {
      activeListings = activeListings.map((listing: any) => ({
        ...listing,
        distance: calculateDistance(userLat, userLon, listing.latitude, listing.longitude)
      }));

      // Sort by distance
      activeListings.sort((a: any, b: any) => a.distance - b.distance);
    } else {
      // Sort by creation time (newest first) if no location provided
      activeListings.sort((a: any, b: any) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    return c.json({ listings: activeListings });
  } catch (error) {
    console.log('Error getting listings:', error);
    return c.json({ error: "Internal server error while getting listings" }, 500);
  }
});

// Get listings created by current donor
app.get("/make-server-431f3ff3/my-listings", async (c: Context) => {
  try {
    const token = c.req.header('Authorization')?.split(' ')[1];
    const user = await verifyToken(token);
    
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const allListings = await kv.getByPrefix('listing:');
    const myListings = allListings
      .filter((listing: any) => listing.donorId === user.id)
      .sort((a: any, b: any) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

    return c.json({ listings: myListings });
  } catch (error) {
    console.log('Error getting my listings:', error);
    return c.json({ error: "Internal server error while getting my listings" }, 500);
  }
});

// Get listings claimed by current user (volunteer or NGO)
app.get("/make-server-431f3ff3/my-claims", async (c: Context) => {
  try {
    const token = c.req.header('Authorization')?.split(' ')[1];
    const user = await verifyToken(token);
    
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const allListings = await kv.getByPrefix('listing:');
    const myClaims = allListings
      .filter((listing: any) => listing.claimedBy === user.id)
      .sort((a: any, b: any) => 
        new Date(b.claimedAt || b.createdAt).getTime() - new Date(a.claimedAt || a.createdAt).getTime()
      );

    return c.json({ listings: myClaims });
  } catch (error) {
    console.log('Error getting my claims:', error);
    return c.json({ error: "Internal server error while getting my claims" }, 500);
  }
});

// Claim a listing (volunteers and NGOs)
app.put("/make-server-431f3ff3/listings/:id/claim", async (c: Context) => {
  try {
    const token = c.req.header('Authorization')?.split(' ')[1];
    const user = await verifyToken(token);
    
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    if (user.role === 'donor') {
      return c.json({ error: "Donors cannot claim listings" }, 403);
    }

    const listingId = c.req.param('id');
    const listing = await kv.get(`listing:${listingId}`);

    if (!listing) {
      return c.json({ error: "Listing not found" }, 404);
    }

    if (listing.status !== 'posted') {
      return c.json({ error: "Listing already claimed" }, 400);
    }

    // Check if expired
    if (new Date(listing.expiryTime) < new Date()) {
      return c.json({ error: "Listing has expired" }, 400);
    }

    const updatedListing = {
      ...listing,
      status: 'claimed',
      claimedBy: user.id,
      claimedByName: user.name,
      claimedByPhone: user.phone,
      claimedAt: new Date().toISOString()
    };

    await kv.set(`listing:${listingId}`, updatedListing);

    console.log('Listing claimed:', listingId, 'by', user.id);

    return c.json({ listing: updatedListing });
  } catch (error) {
    console.log('Error claiming listing:', error);
    return c.json({ error: "Internal server error while claiming listing" }, 500);
  }
});

// Mark listing as completed
app.put("/make-server-431f3ff3/listings/:id/complete", async (c: Context) => {
  try {
    const token = c.req.header('Authorization')?.split(' ')[1];
    const user = await verifyToken(token);
    
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const listingId = c.req.param('id');
    const listing = await kv.get(`listing:${listingId}`);

    if (!listing) {
      return c.json({ error: "Listing not found" }, 404);
    }

    // Only the donor or the claimer can mark as completed
    if (listing.donorId !== user.id && listing.claimedBy !== user.id) {
      return c.json({ error: "Unauthorized to complete this listing" }, 403);
    }

    if (listing.status === 'completed') {
      return c.json({ error: "Listing already completed" }, 400);
    }

    const updatedListing = {
      ...listing,
      status: 'completed',
      completedAt: new Date().toISOString()
    };

    await kv.set(`listing:${listingId}`, updatedListing);

    console.log('Listing completed:', listingId);

    return c.json({ listing: updatedListing });
  } catch (error) {
    console.log('Error completing listing:', error);
    return c.json({ error: "Internal server error while completing listing" }, 500);
  }
});

Deno.serve(app.fetch);