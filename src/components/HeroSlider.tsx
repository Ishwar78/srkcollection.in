import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { handleVideoError } from "@/lib/videoUtils";
import { useNavigate } from "react-router-dom";
import heroImage1 from "@/assets/hero-model-1.jpg";
import heroImage2 from "@/assets/hero-model-2.jpg";
import heroImage3 from "@/assets/hero-model-3.jpg";

interface HeroSlide {
  _id?: string;
  image?: string;
  video?: string;
  gif?: string;
  title: string;
  subtitle: string;
  description: string;
  cta: string;
  ctaLink: string;
  mediaUrl?: string;
  mediaType?: "video" | "gif" | "image";
}

const defaultSlides: HeroSlide[] = [
  {
    image: heroImage1,
    title: "New Arrivals",
    subtitle: "Festive Suit Collection",
    description: "Discover exquisite handcrafted ethnic wear for every occasion",
    cta: "Shop Now",
    ctaLink: "/shop?category=new-arrivals",
  },
  {
    image: heroImage2,
    title: "Exclusive",
    subtitle: "Royal Lehenga Collection",
    description: "Timeless elegance meets contemporary design",
    cta: "Explore Collection",
    ctaLink: "/shop?category=lehengas",
  },
  {
    image: heroImage3,
    title: "Bridal Edit",
    subtitle: "Wedding Season Special",
    description: "Make your special day unforgettable",
    cta: "View Collection",
    ctaLink: "/shop?category=bridal",
  },
];

export default function HeroSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [slides, setSlides] = useState<HeroSlide[]>(defaultSlides);
  const navigate = useNavigate();

  const API_URL = import.meta.env.VITE_API_URL || "/api";

  useEffect(() => {
    const fetchHeroMedia = async () => {
      try {
        const response = await fetch(`${API_URL}/hero-media`);
        if (!response.ok) return;

        const data = await response.json();
        if (data.success && data.media?.length > 0) {
          setSlides(data.media);
        }
      } catch {
        console.warn("Using default slides");
      }
    };

    fetchHeroMedia();
  }, [API_URL]);

  const goToSlide = useCallback(
    (index: number) => {
      if (isAnimating) return;
      setIsAnimating(true);
      setCurrentSlide(index);
      setTimeout(() => setIsAnimating(false), 800);
    },
    [isAnimating]
  );

  const nextSlide = () => {
    goToSlide((currentSlide + 1) % slides.length);
  };

  const prevSlide = () => {
    goToSlide((currentSlide - 1 + slides.length) % slides.length);
  };

  return (
    <section className="relative w-full overflow-hidden">

      {/* Slides */}
      {slides.map((slide, index) => {
        const rawMediaUrl = slide.mediaUrl || slide.image;
        const mediaUrl = typeof rawMediaUrl === "string" ? rawMediaUrl : "";

        return (
          <div
            key={index}
            className={cn(
              "transition-opacity duration-700",
              index === currentSlide ? "block" : "hidden"
            )}
          >
            {/* Pure Image */}
            {(!slide.mediaType || slide.mediaType === "image") && (
              <img
                src={mediaUrl}
                alt={slide.title}
                className="w-full h-auto object-contain"
              />
            )}

            {/* Video */}
            {slide.mediaType === "video" && (
              <video
                src={mediaUrl}
                autoPlay
                muted
                loop
                playsInline
                onError={(e: any) => handleVideoError(e, mediaUrl)}
                className="w-full h-auto object-contain"
              />
            )}
          </div>
        );
      })}

      {/* Content Overlay */}
      <div className="absolute inset-0 flex items-center px-4 sm:px-8 lg:px-16">
        <div className="max-w-2xl">
          {slides.map((slide, index) => (
            <div
              key={index}
              className={cn(
                index === currentSlide ? "block" : "hidden"
              )}
            >
              <span className="inline-block px-4 py-1.5 bg-gold/20 text-gold rounded-full text-sm font-medium mb-4">
                {slide.title}
              </span>

              <h1 className="text-2xl sm:text-4xl lg:text-6xl font-bold mb-4 text-white">
                {slide.subtitle}
              </h1>

              <p className="text-sm sm:text-lg mb-6 text-white/90">
                {slide.description}
              </p>

              <div className="flex gap-4">
                <Button variant="hero" size="lg" onClick={() => navigate(slide.ctaLink)}>
                  {slide.cta}
                </Button>
                <Button variant="heroOutline" size="lg" onClick={() => navigate('/shop')}>
                  View All
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Arrows */}
      <div className="absolute bottom-4 right-4 flex gap-3">
        <button
          onClick={prevSlide}
          className="h-10 w-10 rounded-full border border-gold flex items-center justify-center bg-black/40"
        >
          <ChevronLeft />
        </button>
        <button
          onClick={nextSlide}
          className="h-10 w-10 rounded-full border border-gold flex items-center justify-center bg-black/40"
        >
          <ChevronRight />
        </button>
      </div>

    </section>
  );
}