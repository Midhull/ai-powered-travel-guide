import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import { ArrowRight, MapPin, Star, Clock } from "lucide-react";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import baliImage from "@/assets/destination-bali.jpg";
import icelandImage from "@/assets/destination-iceland.jpg";
import tokyoImage from "@/assets/destination-tokyo.jpg";
import peruImage from "@/assets/destination-peru.jpg";

const destinations = [
  {
    id: 1,
    name: "Bali, Indonesia",
    image: baliImage,
    rating: 4.9,
    duration: "7-10 days",
    tags: ["Tropical", "Culture", "Adventure"],
    description: "Rice terraces, ancient temples, and pristine beaches await in this spiritual paradise.",
  },
  {
    id: 2,
    name: "Iceland",
    image: icelandImage,
    rating: 4.8,
    duration: "5-7 days",
    tags: ["Nature", "Northern Lights", "Adventure"],
    description: "Witness the aurora borealis, dramatic landscapes, and geothermal wonders.",
  },
  {
    id: 3,
    name: "Tokyo, Japan",
    image: tokyoImage,
    rating: 4.9,
    duration: "7-14 days",
    tags: ["Urban", "Culture", "Food"],
    description: "Where ancient traditions meet cutting-edge technology in perfect harmony.",
  },
  {
    id: 4,
    name: "Machu Picchu, Peru",
    image: peruImage,
    rating: 4.9,
    duration: "10-14 days",
    tags: ["History", "Trekking", "Culture"],
    description: "Journey to the lost city of the Incas through breathtaking Andean landscapes.",
  },
];

export default function DestinationsSection() {
  const ref = useRef(null);
  const navigate = useNavigate();
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const handleDestinationClick = (destinationName: string) => {
    navigate("/itineraries", { state: { autoGenerate: destinationName } });
  };

  return (
    <section id="destinations" className="py-24 md:py-32 relative overflow-hidden">
      <div className="container mx-auto px-4" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row md:items-end md:justify-between mb-12"
        >
          <div>
            <span className="inline-block text-primary text-sm font-medium uppercase tracking-wider mb-4">
              Trending Destinations
            </span>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground">
              Where Dreams Come True
            </h2>
          </div>
          <Button variant="ghost" className="mt-4 md:mt-0 group">
            View All Destinations
            <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {destinations.map((destination, index) => (
            <motion.article
              key={destination.id}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              onMouseEnter={() => setHoveredId(destination.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => handleDestinationClick(destination.name)}
              className="group relative rounded-3xl overflow-hidden cursor-pointer aspect-[4/3]"
            >
              {/* Image */}
              <motion.img
                src={destination.image}
                alt={destination.name}
                className="absolute inset-0 w-full h-full object-cover"
                animate={{ scale: hoveredId === destination.id ? 1.1 : 1 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent opacity-80" />

              {/* Content */}
              <div className="absolute inset-0 p-6 md:p-8 flex flex-col justify-end">
                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {destination.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs font-medium px-3 py-1 rounded-full glass-panel"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Title & Meta */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2 group-hover:text-gradient transition-all">
                      {destination.name}
                    </h3>
                    <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
                      {destination.description}
                    </p>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-primary fill-primary" />
                        {destination.rating}
                      </span>
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        {destination.duration}
                      </span>
                    </div>
                  </div>

                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{
                      opacity: hoveredId === destination.id ? 1 : 0,
                      scale: hoveredId === destination.id ? 1 : 0.8
                    }}
                    className="shrink-0"
                  >
                    <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                      <ArrowRight className="w-5 h-5 text-primary-foreground" />
                    </div>
                  </motion.div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
