import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Calendar, Star, Ruler, CheckIcon } from "lucide-react";
import { PropertyTypeItem } from "@/types/Project";
import { useBooking } from "@/app/context/BookingContext";
interface ProjectCardProps {
    project: {
        id: string;
        projectId?: string;
        title: string;
        imageSrc: string;
        price: string;
        location: string;
        microLocation?: string;
        status?: string;
        type?: string;
        bedrooms?: string;
        completionDate?: string;
        developer?: string;
        amenities?: string[];
        startingPrice?: number;
        saleableMin?: number;
        saleableMax?: number;
        currentPhase?: string;
    };
    propertyTypes?: PropertyTypeItem[];
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, propertyTypes }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [imageLoaded, setImageLoaded] = useState(false);
    const router = useRouter();
    const { setBooking } = useBooking();
    const handleImageLoad = () => {
        setImageLoaded(true);
        setTimeout(() => setIsLoading(false), 300);
    };




    // Area summary (sq. ft.)
    let areaSummary = "";

    // First try project's saleableMin/Max
    if (
        typeof project.saleableMin === "number" &&
        typeof project.saleableMax === "number" &&
        isFinite(project.saleableMin) &&
        isFinite(project.saleableMax) &&
        project.saleableMin > 0 &&
        project.saleableMax > 0 &&
        project.saleableMin <= project.saleableMax
    ) {
        areaSummary = `${project.saleableMin} - ${project.saleableMax} sq. ft.`;
    } else if (propertyTypes && propertyTypes.length > 0) {
        // Then try propertyTypes
        let min = Infinity;
        let max = 0;

        propertyTypes.forEach((pt) => {
            if (pt.saleableAreaRange) {
                min = Math.min(min, pt.saleableAreaRange.min);
                max = Math.max(max, pt.saleableAreaRange.max);
            }
        });

        if (min !== Infinity && max > 0 && min <= max) {
            areaSummary = `${min} - ${max} sq. ft.`;
        }
    }



    // Amenities
    const amenities =
        project.amenities && project.amenities.length
            ? project.amenities
            : [];

    // Developer
    const developer = project.developer || "N/A";

    // View Details route (as in your working logic)
    const viewDetailsHref = project.projectId && project.currentPhase
        ? `/projects/${project.projectId}/phases/propertyTypes/?phaseId=${project.currentPhase}`
        : "#";

    return (
        <div className="group relative bg-white/70 backdrop-blur-lg rounded-2xl overflow-hidden shadow-xl hover:shadow-3xl transition-all duration-500 transform hover:-translate-y-2 hover:scale-[1.02] border border-white/20">
            {/* Gradient Border Effect */}
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-400 via-purple-400 to-blue-600 rounded-2xl opacity-0 group-hover:opacity-20 blur transition-opacity duration-500"></div>

            <div className="relative">
                {/* Image Container */}
                <div className="relative h-64 overflow-hidden">
                    {/* Loading Skeleton */}
                    {isLoading && (
                        <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-pulse">
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer"></div>
                        </div>
                    )}

                    {/* Project Image */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={project.imageSrc}
                        alt={project.title}
                        className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-110 ${imageLoaded ? "opacity-100" : "opacity-0"
                            }`}
                        onLoad={handleImageLoad}
                    />

                    {/* Overlay Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                    {/* Status Badge */}
                    {(
                        <div className="absolute top-4 left-4">
                            <span
                                className="px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm bg-green-500/80 text-white"
                            >
                                Ready to Move
                            </span>
                        </div>
                    )}

                    {/* Type Badge */}
                    {(
                        <div className="absolute top-4 right-4">
                            <span className="px-3 py-1 bg-blue-500/80 text-white rounded-full text-xs font-semibold backdrop-blur-sm">
                                Residential
                            </span>
                        </div>
                    )}

                    {/* Rating */}
                    <div className="absolute bottom-4 right-4 flex items-center space-x-1 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1">
                        <Star className="w-3 h-3 text-yellow-500 fill-current" />
                        <span className="text-xs font-semibold text-gray-800">
                            4.{Math.floor(Math.random() * 3) + 6}
                        </span>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                    {/* Title and Price */}
                    <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors duration-300">
                            {project.title}
                        </h3>
                        {/* Sq. Ft. */}
                        {areaSummary && (
                            <div className="flex items-center text-gray-600">
                                <Ruler className="w-4 h-4 mr-2 text-blue-500" />
                                <span className="text-sm">{areaSummary} </span>
                            </div>
                        )}
                        <p className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                            {project.price} <span className="text-gray-600 text-base font-normal">onwards</span>
                        </p>
                    </div>

                    {/* Details */}
                    <div className="space-y-2">
                        <div className="flex items-center text-gray-600">
                            <MapPin className="w-4 h-4 mr-2 text-blue-500" />
                            <span className="text-sm">
                                {project.microLocation ? `${project.microLocation}, ` : ""}
                                {project.location}
                            </span>
                        </div>


                        {/* Amenities */}
                        {amenities.length > 0 && (
                            <ul className="flex flex-wrap gap-2">
                                {amenities.map((amenity) => (
                                    <li
                                        key={amenity}
                                        className="flex items-center text-gray-600 text-xs bg-gray-100 px-2 py-1 rounded"
                                    >
                                        <CheckIcon className="h-3 w-3 mr-1 text-green-600" />
                                        {amenity}
                                    </li>
                                ))}
                            </ul>
                        )}
                        {project.completionDate && (
                            <div className="flex items-center text-gray-600">
                                <Calendar className="w-4 h-4 mr-2 text-blue-500" />
                                <span className="text-sm">Available from {project.completionDate}</span>
                            </div>
                        )}

                        {/* Developer */}
                        <div className="flex items-center text-gray-600">
                            <span className="font-semibold mr-2">Developer:</span>
                            <span className="text-sm">{developer}</span>
                        </div>

                    </div>

                    {/* Action Buttons */}
                    <div className="flex space-x-2 pt-4">
                        <Link href={viewDetailsHref} className="flex-1">
                            <button
                  className="flex-1 w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-lg font-medium hover:from-blue-600 hover:to-blue-800 transform hover:scale-105 transition-all duration-300 shadow-md hover:shadow-lg"
                  onClick={() => {
                   // 1) stash the Mongo _id into your context
                    setBooking({
                     projectId: project.id,           // <-- this is the Mongo _id
                     phaseId:   "", // <-- still your human code
                     unitTypeId: "",
                     unitId:     "",
                    });
                    // 2) navigate
                    router.push(viewDetailsHref);
                  }}
                >
                  View Details
                </button>
                        </Link>
                        <button className="px-4 py-2 border-2 border-blue-500 text-blue-600 rounded-lg font-medium hover:bg-blue-500 hover:text-white transition-all duration-300">
                            ♡
                        </button>
                    </div>
                </div>

                {/* 3D Perspective Effect */}
                <div className="absolute inset-0 rounded-2xl transform group-hover:perspective-1000 group-hover:rotateX-2 transition-transform duration-500 pointer-events-none"></div>
            </div>
        </div>
    );
};

export default ProjectCard;