import React, { useState, useRef, useEffect } from 'react';
import { Search, MapPin, Home, DollarSign } from 'lucide-react';

const SearchBar: React.FC = () => {
  const [isLocationFocused, setIsLocationFocused] = useState(false);
  const [isPriceFocused, setIsPriceFocused] = useState(false);
  const [locationValue, setLocationValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const suggestions = [
    'Mumbai, Maharashtra',
    'Delhi, NCR',
    'Kolkata, West Bengal',
    'Bangalore, Karnataka',
    'Pune, Maharashtra',
    'Chennai, Tamil Nadu',
    'Hyderabad, Telangana'
  ];

  const filteredSuggestions = suggestions.filter(suggestion =>
    suggestion.toLowerCase().includes(locationValue.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div 
      ref={searchRef}
      className="relative max-w-4xl mx-auto transform hover:scale-105 transition-all duration-500"
    >
      {/* Main Search Container */}
      <div className="relative bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-2 shadow-2xl hover:shadow-3xl transition-all duration-500 hover:bg-white/15 group">
        {/* Glow Effect */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-400 via-purple-400 to-blue-600 rounded-2xl opacity-0 group-hover:opacity-30 blur transition-opacity duration-500"></div>
        
        <div className="relative flex flex-col md:flex-row items-stretch md:items-center gap-2 md:gap-0">
          {/* Property Type Dropdown */}
          <div className="flex-1 relative">
            <div className="flex items-center px-4 py-3 rounded-xl hover:bg-white/10 transition-colors duration-300">
              <Home className="w-5 h-5 text-blue-300 mr-3" />
              <select className="bg-transparent text-white placeholder-blue-200 flex-1 outline-none cursor-pointer">
                <option value="residential" className="text-gray-800">Residential</option>
                <option value="commercial" className="text-gray-800">Commercial</option>
                <option value="plots" className="text-gray-800">Plots</option>
              </select>
            </div>
          </div>

          {/* Divider */}
          <div className="hidden md:block w-px h-12 bg-white/20"></div>

          {/* Location Input */}
          <div className="flex-1 relative">
            <div className={`flex items-center px-4 py-3 rounded-xl transition-all duration-300 ${
              isLocationFocused ? 'bg-white/15 ring-2 ring-blue-400/50' : 'hover:bg-white/10'
            }`}>
              <MapPin className="w-5 h-5 text-blue-300 mr-3" />
              <input
                type="text"
                placeholder="Enter Location / Project / Society"
                value={locationValue}
                onChange={(e) => {
                  setLocationValue(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => {
                  setIsLocationFocused(true);
                  setShowSuggestions(true);
                }}
                onBlur={() => setIsLocationFocused(false)}
                className="bg-transparent text-white placeholder-blue-200 flex-1 outline-none"
              />
            </div>
          </div>

          {/* Divider */}
          <div className="hidden md:block w-px h-12 bg-white/20"></div>

          {/* Budget Range */}
          <div className="flex-1 relative">
            <div className={`flex items-center px-4 py-3 rounded-xl transition-all duration-300 ${
              isPriceFocused ? 'bg-white/15 ring-2 ring-blue-400/50' : 'hover:bg-white/10'
            }`}>
              <DollarSign className="w-5 h-5 text-blue-300 mr-3" />
              <select 
                className="bg-transparent text-white placeholder-blue-200 flex-1 outline-none cursor-pointer"
                onFocus={() => setIsPriceFocused(true)}
                onBlur={() => setIsPriceFocused(false)}
              >
                <option value="" className="text-gray-800">Budget Range</option>
                <option value="0-25" className="text-gray-800">₹0 - 25 Lakhs</option>
                <option value="25-50" className="text-gray-800">₹25 - 50 Lakhs</option>
                <option value="50-100" className="text-gray-800">₹50 Lakhs - 1 Crore</option>
                <option value="100+" className="text-gray-800">₹1 Crore+</option>
              </select>
            </div>
          </div>

          {/* Search Button */}
          <button className="bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white px-8 py-3 rounded-xl font-semibold flex items-center justify-center space-x-2 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl min-w-[120px]">
            <Search className="w-5 h-5" />
            <span className="hidden sm:inline">Search</span>
          </button>
        </div>
      </div>

      {/* Search Suggestions Dropdown */}
      {showSuggestions && locationValue && filteredSuggestions.length > 0 && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-white/95 backdrop-blur-xl border border-white/20 rounded-xl shadow-2xl overflow-hidden z-30 animate-fade-in">
          {filteredSuggestions.map((suggestion, index) => (
            <button
              key={index}
              className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors duration-200 flex items-center space-x-3 text-gray-700"
              onClick={() => {
                setLocationValue(suggestion);
                setShowSuggestions(false);
              }}
            >
              <MapPin className="w-4 h-4 text-blue-500" />
              <span>{suggestion}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchBar;