import { Product } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'TSV-173',
    name: 'VENI-VIDI-VICI OVERSIZED TEE',
    slug: 'veni-vidi-vici-oversized-tee',
    category: 'oversized-tees',
    categoryName: 'Oversized T-Shirts',
    price: 2499,
    compareAtPrice: 3299,
    isNew: true,
    isFeatured: true,
    isPublished: true,
    stock: 25,
    description: 'Crafted from ultra-heavyweight combed cotton with dropped shoulders, architectural boxy drape, and thick collar ribbing. Features high-definition typography print inspired by classical Latin philosophy.',
    fabric: '100% Combed Heavyweight Cotton (280 GSM)',
    fit: 'Signature Oversized Boxy Streetwear Cut',
    weightGsm: 280,
    frontImage: '/uploads/tsv_Black_T-Shirt_with_Veni_Vidi_Vici_Print_1792918624327_cabc38ab.png',
    backImage: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?q=80&w=1000&auto=format&fit=crop',
    care: [
      'Machine wash cold inside out with similar colors',
      'Do not iron directly on print',
      'Hang dry in shade to preserve wash texture'
    ],
    features: [
      '280 GSM ultra-heavyweight combed cotton',
      'Pre-shrunk fabric',
      'Reinforced thick collar ribbing',
      'Woven archival neck and hem labels'
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Vintage Black', hex: '#1C1C1E', tagLabel: 'BLACK' },
      { name: 'Bone White', hex: '#EBE6DD', tagLabel: 'BONE WHITE' }
    ],
    defaultColor: 'Vintage Black',
    tags: ['Oversized', 'Heavyweight', 'Veni Vidi Vici', 'Statement'],
    rating: 5.0,
    reviewsCount: 19,
    hangerType: 'wood',
    graphicType: 'samurai',
    imageScale: 100,
    imageFit: 'contain'
  },
  {
    id: 'TSV-001',
    name: 'RONIN OVERSIZED HEAVYWEIGHT TEE',
    slug: 'ronin-oversized-heavyweight-tee',
    category: 'oversized-tees',
    categoryName: 'Oversized T-Shirts',
    price: 2499,
    compareAtPrice: 3299,
    isNew: true,
    isFeatured: true,
    isPublished: true,
    stock: 18,
    description: 'Crafted from ultra-heavyweight 280 GSM combed cotton. Built with dropped shoulders, a reinforced thick ribbed crewneck collar, and an architectural boxy drape inspired by Japanese street culture.',
    fabric: '100% Combed Heavyweight Cotton (280 GSM)',
    fit: 'Signature Oversized Boxy Fit, Drop Shoulder',
    weightGsm: 280,
    frontImage: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop',
    backImage: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=1000&auto=format&fit=crop',
    care: [
      'Machine wash cold inside out with similar colors',
      'Do not iron directly on print or embroidery',
      'Hang dry in shade to preserve wash texture',
      'Do not bleach or dry clean'
    ],
    features: [
      '280 GSM ultra-heavyweight combed cotton jersey',
      'High-density screenprint on front chest and full back',
      'Acid washed for vintage distressed patina',
      'Reinforced twin-needle stitching on hem and cuffs',
      'Custom THE SOUL VASTRA woven neck tag and hem label'
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Washed Black', hex: '#1C1C1E', tagLabel: 'VINTAGE BLACK' },
      { name: 'Vintage Charcoal', hex: '#2C2D30', tagLabel: 'CHARCOAL' },
      { name: 'Bone White', hex: '#EBE6DD', tagLabel: 'BONE WHITE' }
    ],
    defaultColor: 'Washed Black',
    tags: ['Oversized', 'Heavyweight', 'Ronin', 'Samurai'],
    rating: 4.9,
    reviewsCount: 38,
    hangerType: 'wood',
    graphicType: 'samurai'
  },
  {
    id: 'TSV-002',
    name: 'SHADOW CLOAK 420 GSM HOODIE',
    slug: 'shadow-cloak-420-gsm-hoodie',
    category: 'hoodies',
    categoryName: 'Hoodies',
    price: 4499,
    compareAtPrice: 5999,
    isNew: true,
    isFeatured: true,
    isPublished: true,
    stock: 12,
    description: 'Engineered for absolute warmth and presence. 420 GSM French Terry with double-layered hood that stays structured without drawstrings pulling it out of shape. Raw energy meets precision tailoring.',
    fabric: '420 GSM Diagonal Loopback French Terry (100% Cotton)',
    fit: 'Exaggerated Boxy Oversized, Structured Hood',
    weightGsm: 420,
    frontImage: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=1000&auto=format&fit=crop',
    backImage: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=1000&auto=format&fit=crop',
    care: [
      'Wash inside out in cold water',
      'Reshape while damp and lay flat to dry',
      'Cool iron on reverse if necessary'
    ],
    features: [
      '420 GSM custom-milled loopback French Terry',
      'Double-lined heavyweight crossover hood',
      'Seamless dropped shoulder construction',
      'Concealed bar-tacked kangaroo pocket with phone pouch',
      'Thick 2x2 ribbing on cuffs and waistband'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Pitch Black', hex: '#111113', tagLabel: 'PITCH BLACK' },
      { name: 'Forest Olive', hex: '#263428', tagLabel: 'FOREST OLIVE' },
      { name: 'Heather Grey', hex: '#636569', tagLabel: 'HEATHER GREY' }
    ],
    defaultColor: 'Pitch Black',
    tags: ['Hoodie', '420 GSM', 'Heavyweight', 'Streetwear'],
    rating: 5.0,
    reviewsCount: 52,
    hangerType: 'wood',
    graphicType: 'crest'
  },
  {
    id: 'TSV-003',
    name: 'SNUG WRLD DISTRESSED TANK TOP',
    slug: 'snug-wrld-distressed-tank-top',
    category: 'essentials',
    categoryName: 'Streetwear Essentials',
    price: 1899,
    compareAtPrice: 2499,
    isNew: true,
    isFeatured: true,
    isPublished: true,
    stock: 8,
    description: 'Exact piece from our 2026 Archive presentation. Raw cut distressed armholes, artisanal white paint splatter effects, and the iconic archival "26" jersey back stamp.',
    fabric: '240 GSM Open-End Ring Spun Cotton',
    fit: 'Relaxed Drop Armhole Street Silhouette',
    weightGsm: 240,
    frontImage: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=1000&auto=format&fit=crop',
    backImage: 'https://images.unsplash.com/photo-1503342394128-c104d54dba01?q=80&w=1000&auto=format&fit=crop',
    care: [
      'Gentle hand wash cold recommended',
      'Air dry flat',
      'Distressing will soften and age uniquely over time'
    ],
    features: [
      'Artisanal hand-splattered paint treatment (each piece is 1-of-1)',
      'Raw cut distressed hems and armhole curves',
      'Archival front "SNUG WRLD - IT\'S US NEVER THEM" print',
      'Numbered oversized "26" back typographic print'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Distressed Black', hex: '#1D1E20', tagLabel: 'BLACK' },
      { name: 'Desert Khaki', hex: '#9E886C', tagLabel: 'TAN' },
      { name: 'Vintage White', hex: '#F0ECE1', tagLabel: 'BONE' }
    ],
    defaultColor: 'Distressed Black',
    tags: ['Tank', 'Distressed', 'Archive 26', 'Editorial'],
    rating: 4.8,
    reviewsCount: 29,
    hangerType: 'wood',
    graphicType: 'distressed-26'
  },
  {
    id: 'TSV-004',
    name: 'CYBER SAMURAI GRAPHIC TEE',
    slug: 'cyber-samurai-graphic-tee',
    category: 'graphic-tees',
    categoryName: 'Graphic T-Shirts',
    price: 2699,
    compareAtPrice: 3499,
    isNew: false,
    isFeatured: true,
    isPublished: true,
    stock: 22,
    description: 'A tribute to neo-cyberpunk folklore. Features an intricate hand-illustrated samurai graphic with blood-red moon accents, metallic silver screen inks, and kanji script reading "Wear Your Legacy".',
    fabric: '260 GSM Bio-Washed Combed Cotton',
    fit: 'Loose Modern Streetwear Cut',
    weightGsm: 260,
    frontImage: 'https://images.unsplash.com/photo-1503342394128-c104d54dba01?q=80&w=1000&auto=format&fit=crop',
    backImage: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop',
    care: [
      'Machine wash inside out cold',
      'Do not iron print directly'
    ],
    features: [
      'Multi-layer plastisol & metallic foil hybrid print',
      'Pre-shrunk organic cotton',
      'Distressed neckline and double needle hem',
      'Custom branded hem tag'
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Washed Black', hex: '#161617', tagLabel: 'WASHED BLACK' },
      { name: 'Crimson Red', hex: '#581116', tagLabel: 'CRIMSON' }
    ],
    defaultColor: 'Washed Black',
    tags: ['Graphic Tee', 'Samurai', 'Japanese', 'Best Seller'],
    rating: 4.9,
    reviewsCount: 64,
    hangerType: 'wood',
    graphicType: 'samurai'
  },
  {
    id: 'TSV-005',
    name: 'LEGACY ACID WASH SWEATSHIRT',
    slug: 'legacy-acid-wash-sweatshirt',
    category: 'sweatshirts',
    categoryName: 'Sweatshirts',
    price: 3899,
    compareAtPrice: 4999,
    isNew: false,
    isFeatured: true,
    isPublished: true,
    stock: 14,
    description: 'Heavyweight loopback fleece subjected to a proprietary stone-and-acid wash cycle for subtle tonal variations. Features ribbed side gussets for enhanced freedom of movement.',
    fabric: '380 GSM Heavyweight Terry Cotton',
    fit: 'Relaxed Drop-Shoulder Crewneck',
    weightGsm: 380,
    frontImage: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=1000&auto=format&fit=crop',
    backImage: 'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?q=80&w=1000&auto=format&fit=crop',
    care: [
      'Cold wash with mild detergent',
      'Tumble dry low or line dry'
    ],
    features: [
      'Stone & acid vintage wash finish',
      'Athletic underarm ribbed gussets for ergonomic drape',
      'Tonal minimalist embroidery on left chest',
      'Pre-washed to eliminate shrinkage'
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Slate Grey', hex: '#3B3E42', tagLabel: 'SLATE' },
      { name: 'Washed Black', hex: '#1C1C1D', tagLabel: 'ACID BLACK' },
      { name: 'Forest Olive', hex: '#2A362B', tagLabel: 'OLIVE' }
    ],
    defaultColor: 'Slate Grey',
    tags: ['Sweatshirt', 'Acid Wash', 'Crewneck', 'Fleece'],
    rating: 4.7,
    reviewsCount: 23,
    hangerType: 'metal',
    graphicType: 'typography'
  },
  {
    id: 'TSV-006',
    name: 'KABUTO HEAVYWEIGHT HOODIE',
    slug: 'kabuto-heavyweight-hoodie',
    category: 'hoodies',
    categoryName: 'Hoodies',
    price: 4699,
    compareAtPrice: 5999,
    isNew: true,
    isFeatured: false,
    isPublished: true,
    stock: 9,
    description: 'Heavyweight forest green fleece hoodie detailed with traditional Kabuto armor crest artwork and deep dropped shoulders. A true statement staple.',
    fabric: '400 GSM Heavy French Terry Cotton',
    fit: 'Oversized Boxy with Thick Cuffs',
    weightGsm: 400,
    frontImage: 'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?q=80&w=1000&auto=format&fit=crop',
    backImage: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=1000&auto=format&fit=crop',
    care: ['Gentle cycle cold', 'Dry flat'],
    features: [
      'Double-ply hood',
      'Embroidered chest kanji',
      'Hidden headphone cable loop inside pocket',
      'Reinforced shoulder tape'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Deep Forest', hex: '#1B3124', tagLabel: 'FOREST GREEN' },
      { name: 'Charcoal Black', hex: '#1E1E20', tagLabel: 'BLACK' }
    ],
    defaultColor: 'Deep Forest',
    tags: ['Hoodie', 'Kabuto', 'Heavyweight', 'Forest'],
    rating: 5.0,
    reviewsCount: 17,
    hangerType: 'wood',
    graphicType: 'crest'
  },
  {
    id: 'TSV-007',
    name: 'ECLIPSE MINIMAL OVERSIZED TEE',
    slug: 'eclipse-minimal-oversized-tee',
    category: 'oversized-tees',
    categoryName: 'Oversized T-Shirts',
    price: 2299,
    compareAtPrice: 2999,
    isNew: false,
    isFeatured: false,
    isPublished: true,
    stock: 25,
    description: 'Clean, understated luxury. Heavyweight 260 GSM fabric in off-white bone shade with subtle monochromatic high-density chest typography and back quote.',
    fabric: '100% Ring-Spun Combed Cotton (260 GSM)',
    fit: 'Loose Drop Shoulder',
    weightGsm: 260,
    frontImage: 'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?q=80&w=1000&auto=format&fit=crop',
    backImage: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop',
    care: ['Machine wash cold', 'Iron low on reverse'],
    features: [
      'Premium bone white vintage shade',
      'Minimalist micro-embroidery',
      'Zero side-seam tubular body knit'
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Bone White', hex: '#F0ECE1', tagLabel: 'BONE' },
      { name: 'Washed Black', hex: '#1A1A1A', tagLabel: 'BLACK' }
    ],
    defaultColor: 'Bone White',
    tags: ['Minimal', 'Oversized', 'Bone White', 'Clean'],
    rating: 4.8,
    reviewsCount: 41,
    hangerType: 'wood',
    graphicType: 'minimal'
  },
  {
    id: 'TSV-008',
    name: 'VOID UTILITY PULLOVER',
    slug: 'void-utility-pullover',
    category: 'sweatshirts',
    categoryName: 'Sweatshirts',
    price: 4299,
    compareAtPrice: 5499,
    isNew: true,
    isFeatured: true,
    isPublished: true,
    stock: 7,
    description: 'Modular tech-streetwear hybrid. Features weather-resistant nylon chest pocket with matte gunmetal zippers atop plush 360 GSM cotton fleece.',
    fabric: '360 GSM Cotton Fleece + Cordura Ripstop Accents',
    fit: 'Structured Boxy Street Silhouette',
    weightGsm: 360,
    frontImage: 'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?q=80&w=1000&auto=format&fit=crop',
    backImage: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=1000&auto=format&fit=crop',
    care: ['Machine wash delicate', 'Hang dry'],
    features: [
      'Matte gunmetal YKK zips',
      'Ripstop chest utility cargo pocket',
      'Reflective 3M back collar pip',
      'D-ring key attachment at waist'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Matte Black', hex: '#151515', tagLabel: 'MATTE BLACK' },
      { name: 'Military Olive', hex: '#2B332A', tagLabel: 'OLIVE' }
    ],
    defaultColor: 'Matte Black',
    tags: ['Techwear', 'Utility', 'Pullover', 'Modular'],
    rating: 4.9,
    reviewsCount: 33,
    hangerType: 'metal',
    graphicType: 'crest'
  }
];

export const STORAGE_KEYS = {
  PRODUCTS: 'the_soul_vastra_products',
  CART: 'the_soul_vastra_cart',
  ORDERS: 'the_soul_vastra_orders',
  USER: 'the_soul_vastra_user',
  ADMIN_AUTH: 'the_soul_vastra_admin_auth',
  ANNOUNCEMENT: 'the_soul_vastra_announcement'
};

export const getStoredProducts = (): Product[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error loading products from storage', e);
  }
  return INITIAL_PRODUCTS;
};

export const saveStoredProducts = (products: Product[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  } catch (e) {
    console.error('Error saving products to storage', e);
  }
};
