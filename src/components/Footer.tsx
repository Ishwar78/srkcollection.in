import { Link } from "react-router-dom";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  Plus,
  Minus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";

const footerLinks = {
  shop: [
    { name: "New Arrivals", href: "/shop?category=new-arrivals" },
    { name: "Bestsellers", href: "/shop?category=bestsellers" },
    { name: "Ethnic Wear", href: "/shop?category=ethnic-wear" },
    { name: "Western Wear", href: "/shop?category=western-wear" },
    { name: "Sale", href: "/shop?category=sale" },
  ],
  support: [
    { name: "Contact Us", href: "/contact" },
    { name: "Size Guide", href: "/size-guide" },
    { name: "Shipping Info", href: "/shipping" },
    { name: "Returns & Exchange", href: "/returns" },
    { name: "FAQs", href: "/faq" },
  ],
  company: [
    { name: "About Us", href: "/about" },
    { name: "Careers", href: "/careers" },
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Service", href: "/terms" },
  ],
};

export default function Footer() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [openSection, setOpenSection] = useState<string | null>(null);

  const API_URL = import.meta.env.VITE_API_URL || "/api";

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      toast.error("Please enter your email");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || "Failed to subscribe");
        return;
      }

      toast.success("Successfully subscribed to our newsletter!");
      setEmail("");
    } catch (error) {
      console.error("Error subscribing:", error);
      toast.error("Failed to subscribe. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <footer className="bg-primary text-primary-foreground">
      {/* ================= Newsletter Section ================= */}
      <div className="border-b border-primary-foreground/10">
        <div className="container mx-auto px-4 py-12">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-2xl font-bold mb-2">
                Subscribe to Our Newsletter
              </h3>
              <p className="text-primary-foreground/70">
                Get exclusive offers, new arrivals & style tips
              </p>
            </div>

            <form
              className="flex gap-3 w-full lg:w-auto"
              onSubmit={handleSubscribe}
            >
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 lg:w-80 px-4 py-3 rounded-md bg-primary-foreground/10 border border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/50 focus:outline-none focus:border-gold"
                disabled={isLoading}
              />
              <Button
                variant="gold"
                size="lg"
                type="submit"
                disabled={isLoading}
              >
                {isLoading ? "Subscribing..." : "Subscribe"}
              </Button>
            </form>
          </div>
        </div>
      </div>

      {/* ================= Main Footer ================= */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-block mb-6">
              <span className="font-display text-3xl font-bold tracking-wide">
                ShreeradheKrishnacollection
              </span>
            </Link>

            <p className="text-primary-foreground/70 mb-6 max-w-sm">
              Celebrating the rich heritage of Indian ethnic wear with
              contemporary designs. Each piece tells a story of tradition and
              elegance.
            </p>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-primary-foreground/70">
                <MapPin className="h-5 w-5 text-gold" />
                <span>Rohtak ,Haryana, India</span>
              </div>

              <div className="flex items-center gap-3 text-primary-foreground/70">
                <Phone className="h-5 w-5 text-gold" />
                <span>+91 93062 82979</span>
              </div>

              <div className="flex items-center gap-3 text-primary-foreground/70">
                <Mail className="h-5 w-5 text-gold" />
                <span>shreeradhekrishnacollection2@gmail.com</span>
              </div>

              <div className="flex items-center gap-3 text-primary-foreground/70">
                <Clock className="h-5 w-5 text-gold" />
                <span>Mon-Sat: 10AM - 8PM</span>
              </div>
            </div>
          </div>

          {/* ================= SHOP ================= */}
          <div>
            <button
              onClick={() => toggleSection("shop")}
              className="flex justify-between items-center w-full font-display text-lg font-semibold mb-4 md:cursor-default"
            >
              Shop
              <span className="md:hidden">
                {openSection === "shop" ? <Minus /> : <Plus />}
              </span>
            </button>

            <ul
              className={`space-y-2 ${openSection === "shop" ? "block" : "hidden"
                } md:block`}
            >
              {footerLinks.shop.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-primary-foreground/70 hover:text-gold transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ================= SUPPORT ================= */}
          <div>
            <button
              onClick={() => toggleSection("support")}
              className="flex justify-between items-center w-full font-display text-lg font-semibold mb-4 md:cursor-default"
            >
              Support
              <span className="md:hidden">
                {openSection === "support" ? <Minus /> : <Plus />}
              </span>
            </button>

            <ul
              className={`space-y-2 ${openSection === "support" ? "block" : "hidden"
                } md:block`}
            >
              {footerLinks.support.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-primary-foreground/70 hover:text-gold transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ================= COMPANY ================= */}
          <div>
            <button
              onClick={() => toggleSection("company")}
              className="flex justify-between items-center w-full font-display text-lg font-semibold mb-4 md:cursor-default"
            >
              Company
              <span className="md:hidden">
                {openSection === "company" ? <Minus /> : <Plus />}
              </span>
            </button>

            <ul
              className={`space-y-2 ${openSection === "company" ? "block" : "hidden"
                } md:block`}
            >
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-primary-foreground/70 hover:text-gold transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ================= Social & Payment ================= */}
        <div className="border-t border-primary-foreground/10 mt-12 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <span className="text-primary-foreground/70 text-sm">
                Share & Follow page for more:
              </span>

              <div className="flex gap-3">
                <a
                  href="https://www.facebook.com/share/17nXrxJbYA/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 w-10 rounded-full border border-primary-foreground/20 flex items-center justify-center text-primary-foreground/70 hover:text-gold hover:border-gold transition-colors"
                >
                  <Facebook className="h-5 w-5" />
                </a>

                <a
                  href="https://www.instagram.com/shreeradhekrishnacollection97"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 w-10 rounded-full border border-primary-foreground/20 flex items-center justify-center text-primary-foreground/70 hover:text-gold hover:border-gold transition-colors"
                >
                  <Instagram className="h-5 w-5" />
                </a>

                <a
                  href="#"
                  className="h-10 w-10 rounded-full border border-primary-foreground/20 flex items-center justify-center text-primary-foreground/70 hover:text-gold hover:border-gold transition-colors"
                >
                  <Twitter className="h-5 w-5" />
                </a>

                <a
                  href="#"
                  className="h-10 w-10 rounded-full border border-primary-foreground/20 flex items-center justify-center text-primary-foreground/70 hover:text-gold hover:border-gold transition-colors"
                >
                  <Youtube className="h-5 w-5" />
                </a>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-primary-foreground/70 text-sm">
                We accept:
              </span>

              <div className="flex gap-2">
                {["Visa", "Mastercard", "UPI", "PayPal"].map((method) => (
                  <span
                    key={method}
                    className="px-3 py-1 bg-primary-foreground/10 rounded text-xs font-medium"
                  >
                    {method}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ================= Copyright ================= */}
        <div className="text-center mt-8 pt-8 border-t border-primary-foreground/10">
          <p className="text-primary-foreground/50 text-sm">
            © {new Date().getFullYear()} Vasstra. All rights reserved. | Designed
            with ♥ in India
          </p>
        </div>
      </div>
    </footer>
  );
}
