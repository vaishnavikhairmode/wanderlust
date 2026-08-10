const sampleListings = [
  {
    title: "Cozy Beachfront Cottage",
    description:
      "Escape to this beautiful seaside cottage. Enjoy breathtaking sunset views right from your private wooden deck.",
    price: 2500,
    location: "Malibu",
    country: "United States",
    image: {
      url: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=60",
      filename: "beachfront_cottage",
    },
    category: "Beach",
  },
  {
    title: "Modern Mountain Chalet",
    description:
      "A rustic yet luxury getaway nestled in the Swiss Alps. Perfect for skiing enthusiasts and winter lovers.",
    price: 4200,
    location: "Zermatt",
    country: "Switzerland",
    image: {
      url: "https://images.unsplash.com/photo-1502784444187-359ac186c5bb?auto=format&fit=crop&w=800&q=60",
      filename: "mountain_chalet",
    },
    category: "Mountain",
  },
  {
    title: "Penthouse Overlooking Skyline",
    description:
      "Experience city living at its finest. High-rise penthouse with floor-to-ceiling windows and premium amenities.",
    price: 3500,
    location: "Tokyo",
    country: "Japan",
    image: {
      url: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=60",
      filename: "tokyo_penthouse",
    },
    category: "City",
  },
  {
    title: "Serene Lakeside Villa",
    description:
      "Relax near crystal clear waters. Comes with a private dock, kayaks, and an outdoor firepit.",
    price: 1800,
    location: "Lake Como",
    country: "Italy",
    image: {
      url: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=60",
      filename: "lakeside_villa",
    },
    category: "Lake",
  },
  {
    title: "Desert Luxury Glamping Camp",
    description:
      "Sleep under starry skies in a high-end luxury tent surrounded by golden sand dunes.",
    price: 1200,
    location: "Merzouga",
    country: "Morocco",
    image: {
      url: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=800&q=60",
      filename: "desert_camp",
    },
    category: "Desert",
  },
];

module.exports = { data: sampleListings };