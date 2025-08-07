import React from 'react';
import { Home, Image } from 'lucide-react';
import { Skeleton } from "@/components/ui/skeleton"
// Project Card Loader
export const ProjectCardLoader: React.FC = () => {
  return (
    <div className="group relative bg-white/70 backdrop-blur-lg rounded-2xl overflow-hidden shadow-xl border border-white/20 animate-pulse">
      <div className="relative h-64 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer"></div>
        
        {/* Status Badge Skeleton */}
        <div className="absolute top-4 left-4">
          <div className="w-20 h-6 bg-white/30 rounded-full"></div>
        </div>

        {/* Type Badge Skeleton */}
        <div className="absolute top-4 right-4">
          <div className="w-16 h-6 bg-white/30 rounded-full"></div>
        </div>

        {/* Rating Skeleton */}
        <div className="absolute bottom-4 right-4">
          <div className="w-12 h-6 bg-white/30 rounded-full"></div>
        </div>

        {/* Loading Icon */}
        <div className="absolute inset-0 flex items-center justify-center">
             {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image className="w-12 h-12 text-gray-400 animate-pulse" />
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-4">
        {/* Title and Price */}
        <div>
          <div className="h-6 bg-gray-300 rounded w-3/4 mb-2"></div>
          <div className="h-8 bg-gray-300 rounded w-1/2"></div>
        </div>

        {/* Details */}
        <div className="space-y-2">
          <div className="flex items-center">
            <div className="w-4 h-4 bg-gray-300 rounded mr-2"></div>
            <div className="h-4 bg-gray-300 rounded w-32"></div>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-gray-300 rounded mr-2"></div>
            <div className="h-4 bg-gray-300 rounded w-24"></div>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-gray-300 rounded mr-2"></div>
            <div className="h-4 bg-gray-300 rounded w-28"></div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2 pt-4">
          <div className="flex-1 h-10 bg-gray-300 rounded-lg"></div>
          <div className="w-10 h-10 bg-gray-300 rounded-lg"></div>
        </div>
      </div>
    </div>
  );
};
// Property Details Tabs Loader
export const PropertyDetailsTabsLoader: React.FC = () => {
  return (
    <section className="py-16 bg-gradient-to-br from-slate-50 to-blue-50/30 relative overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Tab Navigation Skeleton */}
        <div className="flex flex-wrap justify-center mb-12">
          <div className="bg-white/70 backdrop-blur-xl border border-gray-200/50 rounded-2xl p-2 shadow-lg">
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-gray-200 animate-pulse">
                  <div className="w-4 h-4 bg-gray-300 rounded"></div>
                  <div className="w-16 h-4 bg-gray-300 rounded hidden sm:block"></div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tab Content Skeleton */}
        <div className="bg-white/70 backdrop-blur-xl border border-gray-200/50 rounded-3xl p-8 shadow-2xl">
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="h-8 bg-gray-300 rounded w-48 animate-pulse"></div>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-full animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded w-5/6 animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded w-4/6 animate-pulse"></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <div key={i} className="bg-gray-100 p-4 rounded-xl animate-pulse">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="w-5 h-5 bg-gray-300 rounded"></div>
                        <div className="h-4 bg-gray-300 rounded w-20"></div>
                      </div>
                      <div className="h-8 bg-gray-300 rounded w-16"></div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-gray-100 p-6 rounded-2xl animate-pulse">
                <div className="h-6 bg-gray-300 rounded w-32 mb-4"></div>
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                      <div className="h-4 bg-gray-300 rounded w-40"></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
// Full Page Loader
export const FullPageLoader: React.FC = () => {
  return (
    <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-50 to-indigo-100 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-blue-300/30 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 10}s`,
              animationDuration: `${8 + Math.random() * 6}s`
            }}
          />
        ))}
      </div>

      {/* Main Loader */}
      <div className="text-center space-y-6 relative z-10">
        {/* Spinning Logo */}
        <div className="relative">
          <div className="w-20 h-20 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Home className="w-8 h-8 text-blue-600 animate-pulse" />
          </div>
        </div>

        {/* Loading Text */}
        <div className="space-y-2">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent animate-pulse">
            Loading Premium Units
          </h2>
          <div className="flex items-center justify-center space-x-1">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-64 h-2 bg-blue-200 rounded-full overflow-hidden mx-auto">
          <div className="h-full bg-gradient-to-r from-blue-500 to-blue-700 rounded-full animate-pulse"></div>
        </div>
      </div>
    </div>
  );
};
// Skeleton Card Component
export const ProjectDetailSkeleton = () => {
  return (
    <div className="relative min-h-screen bg-gray-50 overflow-hidden">
      

      {/* Main content skeleton */}
      <div className="relative z-10 min-h-screen flex flex-col justify-center px-6 max-w-4xl">
        {/* Premium Project badge skeleton */}
        <div className="mb-6">
          <Skeleton className="w-32 h-8 rounded-full" />
        </div>

        {/* Project title skeleton */}
        <div className="mb-4">
          <Skeleton className="w-64 h-16" />
        </div>

        {/* Location skeleton */}
        <div className="mb-12">
          <Skeleton className="w-40 h-6" />
        </div>

        {/* Info cards grid skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* Configuration card */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border">
            <div className="flex items-center space-x-2 mb-3">
              <Skeleton className="w-5 h-5 rounded" />
              <Skeleton className="w-24 h-4" />
            </div>
            <Skeleton className="w-32 h-8" />
          </div>

          {/* Possession card */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border">
            <div className="flex items-center space-x-2 mb-3">
              <Skeleton className="w-5 h-5 rounded" />
              <Skeleton className="w-20 h-4" />
            </div>
            <Skeleton className="w-28 h-8" />
          </div>

          {/* Price Range card */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border">
            <div className="flex items-center space-x-2 mb-3">
              <Skeleton className="w-5 h-5 rounded" />
              <Skeleton className="w-20 h-4" />
            </div>
            <Skeleton className="w-36 h-8" />
          </div>

          {/* Developer card */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border">
            <div className="flex items-center space-x-2 mb-3">
              <Skeleton className="w-5 h-5 rounded" />
              <Skeleton className="w-18 h-4" />
            </div>
            <Skeleton className="w-16 h-8" />
          </div>
        </div>

        {/* Action buttons skeleton */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Skeleton className="w-48 h-12 rounded-lg" />
          <Skeleton className="w-44 h-12 rounded-lg" />
        </div>
      </div>

      {/* Background animated elements */}
      <div className="absolute inset-0 opacity-5">
        <Skeleton className="absolute top-20 left-20 w-32 h-32 rounded-full" />
        <Skeleton className="absolute top-40 right-20 w-20 h-20 rounded-full" />
        <Skeleton className="absolute bottom-40 left-1/4 w-16 h-16 rounded-full" />
        <Skeleton className="absolute bottom-20 right-1/3 w-24 h-24 rounded-full" />
      </div>
    </div>
  );
};
export const UnitsSkeletonLoader = () => {
  return (
    <div className="min-h-screen bg-gray-50 pt-[75px]">
      {/* Main content */}
      <div className="max-w-7xl bg-white mx-auto p-4 md:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main property image and details - Takes 2 columns on large screens */}
          <div className="lg:col-span-2 space-y-6">
            {/* Property image skeleton */}
            <div className="relative">
              <Skeleton className="w-full h-48 md:h-64 lg:h-80 xl:h-96 rounded-lg" />
            </div>

            {/* Property title and details */}
            <div className="space-y-4">
              {/* Title */}
              <div className="space-y-2">
                <Skeleton className="w-3/4 md:w-1/2 h-8 md:h-10" />
                <Skeleton className="w-full md:w-3/4 h-5" />
              </div>

              {/* Property metrics */}
              <div className="space-y-3">
                <div className="flex flex-wrap gap-4 md:gap-6">
                  <div className="flex items-center space-x-2">
                    <Skeleton className="w-4 h-4 rounded" />
                    <Skeleton className="w-20 h-4" />
                    <Skeleton className="w-16 h-4" />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Skeleton className="w-4 h-4 rounded" />
                    <Skeleton className="w-20 h-4" />
                    <Skeleton className="w-16 h-4" />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Skeleton className="w-4 h-4 rounded" />
                    <Skeleton className="w-24 h-4" />
                    <Skeleton className="w-16 h-4" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right sidebar - Additional images */}
          <div className="space-y-4">
            {/* Additional property images */}
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
              <Skeleton className="w-full h-24 md:h-32 rounded-lg" />
              <Skeleton className="w-full h-24 md:h-32 rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};