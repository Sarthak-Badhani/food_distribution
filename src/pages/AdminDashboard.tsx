import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Heart, LogOut, Users, Package, Truck, TrendingUp, Shield
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, BarChart, Bar } from "recharts";

interface User {
  _id: string;
  name: string;
  email: string;
  role: "DONOR" | "RECEIVER" | "DRIVER" | "ADMIN";
  status?: string;
}

interface Donation {
  _id: string;
  donor?: { name: string };
  receiver?: { name: string };
  driver?: { name: string };
  category: string;
  quantity: number;
  unit: string;
  status: string;
  createdAt: string;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("donations");
  const [donations, setDonations] = useState<Donation[]>([]);
  const [stats, setStats] = useState<any>({
    totalUsers: 0,
    totalDonations: 0,
    activeDeliveries: 0,
    foodDistributed: 0,
    monthlyData: [],
  });

  // Fetch admin donations + stats
  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        // Fetch donations
        const donationRes = await fetch("http://localhost:5000/kindMeal/admin", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        });

        if (donationRes.status === 401) {
          toast.error("Unauthorized access — admin login required");
          navigate("/auth");
          return;
        }

        const donationData = await donationRes.json();
        if (donationData?.donations) {
          setDonations(donationData.donations);
        }

        // Fetch stats
        const statsRes = await fetch("http://localhost:5000/kindMeal/admin/stats", {
          method: "GET",
          credentials: "include",
        });
        if (!statsRes.ok) throw new Error(`Stats fetch failed: ${statsRes.status}`);
        const statsData = await statsRes.json();
        setStats(statsData);

      } catch (err) {
        console.error("Admin data fetch error:", err);
        toast.error("Unable to fetch admin data");
      }
    };

    fetchAdminData();
  }, [navigate]);

  const handleLogout = () => {
    toast.success("Logged out successfully");
    navigate("/auth");
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      MATCHED: "bg-blue-500 text-white",
      PICKED: "bg-yellow-400 text-black",
      DELIVERED: "bg-green-500 text-white",
      LISTED: "bg-gray-400 text-white",
    };
    return colors[status] || "bg-muted";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card shadow-soft">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">Kind Meal Admin</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Admin Dashboard</span>
            <Button variant="ghost" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle>Total Users</CardTitle><Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold">{stats.totalUsers}</div></CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle>Total Donations</CardTitle><Package className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold">{stats.totalDonations}</div></CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle>Active Deliveries</CardTitle><Truck className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold">{stats.activeDeliveries}</div></CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle>Food Distributed</CardTitle><TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold">{stats.foodDistributed} kg</div></CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:w-auto">
            <TabsTrigger value="donations">Donations</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Donations Tab */}
          <TabsContent value="donations" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Donation Management</CardTitle>
                <CardDescription>Monitor and manage all donations</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Donor</TableHead>
                      <TableHead>Receiver</TableHead>
                      <TableHead>Driver</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {donations.map((d) => (
                      <TableRow key={d._id}>
                        <TableCell>{d._id}</TableCell>
                        <TableCell>{d.donor?.name || "N/A"}</TableCell>
                        <TableCell>{d.receiver?.name || "N/A"}</TableCell>
                        <TableCell>{d.driver?.name || "N/A"}</TableCell>
                        <TableCell>{d.category}</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(d.status)}>{d.status}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Monthly Donation Trends</CardTitle>
                  <CardDescription>Number of donations per month</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={stats.monthlyData}>
                        <XAxis dataKey="_id" tickFormatter={(m) => `Month ${m}`} />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="total" stroke="#4ade80" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Monthly Donations (Bar View)</CardTitle>
                  <CardDescription>Same data shown in bar chart</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.monthlyData}>
                        <XAxis dataKey="_id" tickFormatter={(m) => `Month ${m}`} />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="total" fill="#60a5fa" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
