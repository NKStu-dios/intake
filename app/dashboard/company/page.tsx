"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Briefcase, Users, CheckCircle, Clock, Plus } from "lucide-react";

interface Position {
  id: number;
  title: string;
  department: string;
  city?: string;
  duration: string;
  slots_total: number;
  slots_filled: number;
  status: string;
  applications_count: number;
  company: {
    city: string;
    state: string;
  };
}

interface Notification {
  id: number;
  message: string;
  is_read: boolean;
  created_at: string;
}

export default function CompanyDashboard() {
  const { user } = useAuth();
  const [positions, setPositions] = useState<Position[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch("/positions"),
      apiFetch("/notifications"),
    ])
      .then(([pos, notifs]) => {
        setPositions(pos);
        setNotifications(notifs.slice(0, 3));
      })
      .finally(() => setLoading(false));
  }, []);

  const activePositions = positions.filter((p) => p.status === "open");
  const totalApplicants = positions.reduce(
    (sum, p) => sum + (p.applications_count || 0),
    0
  );
  const totalFilled = positions.reduce((sum, p) => sum + p.slots_filled, 0);
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const getFirstName = () => user?.name.split(" ")[0] || "there";

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground text-sm">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {getGreeting()}, {getFirstName()} 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your positions and applicants from one place.
          </p>
        </div>
        <Link href="/dashboard/company/positions/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Post New Position
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Active Positions</p>
            <p className="text-3xl font-bold mt-1">{activePositions.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Total Applicants</p>
            <p className="text-3xl font-bold mt-1 text-blue-600">
              {totalApplicants}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Slots Filled</p>
            <p className="text-3xl font-bold mt-1 text-green-600">
              {totalFilled}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Notifications</p>
            <p className="text-3xl font-bold mt-1">{unreadCount}</p>
          </CardContent>
        </Card>
      </div>

      {/* Positions */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Your Positions</h2>
          <Link href="/dashboard/company/positions">
            <Button variant="ghost" size="sm">
              Manage All →
            </Button>
          </Link>
        </div>

        {positions.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Briefcase className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No positions posted yet.</p>
              <Link href="/dashboard/company/positions/new">
                <Button className="mt-4" size="sm">
                  Post Your First Position
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {positions.slice(0, 4).map((pos) => {
              const fillPercent = Math.round(
                (pos.slots_filled / pos.slots_total) * 100
              );
              return (
                <Card key={pos.id}>
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium">{pos.title}</p>
                          <Badge
                            className={
                              pos.status === "open"
                                ? "bg-green-100 text-green-700"
                                : "bg-muted text-muted-foreground"
                            }
                          >
                            {pos.status.toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {pos.department} ·{" "}
                          {pos.duration.replace("_", " ")} ·{" "}
                          {pos.applications_count || 0} applicants
                        </p>
                        {/* Progress bar */}
                        <div className="mt-3 flex items-center gap-3">
                          <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full"
                              style={{ width: `${fillPercent}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground shrink-0">
                            {pos.slots_filled}/{pos.slots_total} slots filled
                          </span>
                        </div>
                      </div>
                      <Link href={`/dashboard/company/positions/${pos.id}/applicants`}>
                        <Button variant="outline" size="sm" className="shrink-0">
                          View Applicants
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent notifications */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Notifications</h2>
          <Link href="/dashboard/notifications">
            <Button variant="ghost" size="sm">
              View All →
            </Button>
          </Link>
        </div>

        {notifications.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground text-sm">
                No notifications yet.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {notifications.map((notif) => (
              <Card key={notif.id}>
                <CardContent className="py-4 flex items-start gap-3">
                  <div
                    className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                      notif.is_read ? "bg-muted" : "bg-primary"
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{notif.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(notif.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}