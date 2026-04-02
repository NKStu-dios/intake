"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  MapPin, Clock, Users, CheckCircle, Heart, ArrowLeft,
  Linkedin, Instagram, Globe
} from "lucide-react";

interface Position {
  id: number;
  title: string;
  department: string;
  field_required: string;
  slots_total: number;
  slots_filled: number;
  duration: string;
  work_days: string;
  work_type: string;
  work_style: string;
  mentor_available: boolean;
  allowance_available: boolean;
  allowance_amount?: number;
  requirements?: string;
  next_steps?: string[];
  application_deadline?: string;
  acceptance_window_days: number;
  status: string;
  company: {
    id: number;
    company_name: string;
    industry: string;
    city: string;
    state: string;
    description?: string;
    website?: string;
    linkedin_url?: string;
    instagram_url?: string;
    is_verified: boolean;
    accommodation_available: boolean;
  };
}

export default function PositionDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const [position, setPosition] = useState<Position | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [applied, setApplied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    apiFetch(`/positions/${id}`)
      .then((data) => setPosition(data))
      .finally(() => setLoading(false));
  }, [id]);

  const handleApply = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setApplying(true);
    setError(null);
    try {
      await apiFetch(`/positions/${id}/apply`, {
        method: "POST",
        body: JSON.stringify({ siwes_duration: position?.duration }),
      });
      setApplied(true);
      setSuccess("Application submitted successfully!");
    } catch (err: any) {
      setError(err?.message || err?.errors?.siwes_duration?.[0] || "Something went wrong.");
    } finally {
      setApplying(false);
    }
  };

  const handleSave = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setSaving(true);
    try {
      if (saved) {
        await apiFetch(`/positions/${id}/save`, { method: "DELETE" });
        setSaved(false);
      } else {
        await apiFetch(`/positions/${id}/save`, { method: "POST" });
        setSaved(true);
      }
    } catch (err: any) {
      setError(err?.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Loading...</p>
      </div>
    );
  }

  if (!position) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Position not found.</p>
      </div>
    );
  }

  const slotsLeft = position.slots_total - position.slots_filled;

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <div className="border-b sticky top-0 bg-background z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/browse" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" />
            Back to Browse
          </Link>
          <Link href="/" className="text-xl font-bold">Nextern</Link>
          <div className="flex gap-2">
            {!user && (
              <>
                <Link href="/login"><Button variant="outline" size="sm">Sign In</Button></Link>
                <Link href="/register"><Button size="sm">Get Started</Button></Link>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left - main content */}
        <div className="md:col-span-2 space-y-6">
          {/* Position header */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center text-2xl shrink-0">
                  🏢
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm text-muted-foreground">
                      {position.company.company_name}
                    </p>
                    {position.company.is_verified && (
                      <Badge className="bg-primary/10 text-primary text-xs">✓ Verified</Badge>
                    )}
                  </div>
                  <h1 className="text-2xl font-bold mt-1">{position.title}</h1>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <Badge variant="outline">{position.work_type.charAt(0).toUpperCase() + position.work_type.slice(1)}</Badge>
                    <Badge variant="outline">{position.duration.replace("_", " ")}</Badge>
                    {position.mentor_available && <Badge variant="outline">Has Mentor</Badge>}
                    {position.allowance_available && <Badge variant="outline">Allowance</Badge>}
                    {position.company.accommodation_available && <Badge variant="outline">Accommodation</Badge>}
                  </div>
                  <div className="flex items-center gap-1 mt-3 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    {position.company.city}, {position.company.state}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Position details */}
          <Card>
            <CardContent className="pt-6">
              <h2 className="font-semibold mb-4">Position Details</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                {[
                  { label: "Department", value: position.department },
                  { label: "Field Required", value: position.field_required },
                  { label: "Work Days", value: position.work_days },
                  { label: "Work Style", value: position.work_style.replace("_", " ") },
                  { label: "Mentor Available", value: position.mentor_available ? "Yes ✓" : "No" },
                  { label: "Monthly Allowance", value: position.allowance_available ? (position.allowance_amount ? `₦${position.allowance_amount.toLocaleString()}` : "Yes ✓") : "No" },
                  { label: "Accommodation", value: position.company.accommodation_available ? "Available" : "Not provided" },
                  { label: "SIWES Duration", value: position.duration.replace("_", " ") },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="text-muted-foreground">{item.label}</p>
                    <p className="font-medium mt-0.5">{item.value}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Requirements */}
          {(position.requirements || position.next_steps?.length) && (
            <Card>
              <CardContent className="pt-6">
                <h2 className="font-semibold mb-4">Application Requirements</h2>
                {position.requirements && (
                  <div className="space-y-2 mb-4">
                    {position.requirements.split("\n").filter(Boolean).map((req, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                        <span>{req}</span>
                      </div>
                    ))}
                  </div>
                )}
                {position.next_steps && position.next_steps.length > 0 && (
                  <>
                    <h3 className="font-medium text-sm mb-2 mt-4">Next Steps After Application</h3>
                    <div className="space-y-2">
                      {position.next_steps.map((step, i) => (
                        <div key={i} className="flex items-start gap-2 text-sm">
                          <span className="text-muted-foreground">⚠</span>
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* About company */}
          {position.company.description && (
            <Card>
              <CardContent className="pt-6">
                <h2 className="font-semibold mb-3">About the Company</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {position.company.description}
                </p>
                <div className="flex gap-3 mt-4">
                  {position.company.linkedin_url && (
                    <a href={position.company.linkedin_url} target="_blank" rel="noreferrer">
                      <Button variant="outline" size="sm">
                        <Linkedin className="w-4 h-4 mr-2" />LinkedIn
                      </Button>
                    </a>
                  )}
                  {position.company.instagram_url && (
                    <a href={position.company.instagram_url} target="_blank" rel="noreferrer">
                      <Button variant="outline" size="sm">
                        <Instagram className="w-4 h-4 mr-2" />Instagram
                      </Button>
                    </a>
                  )}
                  {position.company.website && (
                    <a href={position.company.website} target="_blank" rel="noreferrer">
                      <Button variant="outline" size="sm">
                        <Globe className="w-4 h-4 mr-2" />Website
                      </Button>
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right - apply card */}
        <div className="space-y-4">
          <Card className="sticky top-24">
            <CardContent className="pt-6 space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Slots available</p>
                <p className="font-semibold text-green-600">{slotsLeft} remaining</p>
              </div>
              {position.application_deadline && (
                <div>
                  <p className="text-sm text-muted-foreground">Application deadline</p>
                  <p className="font-semibold">
                    {new Date(position.application_deadline).toLocaleDateString()}
                  </p>
                </div>
              )}
              <div>
                <p className="text-sm text-muted-foreground">Acceptance window</p>
                <p className="font-semibold">{position.acceptance_window_days} days to confirm</p>
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}
              {success && <p className="text-sm text-green-600">{success}</p>}

              {position.status === "closed" ? (
                <div className="text-center py-2">
                  <Badge className="bg-muted text-muted-foreground">Position Closed</Badge>
                </div>
              ) : applied ? (
                <div className="text-center py-2">
                  <p className="text-sm text-green-600 font-medium">Application submitted ✓</p>
                </div>
              ) : (
                <Button className="w-full" onClick={handleApply} disabled={applying}>
                  {applying ? "Applying..." : "Apply for This Position"}
                </Button>
              )}

              <Button
                variant="outline"
                className="w-full"
                onClick={handleSave}
                disabled={saving}
              >
                <Heart className={`w-4 h-4 mr-2 ${saved ? "fill-current text-red-500" : ""}`} />
                {saved ? "Saved" : "Save for Later"}
              </Button>

              {!user && (
                <p className="text-xs text-center text-muted-foreground">
                  Already have an account?{" "}
                  <Link href="/login" className="text-primary hover:underline">
                    Sign in to apply
                  </Link>
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}