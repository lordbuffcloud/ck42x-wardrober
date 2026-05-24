"use client";

import { ClothingItem } from "@/db/schema";
import { ClothingItemCard } from "./ClothingItemCard";
import { useState, useMemo } from "react";
import { Search, Filter, X } from "lucide-react";

interface WardrobeViewProps {
  items: ClothingItem[];
}

export function WardrobeView({ items }: WardrobeViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterLayer, setFilterLayer] = useState<string>("all");
  const [filterWeather, setFilterWeather] = useState<string>("all");
  const [filterStyle, setFilterStyle] = useState<string>("all");
  const [filterAvailability, setFilterAvailability] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);

  // Get unique styles for filter dropdown
  const uniqueStyles = useMemo(() => {
    const styles = new Set(items.map((item) => item.style));
    return Array.from(styles).sort();
  }, [items]);

  // Filter items based on search and filters
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // Search filter
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        searchQuery === "" ||
        item.category.toLowerCase().includes(searchLower) ||
        item.style.toLowerCase().includes(searchLower) ||
        item.locationName.toLowerCase().includes(searchLower);

      // Layer filter
      const matchesLayer =
        filterLayer === "all" || item.layerLevel === Number(filterLayer);

      // Weather filter
      let matchesWeather = true;
      if (filterWeather !== "all") {
        const weather = Number(filterWeather);
        matchesWeather = Math.abs(item.weatherSuitability - weather) <= 2;
      }

      // Style filter
      const matchesStyle =
        filterStyle === "all" || item.style === filterStyle;

      // Availability filter
      const isInLaundry = item.isAvailable === false;
      let matchesAvailability = true;
      if (filterAvailability === "available") {
        matchesAvailability = !isInLaundry;
      } else if (filterAvailability === "laundry") {
        matchesAvailability = isInLaundry;
      }

      return matchesSearch && matchesLayer && matchesWeather && matchesStyle && matchesAvailability;
    });
  }, [items, searchQuery, filterLayer, filterWeather, filterStyle, filterAvailability]);

  const hasActiveFilters =
    filterLayer !== "all" ||
    filterWeather !== "all" ||
    filterStyle !== "all" ||
    filterAvailability !== "all" ||
    searchQuery !== "";

  const clearFilters = () => {
    setSearchQuery("");
    setFilterLayer("all");
    setFilterWeather("all");
    setFilterStyle("all");
    setFilterAvailability("all");
  };

  return (
    <div className="space-y-6">
      {/* Search and Filter Bar */}
      <div className="border border-border rounded-lg p-4 bg-muted/50 space-y-4">
        {/* Search Bar */}
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-subtle" />
            <input
              type="text"
              placeholder="Search by category, style, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-accent transition-all outline-none bg-bg"
            />
          </div>
          {/* Quick Laundry Filter */}
          <button
            onClick={() => {
              if (filterAvailability === "laundry") {
                setFilterAvailability("all");
              } else {
                setFilterAvailability("laundry");
                setShowFilters(false);
              }
            }}
            className={`px-4 py-2 border rounded-lg transition-all whitespace-nowrap ${
              filterAvailability === "laundry"
                ? "bg-orange-500 text-white border-orange-500"
                : "border-border hover:border-orange-500"
            }`}
          >
            🧺 Laundry
          </button>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-2 border rounded-lg transition-all flex items-center gap-2 ${
              showFilters || hasActiveFilters
                ? "bg-accent text-white border-accent"
                : "border-border hover:border-accent"
            }`}
          >
            <Filter className="w-4 h-4" />
            Filters
            {hasActiveFilters && !showFilters && (
              <span className="bg-white text-accent rounded-full w-5 h-5 text-xs flex items-center justify-center font-bold">
                !
              </span>
            )}
          </button>
        </div>

        {/* Filter Options */}
        {showFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-border">
            {/* Layer Filter */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Layer Level
              </label>
              <select
                value={filterLayer}
                onChange={(e) => setFilterLayer(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-accent transition-all outline-none bg-bg"
              >
                <option value="all">All Layers</option>
                <option value="0">Layer 0 (Base)</option>
                <option value="1">Layer 1 (Light)</option>
                <option value="2">Layer 2 (Mid)</option>
                <option value="3">Layer 3 (Bottom)</option>
                <option value="4">Layer 4 (Coat)</option>
              </select>
            </div>

            {/* Weather Filter */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Weather Suitability
              </label>
              <select
                value={filterWeather}
                onChange={(e) => setFilterWeather(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-accent transition-all outline-none bg-bg"
              >
                <option value="all">All Weather</option>
                <option value="1">Hot (1-3)</option>
                <option value="3">Warm (1-5)</option>
                <option value="5">Moderate (3-7)</option>
                <option value="7">Cool (5-9)</option>
                <option value="10">Cold (8-10)</option>
              </select>
            </div>

            {/* Style Filter */}
            <div>
              <label className="block text-sm font-medium mb-2">Style</label>
              <select
                value={filterStyle}
                onChange={(e) => setFilterStyle(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-accent transition-all outline-none bg-bg"
              >
                <option value="all">All Styles</option>
                {uniqueStyles.map((style) => (
                  <option key={style} value={style}>
                    {style.charAt(0).toUpperCase() + style.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* Availability Filter */}
            <div>
              <label className="block text-sm font-medium mb-2">Availability</label>
              <select
                value={filterAvailability}
                onChange={(e) => setFilterAvailability(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-accent transition-all outline-none bg-bg"
              >
                <option value="all">All Items</option>
                <option value="available">Available Only</option>
                <option value="laundry">In Laundry Only</option>
              </select>
            </div>
          </div>
        )}

        {/* Active Filters / Clear Button */}
        {hasActiveFilters && (
          <div className="flex items-center justify-between pt-2 border-t border-border">
            <div className="text-sm text-subtle">
              Showing {filteredItems.length} of {items.length} items
            </div>
            <button
              onClick={clearFilters}
              className="text-sm text-accent hover:opacity-80 transition-opacity flex items-center gap-1"
            >
              <X className="w-4 h-4" />
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="border border-border rounded-lg p-12 text-center bg-muted/50">
          <p className="text-subtle mb-2">No items match your filters</p>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-sm text-accent hover:opacity-80"
            >
              Clear filters to see all items
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <ClothingItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
