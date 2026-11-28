import React from 'react';
import { Instagram, ArrowUpRight, Heart, ShoppingBag } from 'lucide-react';

interface LookbookPost {
  id: string;
  author: string;
  handle: string;
  city: string;
  image: string;
  likes: number;
  featuredProductSlug: string;
  productName: string;
  price: number;
}

interface CommunityLookbookProps {
  onOpenProduct: (slugOrId: string) => void;
  className?: string;
}

export const CommunityLookbook: React.FC<CommunityLookbookProps> = ({
  onOpenProduct,
  className = ''
}) => {
  const posts: LookbookPost[] = [
    {
      id: 'look-1',
      author: 'Aarav V.',
      handle: '@aarav.streetwear',
      city: 'Bandra, Mumbai',
      image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=900&auto=format&fit=crop',
      likes: 1240,
      featuredProductSlug: 'ronin-oversized-heavyweight-tee',
      productName: 'RONIN OVERSIZED HEAVYWEIGHT TEE',
      price: 2499
    },
    {
      id: 'look-2',
      author: 'Kavya S.',
      handle: '@kavyastyles',
      city: 'Indiranagar, Bangalore',
      image: '/uploads/tsv_Black_T-Shirt_with_Veni_Vidi_Vici_Print_1792918624327_cabc38ab.png',
      likes: 2180,
      featuredProductSlug: 'veni-vidi-vici-oversized-tee',
      productName: 'VENI-VIDI-VICI OVERSIZED TEE',
      price: 2499
    },
    {
      id: 'look-3',
      author: 'Devendra K.',
      handle: '@dk_archives',
      city: 'Hauz Khas, Delhi',
      image: '/uploads/tsv_gun_1795362400723_03b7e728.jpeg',
      likes: 980,
      featuredProductSlug: 'void-utility-pullover',
      productName: 'VOID UTILITY 380 GSM PULLOVER',
      price: 4299
    },
    {
      id: 'look-4',
      author: 'Rohan M.',
      handle: '@rohan.fitcheck',
      city: 'Jubilee Hills, Hyderabad',
      image: '/uploads/tsv_car_1795362404999_ca332a21.jpg',
      likes: 1650,
      featuredProductSlug: 'tokyo-drift-oversized-tee',
      productName: 'TOKYO DRIFT 280 GSM BOXY TEE',
      price: 2399
    }
  ];

  return (
    <section className={`py-14 sm:py-20 2xl:py-24 bg-[#060608] border-b border-white/[0.06] ${className}`}>
      <div className="max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-3.5 sm:px-6 lg:px-8 2xl:px-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8 sm:mb-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#E11D26] uppercase tracking-widest font-bold">
              <Instagram className="w-3.5 h-3.5" />
              <span>COMMUNITY VAULT LOOKBOOK</span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-4xl font-bold tracking-tight text-[#F5F3EE] mt-1">
              Styled by the Brotherhood
            </h2>
            <p className="text-xs sm:text-sm font-sans text-zinc-400 mt-2 max-w-xl">
              Tag <span className="text-white font-semibold">@thesoulvastra</span> or hashtag <span className="text-[#E11D26] font-mono font-bold">#TheSoulVastra</span> on Instagram to be featured on our official drop wall.
            </p>
          </div>

          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#121216] border border-white/15 hover:border-[#C4151C] text-xs font-mono font-bold uppercase tracking-wider text-white transition-all duration-300 group self-start md:self-auto"
          >
            <span>Follow @thesoulvastra</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-[#E11D26] transition-colors" />
          </a>
        </div>

        {/* 4-Column Responsive Community Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5 2xl:gap-7">
          {posts.map((post) => (
            <div
              key={post.id}
              className="studio-card group relative rounded-xl overflow-hidden shadow-xl aspect-[3/4] flex flex-col justify-end"
            >
              <div className="absolute inset-0 z-0">
                <img
                  src={post.image}
                  alt={`Look by ${post.author}`}
                  className="w-full h-full object-cover object-center filter brightness-[0.86] contrast-[1.06] group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060608] via-black/30 to-transparent" />
              </div>

              <div className="absolute top-3 right-3 z-10">
                <div className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-md border border-white/15 flex items-center justify-center text-white">
                  <Instagram className="w-4 h-4" />
                </div>
              </div>

              <div className="relative z-10 p-3 sm:p-5 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono text-zinc-300">
                  <span className="font-bold text-white truncate">{post.handle}</span>
                  <span className="flex items-center gap-1 text-zinc-400 text-[10px]">
                    <Heart className="w-3 h-3 text-[#E11D26] fill-[#E11D26]" />
                    {post.likes.toLocaleString()}
                  </span>
                </div>

                <p className="text-[10px] font-mono text-zinc-400">
                  {post.city}
                </p>

                <button
                  onClick={() => onOpenProduct(post.featuredProductSlug)}
                  className="btn-sheen w-full mt-2 py-2 px-3 rounded-lg bg-black/80 backdrop-blur-md border border-white/20 hover:border-[#C4151C] hover:bg-[#C4151C] text-[10px] font-mono font-bold uppercase tracking-wider text-white transition-all duration-300 flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag className="w-3 h-3" />
                  <span className="truncate">Shop • ₹{post.price.toLocaleString('en-IN')}</span>
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
