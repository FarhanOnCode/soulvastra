import React from 'react';
import { Product, ProductColor } from '../types';

interface GarmentRendererProps {
  product: Product;
  color?: ProductColor;
  view: 'profile' | 'front' | 'back';
  className?: string;
  isHovered?: boolean;
  isSelected?: boolean;
  showPriceTag?: boolean;
}

export const GarmentRenderer: React.FC<GarmentRendererProps> = ({
  product,
  color,
  view,
  className = '',
  isHovered = false,
  isSelected = false,
  showPriceTag = true
}) => {
  const activeColor = color || product.colors?.find(c => c.name === product.defaultColor) || product.colors?.[0];
  const hex = activeColor?.hex || '#181818';

  // Hanger styling
  const hangerWood = '#8B5A2B';
  const hangerWoodDark = '#5C3A1E';
  const hangerMetal = '#B0B0B5';

  // Fallback high-resolution streetwear photography
  const getCategoryFallbackImage = (category?: string) => {
    if (category === 'hoodies') return 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=1000&auto=format&fit=crop';
    if (category === 'sweatshirts') return 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=1000&auto=format&fit=crop';
    if (category === 'essentials') return 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?q=80&w=1000&auto=format&fit=crop';
    return 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop';
  };

  const defaultPhoto = getCategoryFallbackImage(product.category);

  // Profile view (as hanging side-by-side along the rail in reference d2.mp4)
  if (view === 'profile') {
    const profileImg = product.sideImage || product.frontImage || defaultPhoto;
    return (
      <div 
        className={`relative flex flex-col items-center justify-start select-none ${className}`}
        style={{ 
          filter: 'drop-shadow(0 16px 25px rgba(0,0,0,0.85))',
          transform: 'translateZ(0)',
          willChange: 'transform'
        }}
      >
        {/* Realistic Hanger Hook */}
        <div className="w-full flex flex-col items-center z-10 -mb-4 relative">
          <svg viewBox="0 0 100 50" className="w-20 h-10 overflow-visible">
            <path d="M50 8 C50 0, 42 0, 42 10 C42 18, 50 22, 50 30" stroke={hangerMetal} strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M50 30 L20 42 C18 43, 18 46, 21 47 L50 37 L79 47 C82 46, 82 43, 80 42 Z" fill={hangerWood} stroke={hangerWoodDark} strokeWidth="1" />
          </svg>
          {showPriceTag && (
            <div className="absolute top-3 left-1/2 ml-4 flex flex-col items-center pointer-events-none z-20">
              <div className="w-[1px] h-3 bg-gray-400 opacity-70" />
              <div className="bg-[#141414] border border-[#383838] px-1.5 py-0.5 rounded-[2px] shadow-lg flex items-center gap-1">
                <span className="w-1 h-1 rounded-full bg-[#C4151C]" />
                <span className="font-mono text-[9px] font-bold text-gray-200">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          )}
        </div>
        <div 
          className="relative w-full h-[320px] flex items-center justify-center overflow-hidden p-2"
          style={{ 
            perspective: '800px',
            transform: 'rotateY(-42deg) scale(0.92)',
            transformOrigin: '50% 20px'
          }}
        >
          <img
            src={profileImg}
            alt={`${product.name} profile`}
            className="max-h-full max-w-full object-contain drop-shadow-2xl rounded"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = defaultPhoto;
            }}
          />
        </div>
      </div>
    );
  }

  // Front and Back Views
  const isBack = view === 'back';
  const activeImage = isBack 
    ? (product.backImage || product.frontImage || defaultPhoto) 
    : (product.frontImage || defaultPhoto);
  const scale = (product.imageScale || 100) / 100;
  const fit = product.imageFit || 'contain';

  // Render high-fidelity realistic garment photography suspended from handcrafted hanger
  return (
    <div 
      className={`relative flex flex-col items-center justify-start select-none ${className}`}
      style={{
        filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.85))',
        transform: 'translateZ(0)',
        willChange: 'transform'
      }}
    >
      {/* Realistic Wooden/Metal Hanger Hook on Top */}
      <div className="w-full flex flex-col items-center z-10 -mb-5 relative">
        <svg viewBox="0 0 200 60" className="w-36 h-12 overflow-visible">
          {/* Hook with specular shine */}
          <path d="M100 8 C100 0, 88 0, 88 12 C88 20, 100 24, 100 32" stroke={hangerMetal} strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M101 9 C101 2, 90 2, 90 12" stroke="rgba(255,255,255,0.4)" strokeWidth="1" fill="none" strokeLinecap="round" />
          {/* Wooden bar with bevel and warm tone */}
          <path d="M100 32 L35 52 C30 54, 30 58, 34 60 L100 42 L166 60 C170 58, 170 54, 165 52 Z" fill={hangerWood} stroke={hangerWoodDark} strokeWidth="1" />
          <path d="M100 34 L38 53 L100 40 L162 53 Z" fill="rgba(255,255,255,0.12)" />
        </svg>

        {/* Price Tag hanging from hook */}
        {showPriceTag && (
          <div className="absolute top-4 left-1/2 ml-5 flex flex-col items-center pointer-events-none z-20">
            <div className="w-[1px] h-3 bg-gray-400 opacity-70" />
            <div className="bg-[#141414] border border-[#383838] px-1.5 py-0.5 rounded-[2px] shadow-lg flex items-center gap-1">
              <span className="w-1 h-1 rounded-full bg-[#C4151C]" />
              <span className="font-mono text-[9px] font-bold text-gray-200">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Real Uploaded / Realistic Unsplash Photograph Container */}
      <div 
        className="relative w-full h-[320px] sm:h-[360px] flex items-center justify-center overflow-hidden p-2"
        style={{ transform: `scale(${scale})` }}
      >
        <img
          src={activeImage}
          alt={`${product.name} ${isBack ? 'Back' : 'Front'}`}
          className={`w-full h-full object-${fit} transition-all duration-300 drop-shadow-2xl rounded-md ${
            isHovered ? 'scale-105' : 'scale-100'
          }`}
          loading="lazy"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = defaultPhoto;
          }}
        />
      </div>
    </div>
  );
};
