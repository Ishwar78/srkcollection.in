import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import ProductCard from "./ProductCard";
import SectionHeader from "./SectionHeader";

interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  images?: string[];
  [key: string]: any;
}

interface ProductSection {
  _id: string;
  name: string;
  heading: string;
  subheading?: string;
  productIds: Product[];
  displayLayout: string;
  backgroundImage?: string;
}

interface ProductSectionDisplayProps {
  sectionName: string;
}

const ProductSectionDisplay = ({ sectionName }: ProductSectionDisplayProps) => {
  const [section, setSection] = useState<ProductSection | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Define themed backgrounds for different sections
  const getBackgroundStyle = (name: string) => {
    const sectionThemes: Record<string, { bg: string; pattern: string }> = {
      'holi-sale': {
        bg: 'linear-gradient(135deg, rgba(255, 240, 245, 0.98) 0%, rgba(255, 250, 220, 0.98) 50%, rgba(240, 255, 240, 0.98) 100%)',
        pattern: '%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Ccircle cx="10" cy="10" r="3" fill="%23c41e3a" opacity="0.08"/%3E%3Ccircle cx="30" cy="20" r="2" fill="%2300a86b" opacity="0.08"/%3E%3Ccircle cx="50" cy="10" r="3" fill="%23ffd700" opacity="0.08"/%3E%3Ccircle cx="20" cy="40" r="2" fill="%23c41e3a" opacity="0.08"/%3E%3Ccircle cx="45" cy="45" r="3" fill="%2300a86b" opacity="0.08"/%3E%3C/svg%3E'
      },
      'diwali-sale': {
        bg: 'linear-gradient(135deg, rgba(255, 245, 230, 0.98) 0%, rgba(255, 248, 225, 0.98) 50%, rgba(255, 235, 205, 0.98) 100%)',
        pattern: '%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cpath d="M30 15c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 6c-1.105 0-2-.895-2-2s.895-2 2-2 2 .895 2 2-.895 2-2 2z" fill="%23d4a574" opacity="0.08"/%3E%3Cpath d="M30 30c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 6c-1.105 0-2-.895-2-2s.895-2 2-2 2 .895 2 2-.895 2-2 2z" fill="%23d4a574" opacity="0.08"/%3E%3C/svg%3E'
      },
      'new-arrivals': {
        bg: 'linear-gradient(135deg, rgba(250, 248, 246, 0.95) 0%, rgba(250, 248, 246, 0.92) 100%)',
        pattern: '%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23d4a574" fill-opacity="0.08"%3E%3Cpath d="M30 30c-3.314 0-6-2.686-6-6s2.686-6 6-6 6 2.686 6 6-2.686 6-6 6zm0-2c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E'
      }
    };

    return sectionThemes[name] || {
      bg: 'linear-gradient(135deg, rgba(250, 248, 246, 0.95) 0%, rgba(250, 248, 246, 0.92) 100%)',
      pattern: '%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23d4a574" fill-opacity="0.08"%3E%3Cpath d="M30 30c-3.314 0-6-2.686-6-6s2.686-6 6-6 6 2.686 6 6-2.686 6-6 6zm0-2c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E'
    };
  };

  useEffect(() => {
    const fetchSection = async () => {
      try {
        setIsLoading(true);
        const API_URL = import.meta.env.VITE_API_URL || '/api';

        console.log(`[ProductSectionDisplay] Fetching section: ${sectionName}`);

        // Always fetch all sections first (most reliable method)
        const response = await fetch(`${API_URL}/product-sections`);

        if (response.ok) {
          const data = await response.json();
          console.log(`[ProductSectionDisplay] Found ${data.sections?.length || 0} sections`);

          // Find section by name (case-insensitive)
          const foundSection = data.sections?.find(
            s => s.name.toLowerCase() === sectionName.toLowerCase()
          );

          if (foundSection) {
            console.log(`[ProductSectionDisplay] Section found: ${foundSection.name}, Products: ${foundSection.productIds?.length || 0}`);
            setSection(foundSection);
          } else {
            console.log(`[ProductSectionDisplay] Section not found. Available sections:`,
              data.sections?.map(s => ({ name: s.name, products: s.productIds?.length }))
            );
          }
        } else {
          console.error(`[ProductSectionDisplay] Failed to fetch sections: ${response.status}`);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error('[ProductSectionDisplay] Error fetching product section:', errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSection();
  }, [sectionName]);

  if (isLoading) {
    return (
      <section className="py-12 md:py-20 bg-background">
        <div className="container mx-auto px-4 flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </section>
    );
  }

  if (!section || !section.productIds || section.productIds.length === 0) {
    return null;
  }

  const renderAsymmetricLayout = () => {
    if (section.productIds.length === 0) return null;

    // First product is large (left side)
    const firstProduct = section.productIds[0];
    // Next 6 products in 2 rows of 3 (right side)
    const smallProducts = section.productIds.slice(1, 7);

    return (
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Large Product - Left Side */}
        <div className="lg:col-span-1 lg:row-span-2">
          <div className="h-full">
            <ProductCard product={firstProduct} />
          </div>
        </div>

        {/* Small Products Grid - Right Side (2 rows x 3 cols) */}
        <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {smallProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    );
  };

  const renderGridLayout = () => {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {section.productIds.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    );
  };

  const renderCarouselLayout = () => {
    return (
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-6 min-w-full">
          {section.productIds.map((product) => (
            <div key={product._id} className="flex-shrink-0 w-48">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderFeaturedLayout = () => {
    if (section.productIds.length === 0) return null;

    const featuredProduct = section.productIds[0];
    const otherProducts = section.productIds.slice(1);

    return (
      <div className="space-y-12">
        {/* Featured Product - Large */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="h-96 bg-gray-100 rounded-lg overflow-hidden">
            <img 
              src={featuredProduct.image} 
              alt={featuredProduct.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h3 className="text-3xl font-bold mb-4">{featuredProduct.name}</h3>
            <p className="text-2xl font-semibold text-primary mb-4">
              ₹{featuredProduct.price.toLocaleString('en-IN')}
            </p>
            {featuredProduct.originalPrice && (
              <p className="text-lg text-gray-500 line-through mb-6">
                ₹{featuredProduct.originalPrice.toLocaleString('en-IN')}
              </p>
            )}
            <button className="px-8 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors">
              Shop Now
            </button>
          </div>
        </div>

        {/* Other Products Grid */}
        {otherProducts.length > 0 && (
          <div>
            <h4 className="text-2xl font-bold mb-8">More in This Collection</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {otherProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderLayout = () => {
    switch (section.displayLayout) {
      case 'asymmetric':
        return renderAsymmetricLayout();
      case 'carousel':
        return renderCarouselLayout();
      case 'featured':
        return renderFeaturedLayout();
      case 'grid':
      default:
        return renderGridLayout();
    }
  };

  const backgroundTheme = getBackgroundStyle(section.name);

  // Featured Products background style - used for all sections
  const defaultBackgroundStyle = {
    backgroundImage: `
      linear-gradient(135deg, rgba(249, 240, 225, 0.98) 0%, rgba(255, 245, 235, 0.95) 100%),
      url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23d4a574' fill-opacity='0.06'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")
    `,
    backgroundSize: 'cover, 100px 100px',
    backgroundPosition: 'center, center',
    backgroundRepeat: 'no-repeat, repeat'
  };

  const backgroundStyle = section.backgroundImage
    ? {
        backgroundImage: `url('${section.backgroundImage}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }
    : defaultBackgroundStyle;

  return (
    <section
      className="py-12 md:py-20 relative"
      style={backgroundStyle}
    >
      {/* Overlay for text readability */}
      {section.backgroundImage && (
        <div className="absolute inset-0 bg-black/20" />
      )}

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <SectionHeader
          sectionKey={section.name}
          defaultTitle={section.heading}
          defaultSubtitle={section.subheading}
          defaultPattern="elegant"
        />

        {/* Products Layout */}
        {renderLayout()}
      </div>
    </section>
  );
};

export default ProductSectionDisplay;
