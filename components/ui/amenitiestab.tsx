"use client";

import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { 
  Wifi, Car, Home, Shield, Zap, Trees, 
  Dumbbell, Building2,
} from 'lucide-react';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs";

const recreationAmenities = [
  {
    name: 'Swimming Pool',
    icon: <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs">🏊</div>,
    image: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=400&h=300&fit=crop'
  },
  {
      name: 'Gymnasium',
      icon: <Dumbbell className="w-6 h-6 text-orange-500" />,
      image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=300&fit=crop'
    },
    {
      name: 'Garden',
      icon: <Trees className="w-6 h-6 text-green-500" />,
      image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&h=300&fit=crop'
    },
    {
      name: 'Children Play Area',
      icon: <div className="w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center text-white text-xs">🎮</div>,
      image: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&h=300&fit=crop'
    }
];

const securityAmenities = [
    {
      name: '24/7 Security',
      icon: <Shield className="w-6 h-6 text-red-500" />,
      image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop'
    },
    {
      name: 'CCTV Surveillance',
      icon: <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center text-white text-xs">📹</div>,
      image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=400&h=300&fit=crop'
    },
    {
      name: 'Intercom System',
      icon: <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs">📞</div>,
      image: 'https://images.unsplash.com/photo-1423666639041-f56000c27a9a?w=400&h=300&fit=crop'
    },
    {
      name: 'Gated Community',
      icon: <Building2 className="w-6 h-6 text-gray-600" />,
      image: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=400&h=300&fit=crop'
    }
  ];

    const utilitiesAmenities = [
    {
      name: 'Power Backup',
      icon: <Zap className="w-6 h-6 text-yellow-500" />,
      image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=400&h=300&fit=crop'
    },
    {
      name: 'Water Supply',
      icon: <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs">💧</div>,
      image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop'
    },
    {
      name: 'Waste Management',
      icon: <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-xs">♻️</div>,
      image: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=400&h=300&fit=crop'
    },
    {
      name: 'High Speed Internet',
      icon: <Wifi className="w-6 h-6 text-blue-500" />,
      image: 'https://images.unsplash.com/photo-1606868306217-dbf5046868d2?w=400&h=300&fit=crop'
    }
  ];
    const othersAmenities = [
    {
      name: 'Parking',
      icon: <Car className="w-6 h-6 text-blue-500" />,
      image: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=400&h=300&fit=crop'
    },
    {
      name: 'Toilet',
      icon: <Home className="w-6 h-6 text-gray-600" />,
      image: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?w=400&h=300&fit=crop'
    },
    {
      name: 'Balcony',
      icon: <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs">🏠</div>,
      image: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=400&h=300&fit=crop'
    },
    {
      name: 'Elevator',
      icon: <div className="w-6 h-6 bg-gray-500 rounded-full flex items-center justify-center text-white text-xs">🏢</div>,
      image: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=400&h=300&fit=crop'
    }
  ];
// ... other amenity arrays (securityAmenities, utilitiesAmenities, othersAmenities)

type Amenity = {
  name: string;
  icon: React.ReactNode;
  image: string;
};

const AmenityCard = ({ amenity }: { amenity: Amenity }) => (
  <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-0 shadow-md overflow-hidden">
    <CardContent className="p-0">
      <div className="relative overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={amenity.image}
          alt={amenity.name}
          className="w-full h-32 object-cover group-hover:scale-110 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
        <div className="absolute bottom-3 left-3 flex items-center space-x-2">
          {amenity.icon}
          <span className="text-white font-medium text-sm">{amenity.name}</span>
        </div>
      </div>
    </CardContent>
  </Card>
);

export default function AmenitiesTab() {
  return (
    <section className="py-20 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12 animate-fade-in">
          <h3 className="text-4xl font-bold text-gray-800 mb-4">World-Class Amenities</h3>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Experience luxury living with our comprehensive range of modern amenities designed for your comfort and convenience.
          </p>
        </div>

        <div className="animate-fade-in animation-delay-300">
          <Tabs defaultValue="recreation" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-8 bg-white shadow-lg border h-14">
              <TabsTrigger 
                value="recreation" 
                className="text-lg font-medium data-[state=active]:bg-blue-600 data-[state=active]:text-white"
              >
                Recreation
              </TabsTrigger>
              <TabsTrigger 
                value="security" 
                className="text-lg font-medium data-[state=active]:bg-blue-600 data-[state=active]:text-white"
              >
                Security
              </TabsTrigger>
              <TabsTrigger 
                value="utilities" 
                className="text-lg font-medium data-[state=active]:bg-blue-600 data-[state=active]:text-white"
              >
                Utilities
              </TabsTrigger>
              <TabsTrigger 
                value="others" 
                className="text-lg font-medium data-[state=active]:bg-blue-600 data-[state=active]:text-white"
              >
                Others
              </TabsTrigger>
            </TabsList>

            <TabsContent value="recreation" className="mt-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {recreationAmenities.map((amenity, index) => (
                  <div key={index} className="animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                    <AmenityCard amenity={amenity} />
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="security" className="mt-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {securityAmenities.map((amenity, index) => (
                  <div key={index} className="animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                    <AmenityCard amenity={amenity} />
                  </div>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="utilities" className="mt-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {utilitiesAmenities.map((amenity, index) => (
                  <div key={index} className="animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                    <AmenityCard amenity={amenity} />
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="others" className="mt-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {othersAmenities.map((amenity, index) => (
                  <div key={index} className="animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                    <AmenityCard amenity={amenity} />
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </section>
  );
}

