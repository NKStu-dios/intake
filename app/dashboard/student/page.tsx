"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClipboardList, Bookmark, CheckCircle, Clock } from "lucide-react";

interface Application {
  id: number;
  status: string;
  created_at: string;
  acceptance_deadline?: string;
  position: {
    id: number;
    title: string;
    duration: string;
    company: {
      company_name: string;
      city: string;
      state: string;
    };
  };
}

interface Notification {
  id: number;
  message: string;
  is_read: boolean;
  created_at: string;
}

const statusColors: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  potential: "bg-blue-100 text-blue-700",
  waitlist: "bg-yellow-100 text-yellow-700",
  accepted: "bg-green-100 text-green-700",
  confirmed: "bg-green-600 text-white",
  declined: "bg-red-100 text-red-700",
  expired: "bg-red-100 text-red-700",
  withdrawn: "bg-muted text-muted-foreground",
};

export default function StudentDashboard() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch("/applications"),
      apiFetch("/notifications"),
    ])
      .then(([apps, notifs]) => {
        setApplications(apps);
        setNotifications(notifs.slice(0, 3));
      })
      .finally(() => setLoading(false));
  }, []);

  const accepted = applications.filter((a) => a.status === "accepted");
  const pending = applications.filter((a) =>
    ["pending", "potential", "waitlist"].includes(a.status)
  );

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
      <div>
        <h1 className="text-2xl font-bold">
          {getGreeting()}, {getFirstName()} 👋
        </h1>
        {accepted.length > 0 && (
          <p className="text-muted-foreground mt-1">
            You have {accepted.length} acceptance{accepted.length > 1 ? "s" : ""} waiting for your confirmation.
          </p>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Total Applications</p>
            <p className="text-3xl font-bold mt-1">{applications.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Accepted</p>
            <p className="text-3xl font-bold mt-1 text-green-600">
              {accepted.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Pending Review</p>
            <p className="text-3xl font-bold mt-1 text-blue-600">
              {pending.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Unread Notifications</p>
            <p className="text-3xl font-bold mt-1">
              {notifications.filter((n) => !n.is_read).length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Acceptance alert */}
      {accepted.length > 0 && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-green-800">
                You've been accepted at{" "}
                {accepted[0].position.company.company_name}!
              </p>
              {accepted[0].acceptance_deadline && (
                <p className="text-sm text-green-700 mt-0.5">
                  Confirm your placement before your acceptance window expires.
                </p>
              )}
            </div>
          </div>
          <Link href="/dashboard/student/applications">
            <Button size="sm" className="shrink-0">
              Confirm Placement
            </Button>
          </Link>
        </div>
      )}

      {/* Recent applications */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">My Applications</h2>
          <Link href="/dashboard/student/applications">
            <Button variant="ghost" size="sm">
              View All →
            </Button>
          </Link>
        </div>

        {applications.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <ClipboardList className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No applications yet.</p>
              <Link href="/browse">
                <Button className="mt-4" size="sm">
                  Browse Positions
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {applications.slice(0, 5).map((app) => (
              <Card key={app.id}>
                <CardContent className="py-4 flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">
                      {app.position.title}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {app.position.company.company_name} ·{" "}
                      {app.position.company.city},{" "}
                      {app.position.company.state} ·{" "}
                      {app.position.duration.replace("_", " ")}
                    </p>
                  </div>
                  <Badge className={statusColors[app.status] || ""}>
                    {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                  </Badge>
                </CardContent>
              </Card>
            ))}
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
              <p className="text-muted-foreground text-sm">No notifications yet.</p>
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