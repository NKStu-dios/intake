"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Clock, Users } from "lucide-react";

interface Position {
  id: number;
  title: string;
  department: string;
  duration: string;
  work_type: string;
  slots_total: number;
  slots_filled: number;
  mentor_available: boolean;
  allowance_available: boolean;
  company: {
    company_name: string;
    city: string;
    state: string;
    is_verified: boolean;
  };
}

interface PaginatedResponse {
  data: Position[];
  current_page: number;
  last_page: number;
}

const nigerianStates = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa",
  "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti",
  "Enugu", "FCT", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina",
  "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo",
  "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
];

export default function BrowsePage() {
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    state: "",
    work_type: "",
    duration: "",
    field_required: "",
  });
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const fetchPositions = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.state) params.append("state", filters.state);
    if (filters.work_type) params.append("work_type", filters.work_type);
    if (filters.duration) params.append("duration", filters.duration);
    if (filters.field_required) params.append("field_required", filters.field_required);
    params.append("page", String(page));

    try {
      const data: PaginatedResponse = await apiFetch(`/browse?${params.toString()}`);
      setPositions(data.data);
      setLastPage(data.last_page);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPositions();
  }, [filters, page]);

  const clearFilters = () => {
    setFilters({ state: "", work_type: "", duration: "", field_required: "" });
    setPage(1);
  };

  const filtered = positions.filter((p) =>
    search === "" ||
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.company.company_name.toLowerCase().includes(search.toLowerCase()) ||
    p.department.toLowerCase().includes(search.toLowerCase())
  );

  const slotsLeft = (p: Position) => p.slots_total - p.slots_filled;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <Link href="/" className="text-xl font-bold shrink-0">
            Nextern
          </Link>
          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search companies, departments..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2 shrink-0">
            <Link href="/login">
              <Button variant="outline" size="sm">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 flex gap-8">
        {/* Sidebar filters */}
        <aside className="w-64 shrink-0">
          <div className="sticky top-24 space-y-6">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-sm uppercase tracking-wider">
                Filter Positions
              </p>
              {Object.values(filters).some(Boolean) && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* State */}
            <div className="space-y-2">
              <label className="text-sm font-medium">State</label>
              <select
                className="w-full border rounded-md px-3 py-2 text-sm bg-background"
                value={filters.state}
                onChange={(e) =>
                  setFilters({ ...filters, state: e.target.value })
                }
              >
                <option value="">All States</option>
                {nigerianStates.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Work type */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Work Type</label>
              <div className="flex flex-wrap gap-2">
                {["onsite", "hybrid", "remote"].map((type) => (
                  <button
                    key={type}
                    onClick={() =>
                      setFilters({
                        ...filters,
                        work_type: filters.work_type === type ? "" : type,
                      })
                    }
                    className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                      filters.work_type === type
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background border-border hover:bg-muted"
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Duration */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Duration</label>
              <div className="flex flex-wrap gap-2">
                {["3_months", "6_months"].map((d) => (
                  <button
                    key={d}
                    onClick={() =>
                      setFilters({
                        ...filters,
                        duration: filters.duration === d ? "" : d,
                      })
                    }
                    className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                      filters.duration === d
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background border-border hover:bg-muted"
                    }`}
                  >
                    {d.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            {/* Field */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Field of Study</label>
              <Input
                placeholder="e.g. Engineering"
                value={filters.field_required}
                onChange={(e) =>
                  setFilters({ ...filters, field_required: e.target.value })
                }
              />
            </div>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">
                {filtered.length} results
              </span>
              {filters.state && ` in ${filters.state}`}
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <p className="text-muted-foreground text-sm">Loading positions...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground">No positions found.</p>
              <button
                onClick={clearFilters}
                className="text-sm text-primary hover:underline mt-2"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((pos) => (
                <Card key={pos.id} className="hover:border-primary/50 transition-colors">
                  <CardContent className="py-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex gap-4 flex-1 min-w-0">
                        {/* Company avatar */}
                        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0 text-lg">
                          🏢
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm text-muted-foreground">
                              {pos.company.company_name}
                              {pos.company.is_verified && (
                                <span className="ml-1 text-primary">✓</span>
                              )}
                            </p>
                          </div>
                          <p className="font-semibold mt-0.5">{pos.title}</p>
                          <div className="flex flex-wrap gap-2 mt-2">
                            <Badge variant="outline" className="text-xs">
                              {pos.work_type.charAt(0).toUpperCase() + pos.work_type.slice(1)}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {pos.duration.replace("_", " ")}
                            </Badge>
                            {pos.mentor_available && (
                              <Badge variant="outline" className="text-xs">
                                Has Mentor
                              </Badge>
                            )}
                            {pos.allowance_available && (
                              <Badge variant="outline" className="text-xs">
                                Allowance
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {pos.company.city}, {pos.company.state}
                            </span>
                            <span className="flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              {slotsLeft(pos)} slot{slotsLeft(pos) !== 1 ? "s" : ""} left
                            </span>
                          </div>
                        </div>
                      </div>
                      <Link href={`/browse/${pos.id}`} className="shrink-0">
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Pagination */}
          {lastPage > 1 && (
            <div className="flex items-center justify-center gap-3 mt-8">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {page} of {lastPage}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page === lastPage}
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}