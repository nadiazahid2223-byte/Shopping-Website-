/* ============================================================
   Nad's Boutique — Product Data
   Extracted & adapted from the original NRK Clothing catalogue
   ============================================================ */

const CATEGORY_META = {
  bridal: { label: "Bridal Wear", tagline: "Heirloom couture for your happily ever after", tone: "maroon" },
  casual: { label: "Casual Wear", tagline: "Everyday elegance, effortlessly worn", tone: "green" },
  ready: { label: "Ready to Wear", tagline: "Hand-embroidered pieces, ready to ship", tone: "gold" },
  sale: { label: "Sale", tagline: "Festive favourites, now within reach", tone: "maroon" },
};

// Deterministic pseudo-random rating/reviews so each product feels real but stable
function seededRating(id) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const rating = (3.9 + (h % 11) / 10).toFixed(1);
  const reviews = 12 + (h % 180);
  return { rating: Number(rating), reviews };
}

const RAW_PRODUCTS = [
  // ---------------- BRIDAL ----------------
  { cat: "bridal", name: "Zari Maroon Bridal Gharara", price: 50000 },
  { cat: "bridal", name: "Emerald Nikkah Lehenga", price: 55000 },
  { cat: "bridal", name: "Gold Dabka Bridal Farshi", price: 60000 },
  { cat: "bridal", name: "Blush Tissue Walima Gown", price: 26000 },
  { cat: "bridal", name: "Ivory Kamdani Sharara Set", price: 29000 },
  { cat: "bridal", name: "Rani Pink Zardozi Lehenga", price: 25000 },
  { cat: "bridal", name: "Burgundy Velvet Bridal Peshwas", price: 40000 },
  { cat: "bridal", name: "Sabyasachi-Inspired Red Gharara", price: 36000 },
  { cat: "bridal", name: "Champagne Tilla Bridal Angarkha", price: 35000 },
  { cat: "bridal", name: "Maroon Gota Farshi Pishwas", price: 40000 },
  { cat: "bridal", name: "Antique Gold Barat Lehenga", price: 45000 },
  { cat: "bridal", name: "Deep Teal Nikkah Sharara", price: 58000 },
  { cat: "bridal", name: "Rose Gold Reception Gown", price: 55000 },
  { cat: "bridal", name: "Mehendi Yellow Zardozi Kurti Set", price: 48000 },
  { cat: "bridal", name: "Crimson Kundan Bridal Lehenga", price: 60000 },
  { cat: "bridal", name: "Sea Green Dulhan Gharara", price: 62000 },
  { cat: "bridal", name: "Wine Velvet Walima Farshi", price: 65000 },
  { cat: "bridal", name: "Ivory & Gold Nikkah Peshwas", price: 70000 },
  { cat: "bridal", name: "Peacock Blue Bridal Sharara", price: 74000 },
  { cat: "bridal", name: "Heritage Red Barat Farshi", price: 80000 },

  // ---------------- CASUAL ----------------
  { cat: "casual", name: "Lawn Printed Kurti", price: 4500 },
  { cat: "casual", name: "Pastel Cotton Co-ord Set", price: 5000 },
  { cat: "casual", name: "Everyday Linen Shirt Dress", price: 5999 },
  { cat: "casual", name: "Floral Cambric Kurta", price: 6000 },
  { cat: "casual", name: "Soft Khaddar Suit", price: 7500 },
  { cat: "casual", name: "Block-Print Cotton Kurti", price: 5000 },
  { cat: "casual", name: "Everyday Chikankari Top", price: 6000 },
  { cat: "casual", name: "Breezy Linen Angrakha", price: 8000 },
  { cat: "casual", name: "Minimal Cotton Kurta", price: 4000 },
  { cat: "casual", name: "Ikat Weave Day Dress", price: 5000 },
  { cat: "casual", name: "Striped Cotton Shirt Kurti", price: 5500 },
  { cat: "casual", name: "Boho Printed Maxi", price: 7000 },
  { cat: "casual", name: "Everyday Cambric Set", price: 4000 },
  { cat: "casual", name: "Casual Embroidered Kurti", price: 8000 },
  { cat: "casual", name: "Weekend Cotton Co-ord", price: 8000 },
  { cat: "casual", name: "Soft Voile Kurta", price: 7500 },
  { cat: "casual", name: "Everyday Lawn Suit", price: 6000 },
  { cat: "casual", name: "Denim-Trim Cotton Dress", price: 5000 },
  { cat: "casual", name: "Simple Chiffon Kurti", price: 5999 },
  { cat: "casual", name: "Classic Cotton Shalwar Set", price: 6000 },

  // ---------------- READY TO WEAR ----------------
  { cat: "ready", name: "Embroidered 3pc Stitched Dress", price: 3900 },
  { cat: "ready", name: "Azure Velvet Embroidered 2pc Suit", price: 8000 },
  { cat: "ready", name: "Cotton Embroidered 3pc with Chiffon Dupatta", price: 6000 },
  { cat: "ready", name: "Casual Embroidered 2pc Suit", price: 25000 },
  { cat: "ready", name: "Lawn 3pc Suit with Chiffon Dupatta", price: 9000 },
  { cat: "ready", name: "Cotton 2pc Suit with Lace", price: 4600 },
  { cat: "ready", name: "Embroidered 2pc Suit", price: 10000 },
  { cat: "ready", name: "Festive Embroidered 3pc Suit", price: 20000 },
  { cat: "ready", name: "Embroidered 3pc Suit with Chiffon Dupatta", price: 15000 },
  { cat: "ready", name: "Luxe Festive 3pc Suit with Dupatta", price: 25000 },
  { cat: "ready", name: "Casual Stitched 2pc Dress", price: 80000 },
  { cat: "ready", name: "Chiffon Embroidered 3pc Dress", price: 10000 },
  { cat: "ready", name: "Diva Shirt & Trouser 2pc Suit", price: 10000 },
  { cat: "ready", name: "Cotton 2pc Suit with Lace, Premium", price: 46000 },
  { cat: "ready", name: "Net 3pc Suit, Festive Edit", price: 40000 },
  { cat: "ready", name: "Net 3pc Suit, Wedding Edit", price: 30000 },
  { cat: "ready", name: "Bridal-Inspired 3pc Ready Suit", price: 60000 },
  { cat: "ready", name: "Chiffon 3pc Reception Dress", price: 46000 },
  { cat: "ready", name: "Net 3pc Eid Ensemble", price: 10000 },
  { cat: "ready", name: "Chiffon 3pc Wedding Suit", price: 30000 },

  // ---------------- SALE ----------------
  { cat: "sale", name: "Festive 3pc Suit", price: 6000, salePrice: 4000 },
  { cat: "sale", name: "Embroidered 3pc Suit", price: 15000, salePrice: 11000 },
  { cat: "sale", name: "Everyday 2pc Suit", price: 4000, salePrice: 2000 },
  { cat: "sale", name: "Chiffon 3pc Suit", price: 15000, salePrice: 11000 },
  { cat: "sale", name: "Reception 3pc Suit", price: 50000, salePrice: 40000 },
  { cat: "sale", name: "Cambric 2pc Suit", price: 4000, salePrice: 3000 },
  { cat: "sale", name: "Luxury 3pc Suit", price: 60000, salePrice: 50000 },
  { cat: "sale", name: "Festive Net 3pc Suit", price: 15000, salePrice: 10000 },
  { cat: "sale", name: "Lawn 2pc Suit", price: 5000, salePrice: 4000 },
  { cat: "sale", name: "Embroidered Chiffon 3pc Suit", price: 7000, salePrice: 6000 },
  { cat: "sale", name: "Wedding Edit 3pc Suit", price: 15000, salePrice: 10000 },
];

// Build final PRODUCTS array with ids, ratings, colors, sizes
const COLORS = ["Maroon", "Emerald", "Gold", "Ivory", "Blush", "Navy", "Charcoal"];
const SIZES = ["XS", "S", "M", "L", "XL"];

const PRODUCTS = RAW_PRODUCTS.map((p, i) => {
  const id = `NB-${p.cat.toUpperCase()}-${String(i + 1).padStart(3, "0")}`;
  const { rating, reviews } = seededRating(id);
  const h = id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return {
    id,
    name: p.name,
    category: p.cat,
    price: p.salePrice || p.price,
    originalPrice: p.salePrice ? p.price : null,
    rating,
    reviews,
    color: COLORS[h % COLORS.length],
    sizes: SIZES.filter((_, si) => (h + si) % 3 !== 0).slice(0, 4).length ? SIZES.filter((_, si) => (h + si) % 3 !== 0) : SIZES,
    isNew: i % 7 === 0,
    dateAdded: Date.now() - (i * 86400000 * 3),
  };
});

// products.length reference used by app.js
