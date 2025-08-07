
import React from 'react';
import { Home, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin, Youtube } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-purple-900 text-white overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full animate-pulse"></div>
        <div className="absolute top-20 right-20 w-20 h-20 bg-white rounded-full animate-pulse animation-delay-200"></div>
        <div className="absolute bottom-20 left-1/4 w-16 h-16 bg-white rounded-full animate-pulse animation-delay-500"></div>
        <div className="absolute bottom-10 right-1/3 w-24 h-24 bg-white rounded-full animate-pulse animation-delay-700"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Home className="h-6 w-6" />
              </div>
              <h3 className="text-2xl font-bold">RELMS</h3>
            </div>
            <p className="text-blue-100 leading-relaxed">
              Home buying redefined! Purchasing your dream home just got easier and safer with our innovative platform.
            </p>
            <div className="flex space-x-4">
              {[Facebook, Twitter, Instagram, Linkedin, Youtube].map((Icon, index) => (
                <a
                  key={index}
                  href="#"
                  className="p-2 bg-white/10 rounded-lg hover:bg-white/20 hover:scale-110 transition-all duration-300 group"
                >
                  <Icon className="h-5 w-5 group-hover:text-blue-300 transition-colors duration-300" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-6 animate-fade-in animation-delay-200">
            <h4 className="text-lg font-semibold text-white">Quick Links</h4>
            <nav className="space-y-3">
              {[
                'Residential Properties',
                'Commercial Properties',
                'New Projects',
                'Ready to Move',
                'Investment Properties',
                'Property Search'
              ].map((link, index) => (
                <a
                  key={index}
                  href="#"
                  className="block text-blue-100 hover:text-white hover:translate-x-2 transition-all duration-300 relative group"
                >
                  <span className="absolute left-0 w-0 h-0.5 bg-blue-400 group-hover:w-full transition-all duration-300"></span>
                  {link}
                </a>
              ))}
            </nav>
          </div>

          {/* Services */}
          <div className="space-y-6 animate-fade-in animation-delay-500">
            <h4 className="text-lg font-semibold text-white">Our Services</h4>
            <nav className="space-y-3">
              {[
                'Property Consultation',
                'Home Loans',
                'Legal Assistance',
                'Property Management',
                'Investment Advisory',
                'Market Analysis'
              ].map((service, index) => (
                <a
                  key={index}
                  href="#"
                  className="block text-blue-100 hover:text-white hover:translate-x-2 transition-all duration-300 relative group"
                >
                  <span className="absolute left-0 w-0 h-0.5 bg-blue-400 group-hover:w-full transition-all duration-300"></span>
                  {service}
                </a>
              ))}
            </nav>
          </div>

          {/* Contact Info */}
          <div className="space-y-6 animate-fade-in animation-delay-700">
            <h4 className="text-lg font-semibold text-white">Contact Us</h4>
            <div className="space-y-4">
              <div className="flex items-start space-x-3 group cursor-pointer">
                <div className="p-2 bg-white/10 rounded-lg group-hover:bg-white/20 group-hover:scale-110 transition-all duration-300">
                  <MapPin className="h-5 w-5 text-blue-300" />
                </div>
                <div>
                  <p className="text-blue-100 group-hover:text-white transition-colors duration-300">
                    6th Floor, Techno India University, EM Block,<br />
                    Sector V, Bidhannagar, Kolkata, West Bengal 700091
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 group cursor-pointer">
                <div className="p-2 bg-white/10 rounded-lg group-hover:bg-white/20 group-hover:scale-110 transition-all duration-300">
                  <Phone className="h-5 w-5 text-blue-300" />
                </div>
                <p className="text-blue-100 group-hover:text-white transition-colors duration-300">
                  +91 XXXXX
                </p>
              </div>
              
              <div className="flex items-center space-x-3 group cursor-pointer">
                <div className="p-2 bg-white/10 rounded-lg group-hover:bg-white/20 group-hover:scale-110 transition-all duration-300">
                  <Mail className="h-5 w-5 text-blue-300" />
                </div>
                <p className="text-blue-100 group-hover:text-white transition-colors duration-300">
                  info@relms.com
                </p>
              </div>
            </div>

            {/* Newsletter Signup */}
            <div className="pt-4">
              <h5 className="text-white font-medium mb-3">Stay Updated</h5>
              <div className="flex">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-2 rounded-l-lg bg-white/10 border border-white/20 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300"
                />
                <button className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-r-lg font-medium hover:scale-105 transition-all duration-300">
                  Subscribe
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/20">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-blue-100 text-sm">
              © 2024 TBAI. All rights reserved. | Designed with ❤️ for better home buying experience
            </p>
            <div className="flex space-x-6 text-sm">
              <a href="#" className="text-blue-100 hover:text-white transition-colors duration-300">Privacy Policy</a>
              <a href="#" className="text-blue-100 hover:text-white transition-colors duration-300">Terms of Service</a>
              <a href="#" className="text-blue-100 hover:text-white transition-colors duration-300">Cookie Policy</a>
            </div>
          </div>
        </div>
      </div>

      {/* Animated gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>
    </footer>
  );
};

export default Footer;
