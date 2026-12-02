
/* eslint-disable no-unused-vars */
/* eslint-disable no-useless-assignment */

import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const API = "http://localhost:8080/api/v1";
const BACKEND_URL = "http://localhost:8080";

function getToken() {
  try {
    const user = JSON.parse(localStorage.getItem("userData") || "{}");
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("jwtToken") ||
      user.token ||
      user.jwtToken ||
      ""
    );
  } catch {
    return localStorage.getItem("token") || localStorage.getItem("jwtToken") || "";
  }
}

function getRole() {
  try {
    const user = JSON.parse(localStorage.getItem("userData") || "{}");
    return String(localStorage.getItem("role") || user.role || "").toUpperCase();
  } catch {
    return String(localStorage.getItem("role") || "").toUpperCase();
  }
}

async function apiRequest(path, options = {}) {
  const token = getToken();

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      ...(options.body && !(options.body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const text = await response.text();
  let result = {};

  try {
    result = text ? JSON.parse(text) : {};
  } catch {
    result = { message: text };
  }

  if (!response.ok) {
    throw new Error(
      result.message || result.error || `Request failed (${response.status})`
    );
  }

  return result;
}

function unwrapData(value) {
  let result = value;

  for (let i = 0; i < 5; i++) {
    if (
      result &&
      typeof result === "object" &&
      !Array.isArray(result) &&
      Object.prototype.hasOwnProperty.call(result, "data")
    ) {
      result = result.data;
    } else {
      break;
    }
  }

  return result;
}

function extractArray(value, extraKeys = [], depth = 0) {
  if (Array.isArray(value)) return value;
  if (!value || depth > 6) return [];

  if (typeof value === "string") {
    try {
      return extractArray(JSON.parse(value), extraKeys, depth + 1);
    } catch {
      return [];
    }
  }

  if (typeof value !== "object") return [];

  const keys = [
    ...extraKeys,
    "data",
    "content",
    "items",
    "results",
    "destinations",
    "tourPackages",
    "packages",
    "hotels",
    "rooms",
  ];

  for (const key of keys) {
    if (Array.isArray(value[key])) return value[key];
  }

  for (const key of keys) {
    if (value[key] && typeof value[key] === "object") {
      const result = extractArray(value[key], extraKeys, depth + 1);
      if (result.length) return result;
    }
  }

  return [];
}

function getId(item) {
  return item?.id ?? item?.tourPackageId ?? item?.destinationId ?? "";
}

function getHotelId(item) {
  return item?.id ?? item?.hotelId ?? "";
}

function getRoomId(item) {
  return item?.id ?? item?.roomId ?? "";
}

function money(value) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "Price unavailable";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function getToday() {
  const d = new Date();

  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(d.getDate()).padStart(2, "0")}`;
}

// Read destination names from different possible backend response shapes.
function getDestinationName(item) {
  const destination = item?.destination;

  if (destination && typeof destination === "object") {
    return (
      destination.name ||
      destination.destinationName ||
      destination.destination ||
      destination.city ||
      destination.location ||
      item?.destinationName ||
      item?.destination_name ||
      "Destination"
    );
  }

  return (
    (typeof destination === "string" && destination) ||
    item?.destinationName ||
    item?.destination_name ||
    item?.location ||
    "Destination"
  );
}

function getPackagePrice(item) {
  return Number(
    item?.price ??
    item?.packagePrice ??
    item?.amount ??
    item?.cost ??
    0
  );
}

function getPackageDuration(item) {
  return Number(
    item?.durationDays ??
    item?.duration ??
    item?.numberOfDays ??
    item?.days ??
    0
  );
}

/*
 * IMAGE HANDLING
 * Supports imageUrl, imageUrls, images, image paths, and filenames.
 */
function getImage(item) {
  const candidates = [
    item?.imageUrl,
    item?.imageURL,
    item?.image,
    item?.photoUrl,
    item?.photoURL,
    item?.photo,
    item?.coverImage,
    item?.thumbnailUrl,
    item?.imagePath,
    item?.imageName,
    item?.destinationImage,
    item?.destinationImageUrl,
    item?.packageImage,
    item?.bannerImage,
    item?.picture,
    item?.pictureUrl,
    item?.images?.[0],
    item?.imageUrls?.[0],
    item?.imageURLs?.[0],
    item?.tourPackageImages?.[0]?.imageUrl,
    item?.tourPackageImages?.[0]?.image,
    item?.packageImages?.[0]?.imageUrl,
    item?.packageImages?.[0]?.image,
  ];

  let image = candidates.find(
    (value) => typeof value === "string" && value.trim() !== ""
  );

  if (!image) return "";

  image = image.trim();

  if (/^https?:\/\//i.test(image) || image.startsWith("data:image/")) {
    return image;
  }

  if (image.startsWith("/")) {
    return `${BACKEND_URL}${image}`;
  }

  return `${BACKEND_URL}/${image}`;
}

// Destination-specific fallback images.
function getDestinationImage(destination) {
  const backendImage = getImage(destination);

  if (backendImage) return backendImage;

  const name = String(
    destination?.name ||
    destination?.destinationName ||
    ""
  ).toLowerCase();

  const destinationImages = {
    kokan:
      "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1000&q=85",
    konkan:
      "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1000&q=85",
    ladakh:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=85",
    kerala:
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=85",
    goa:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=85",
    manali:
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1000&q=85",
    kashmir:
      "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1000&q=85",
    jaipur:
      "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1000&q=85",
    mumbai:
      "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1000&q=85",
  };

  const matchedDestination = Object.keys(destinationImages).find((key) =>
    name.includes(key)
  );

  return matchedDestination
    ? destinationImages[matchedDestination]
    : "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=85";
}

function getRoomPrice(room) {
  return Number(room?.price ?? room?.pricePerNight ?? 0);
}

function roomIsAvailable(room) {
  const value = room?.availability ?? room?.available ?? room?.isAvailable;

  if (value === false || value === 0) return false;

  if (
    typeof value === "string" &&
    ["false", "0", "no", "unavailable"].includes(value.toLowerCase())
  ) {
    return false;
  }

  return true;
}

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (existing) {
      existing.addEventListener("load", () =>
        resolve(Boolean(window.Razorpay))
      );
      existing.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function Home() {
  const navigate = useNavigate();

  const token = getToken();
  const role = getRole();
  const isTourist = role === "TOURIST";

  const [destinations, setDestinations] = useState([]);
  const [packages, setPackages] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [loading, setLoading] = useState(true);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [error, setError] = useState("");
  const [hotelError, setHotelError] = useState("");
  const [roomError, setRoomError] = useState("");

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [destinationFilter, setDestinationFilter] = useState("all");
  const [maxPrice, setMaxPrice] = useState("");
  const [minDuration, setMinDuration] = useState("");
  const [maxDuration, setMaxDuration] = useState("");

  const [cart, setCart] = useState([]);
  const [selectedPackage, setSelectedPackage] = useState(null);

  const [bookingDate, setBookingDate] = useState("");
  const [includeHotel, setIncludeHotel] = useState(false);
  const [selectedHotelId, setSelectedHotelId] = useState("");
  const [selectedRoomId, setSelectedRoomId] = useState("");
  const [numberOfRooms, setNumberOfRooms] = useState(1);

  const [checkoutMessage, setCheckoutMessage] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // Load destinations, packages, and hotels.
  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError("");

      const results = await Promise.allSettled([
        apiRequest("/destination/all"),
        apiRequest("/tour-package/all"),
        apiRequest("/hotel/all"),
      ]);

      if (!active) return;

      const errors = [];

      if (results[0].status === "fulfilled") {
        setDestinations(
          extractArray(unwrapData(results[0].value), ["destinations"])
        );
      } else {
        errors.push(`Destinations: ${results[0].reason.message}`);
      }

      if (results[1].status === "fulfilled") {
        setPackages(
          extractArray(unwrapData(results[1].value), [
            "tourPackages",
            "packages",
          ])
        );
      } else {
        errors.push(`Packages: ${results[1].reason.message}`);
      }

      if (results[2].status === "fulfilled") {
        const list = extractArray(unwrapData(results[2].value), [
          "hotels",
          "hotelList",
        ]);

        setHotels(list);
        setSelectedHotelId(list.length ? String(getHotelId(list[0])) : "");

        if (!list.length) {
          setHotelError("No hotels were returned by the hotel API.");
        }
      } else {
        setHotels([]);
        setHotelError(results[2].reason.message || "Could not load hotels.");
      }

      if (errors.length) setError(errors.join(" | "));
      setLoading(false);
    }

    loadData();

    return () => {
      active = false;
    };
  }, []);

  // Load rooms when a hotel is selected.
  useEffect(() => {
    let active = true;

    async function loadRooms() {
      if (!includeHotel || !selectedHotelId) {
        setRooms([]);
        setSelectedRoomId("");
        setRoomError("");
        return;
      }

      setRoomsLoading(true);
      setRooms([]);
      setSelectedRoomId("");
      setRoomError("");

      try {
        const result = await apiRequest(
          `/room/hotel/${encodeURIComponent(selectedHotelId)}`
        );

        if (!active) return;

        const list = extractArray(unwrapData(result), ["rooms", "roomList"]);
        setRooms(list);

        const available = list.filter(roomIsAvailable);

        if (available.length) {
          setSelectedRoomId(String(getRoomId(available[0])));
        } else {
          setRoomError("No available rooms were found for this hotel.");
        }
      } catch (err) {
        if (active) setRoomError(err.message || "Could not load rooms.");
      } finally {
        if (active) setRoomsLoading(false);
      }
    }

    loadRooms();

    return () => {
      active = false;
    };
  }, [includeHotel, selectedHotelId]);

  // Search and filter destinations.
  const filteredDestinations = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return destinations;

    return destinations.filter((item) =>
      [
        item.name,
        item.destinationName,
        item.description,
        item.state,
        item.country,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [destinations, search]);

  // Corrected package search, filtering, and sorting.
  const filteredPackages = useMemo(() => {
    const term = search.trim().toLowerCase();

    const list = packages.filter((item) => {
      const text = [
        item.name,
        item.packageName,
        item.description,
        getDestinationName(item),
        item.state,
        item.country,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const price = getPackagePrice(item);
      const days = getPackageDuration(item);

      return (
        (!term || text.includes(term)) &&
        (destinationFilter === "all" ||
          getDestinationName(item).toLowerCase() ===
            destinationFilter.toLowerCase()) &&
        (maxPrice === "" || price <= Number(maxPrice)) &&
        (minDuration === "" || days >= Number(minDuration)) &&
        (maxDuration === "" || days <= Number(maxDuration))
      );
    });

    if (sortBy === "price-low") {
      list.sort((a, b) => getPackagePrice(a) - getPackagePrice(b));
    } else if (sortBy === "price-high") {
      list.sort((a, b) => getPackagePrice(b) - getPackagePrice(a));
    } else if (sortBy === "duration-low") {
      list.sort((a, b) => getPackageDuration(a) - getPackageDuration(b));
    } else if (sortBy === "duration-high") {
      list.sort((a, b) => getPackageDuration(b) - getPackageDuration(a));
    } else if (sortBy === "name") {
      list.sort((a, b) =>
        String(a.name || a.packageName || "").localeCompare(
          String(b.name || b.packageName || "")
        )
      );
    }

    return list;
  }, [
    packages,
    search,
    sortBy,
    destinationFilter,
    maxPrice,
    minDuration,
    maxDuration,
  ]);

  // Destination dropdown options from the loaded package data.
  const packageDestinations = useMemo(() => {
    return [
      ...new Set(
        packages
          .map(getDestinationName)
          .filter((name) => name && name !== "Destination")
      ),
    ].sort((a, b) => a.localeCompare(b));
  }, [packages]);

  const selectedRoom = rooms.find(
    (room) => String(getRoomId(room)) === String(selectedRoomId)
  );

  const packageTotal = cart.reduce(
    (sum, item) => sum + getPackagePrice(item) * item.quantity,
    0
  );

  const duration = cart.length
    ? Math.max(
        1,
        ...cart.map((item) => getPackageDuration(item) || 1)
      )
    : 1;

  // Hotel accommodation is included in each tour package price.
  const checkoutTotal = packageTotal;

  // Add package to cart.
  function addToCart(item) {
    if (!isTourist) {
      setCheckoutMessage("Please log in with a Tourist account to book.");
      return;
    }

    const id = getId(item);

    if (!id) {
      setCheckoutMessage("This package has no valid ID.");
      return;
    }

    const image = getImage(item);

    const cartItem = {
      ...item,
      image,
      imageUrl: image || item?.imageUrl || "",
    };

    setCart((current) => {
      const exists = current.some(
        (entry) => String(getId(entry)) === String(id)
      );

      if (exists) {
        return current.map((entry) =>
          String(getId(entry)) === String(id)
            ? {
                ...entry,
                image: getImage(entry) || image,
                imageUrl: getImage(entry) || image,
                quantity: entry.quantity + 1,
              }
            : entry
        );
      }

      return [...current, { ...cartItem, quantity: 1 }];
    });

    setCheckoutMessage("Package added to cart.");

    toast.success("Package added to cart successfully!", {
      position: "top-right",
      autoClose: 2000,
      theme: "light",
    });
  }

  function changeQuantity(id, amount) {
    setCart((current) =>
      current
        .map((item) =>
          String(getId(item)) === String(id)
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  // Razorpay checkout.
  async function razorpayCheckout() {
    if (!isTourist || !token) {
      setCheckoutMessage("Please log in with your Tourist account first.");
      navigate("/login");
      return;
    }

    if (!cart.length) {
      setCheckoutMessage("Your cart is empty.");
      return;
    }

    if (!bookingDate || bookingDate < getToday()) {
      setCheckoutMessage("Please select a valid future travel date.");
      return;
    }

    setCheckoutLoading(true);
    setCheckoutMessage("");

    let completed = 0;
    let verificationUncertain = false;

    try {
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error(
          "Razorpay could not load. Check your internet connection."
        );
      }

      const items = [...cart];

      for (let index = 0; index < items.length; index++) {
        const item = items[index];
        const packageId = getId(item);

        const payload = {
          tourPackageId: Number(packageId),
          startDate: bookingDate,
          travellers: Number(item.quantity),
        };

        const response = await apiRequest("/booking/razorpay/order", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        const order = unwrapData(response);

        if (
          !order?.bookingId ||
          !order?.razorpayOrderId ||
          !order?.keyId ||
          order.amount == null
        ) {
          throw new Error(
            "The backend returned incomplete Razorpay order details."
          );
        }

        await new Promise((resolve, reject) => {
          let settled = false;

          const fail = (message) => {
            if (settled) return;
            settled = true;
            reject(new Error(message));
          };

          const checkout = new window.Razorpay({
            key: order.keyId,
            amount: Number(order.amount),
            currency: order.currency || "INR",
            name: "TourConnect",
            description: item.name || item.packageName || "Tour package",
            order_id: order.razorpayOrderId,
            notes: { bookingId: String(order.bookingId) },
            theme: { color: "#2674ee" },

            handler: async (payment) => {
              verificationUncertain = true;

              try {
                await apiRequest("/booking/razorpay/verify", {
                  method: "POST",
                  body: JSON.stringify({
                    bookingId: Number(order.bookingId),
                    razorpay_order_id: payment.razorpay_order_id,
                    razorpay_payment_id: payment.razorpay_payment_id,
                    razorpay_signature: payment.razorpay_signature,
                  }),
                });

                if (settled) return;

                settled = true;
                verificationUncertain = false;
                resolve(payment);
              } catch (err) {
                fail(
                  `Payment verification failed. Check your booking status before paying again. ${err.message}`
                );
              }
            },

            modal: {
              ondismiss: () =>
                fail("Checkout was closed before completion."),
            },
          });

          checkout.on("payment.failed", (event) => {
            fail(
              event?.error?.description || "Payment was not completed."
            );
          });

          checkout.open();
        });

        completed += 1;
        setCart(items.slice(completed));
      }

      setCart([]);
      setBookingDate("");
      setIncludeHotel(false);
      setSelectedRoomId("");
      setNumberOfRooms(1);

      setCheckoutMessage(
        `${completed} booking(s) paid and verified successfully.`
      );
    } catch (err) {
      console.error("Checkout error:", err);

      setCheckoutMessage(
        verificationUncertain
          ? `Payment may have succeeded, but verification failed. Do not pay again until you check your booking. ${err.message}`
          : `Checkout failed: ${err.message}`
      );
    } finally {
      setCheckoutLoading(false);
    }
  }

  const fieldStyle = {
    width: "100%",
    minHeight: 42,
    border: "1px solid #dbe3ef",
    borderRadius: 8,
    padding: "10px 12px",
    background: "#fff",
    color: "#17233e",
    marginTop: 6,
    fontSize: 14,
  };

  const labelStyle = {
    display: "block",
    marginTop: 14,
    fontSize: 13,
    fontWeight: 700,
  };

  return (
    <div className="tc-home">
      <style>{`
        .tc-home{color:#17233e;background:#f7f9fd;min-height:100vh;font-family:Inter,"Segoe UI",Arial,sans-serif}
        .tc-home *{box-sizing:border-box}
        .tc-container{width:min(1180px,92%);margin:auto}
        .tc-navbar{background:white;border-bottom:1px solid #e9edf5;position:sticky;top:0;z-index:100}
        .tc-nav-inner{min-height:72px;display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap;padding:10px 0}
        .tc-logo{text-decoration:none;color:#17233e;display:flex;align-items:center;gap:10px;font-size:21px;font-weight:850}
        .tc-logo-icon{width:40px;height:40px;display:grid;place-items:center;border-radius:12px;background:#2674ee;color:white}
        .tc-logo span span{color:#2674ee}
        .tc-nav-links,.tc-nav-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
        .tc-nav-links a{color:#58647a;text-decoration:none;font-size:13px;font-weight:650;padding:10px 12px;border-radius:8px}
        .tc-nav-links a:hover{background:#edf4ff;color:#2674ee}
        .tc-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:11px 16px;border-radius:9px;text-decoration:none;font-size:13px;font-weight:750;border:1px solid #dbe5f7;cursor:pointer}
        .tc-btn:disabled{opacity:.55;cursor:not-allowed}
        .tc-btn-primary{background:#2674ee;color:white;border-color:#2674ee}
        .tc-btn-primary:hover:not(:disabled){background:#165bd0;color:white}
        .tc-btn-outline{color:#2b63bd;background:white}
        .tc-hero{background:linear-gradient(90deg,#0b1e3cdd,#0b1e3c65),url("https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1800&q=85") center/cover;color:white;padding:85px 0 105px}
        .tc-hero-content{max-width:690px}
        .tc-eyebrow{color:#a8d0ff;font-size:11px;font-weight:850;letter-spacing:3px}
        .tc-hero h1{font-size:clamp(36px,5vw,60px);line-height:1.1;margin:18px 0;letter-spacing:-1.5px}
        .tc-hero h1 span{display:block;color:#75b6ff}
        .tc-hero p{color:#e1e9f5;line-height:1.8;max-width:560px}
        .tc-hero-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}
        .tc-section{padding:58px 0}
        .tc-section-white{background:white}
        .tc-section-heading{margin-bottom:25px}
        .tc-section-heading h2{font-size:29px;font-weight:850;margin:0 0 8px}
        .tc-section-heading p{color:#77849a;font-size:13px;line-height:1.7}
        .tc-search{display:flex;gap:10px;margin:22px 0 28px}
        .tc-search input{width:100%;border:1px solid #dbe3ef;background:white;border-radius:10px;padding:13px 15px}
        .tc-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
        .tc-card{overflow:hidden;border:1px solid #e7edf6;background:white;border-radius:15px;box-shadow:0 5px 18px #1830520a}
        .tc-card-image{height:185px;background:linear-gradient(135deg,#dce9fb,#f2f6fc);display:grid;place-items:center;overflow:hidden;color:#2674ee;font-size:38px}
        .tc-card-image img{width:100%;height:100%;object-fit:cover;display:block}
        .tc-card-body{padding:18px}
        .tc-card-body h3{font-size:18px;font-weight:800;margin:0 0 8px}
        .tc-card-body p{color:#77849a;font-size:13px;line-height:1.7;min-height:42px}
        .tc-card-meta{display:flex;justify-content:space-between;gap:10px;color:#77849a;font-size:12px;margin:12px 0 16px}
        .tc-price{font-size:20px;font-weight:850;color:#2674ee}
        .tc-card-actions{display:flex;gap:8px;flex-wrap:wrap}
        .tc-alert{margin:18px 0;padding:13px 16px;border-radius:9px;background:#fff3cd;color:#664d03;font-size:13px;overflow-wrap:anywhere}
        .tc-empty{padding:28px;background:white;border:1px dashed #d8e1ef;border-radius:12px;color:#77849a;text-align:center}
        .tc-cart-layout{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}
        .tc-cart-item{display:flex;align-items:center;justify-content:space-between;gap:15px;border-bottom:1px solid #edf0f7;padding:15px 0}
        .tc-cart-item:last-child{border-bottom:0}
        .tc-cart-item-info{display:flex;align-items:center;gap:12px;min-width:0;flex:1}
        .tc-cart-item-image{width:76px;height:64px;flex:0 0 76px;border-radius:9px;overflow:hidden;background:#edf4ff;display:grid;place-items:center;color:#2674ee;font-size:24px}
        .tc-cart-item-image img{width:100%;height:100%;object-fit:cover;display:block}
        .tc-cart-item-name{min-width:0;overflow-wrap:anywhere}
        .tc-qty{display:flex;align-items:center;gap:10px}
        .tc-qty button{border:1px solid #dbe5f7;background:white;border-radius:6px;padding:4px 10px;cursor:pointer}
        .tc-footer{padding:24px 0;background:white;border-top:1px solid #e9edf5;color:#8792a5;font-size:12px}
        .tc-footer-inner{display:flex;justify-content:space-between;gap:15px;flex-wrap:wrap}
        @media(max-width:900px){.tc-nav-links{display:none}.tc-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(max-width:600px){.tc-grid,.tc-cart-layout{grid-template-columns:1fr}.tc-hero{padding:65px 0 80px}.tc-section{padding:42px 0}.tc-search{flex-direction:column}.tc-cart-item{align-items:flex-start;flex-wrap:wrap}.tc-cart-item-info{width:100%}.tc-qty{margin-left:auto}}
      `}</style>

      {/* NAVBAR */}
      <header className="tc-navbar">
        <div className="tc-container tc-nav-inner">
          <Link to="/" className="tc-logo">
            <span className="tc-logo-icon">✈</span>
            <span>
              Tour<span>Connect</span>
            </span>
          </Link>

          <nav className="tc-nav-links">
            <a href="#home">Home</a>
            <a href="#destinations">Destinations</a>
            <a href="#packages">Tour Packages</a>
            <a href="#cart">
              Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
            </a>
          </nav>

          <div className="tc-nav-actions">
            {token ? (
              <>
                <span className="tc-btn tc-btn-outline">{role || "User"}</span>

                <button
                  className="tc-btn tc-btn-outline"
                  onClick={() => {
                    ["token", "jwtToken", "userData", "role", "id"].forEach(
                      (key) => localStorage.removeItem(key)
                    );
                    navigate("/login");
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="tc-btn tc-btn-outline">
                  Login
                </Link>

                <Link to="/register" className="tc-btn tc-btn-primary">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="tc-hero" id="home">
        <div className="tc-container">
          <div className="tc-hero-content">
            <div className="tc-eyebrow">DISCOVER YOUR NEXT ADVENTURE</div>

            <h1>
              Explore the World <span>Create Memories</span>
            </h1>

            <p>
              Discover destinations, explore tour packages, find comfortable
              stays, and plan your next journey with TourConnect.
            </p>

            <div className="tc-hero-actions">
              <a href="#packages" className="tc-btn tc-btn-primary">
                Explore Packages →
              </a>

              <a href="#destinations" className="tc-btn tc-btn-outline">
                Discover Destinations
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH */}
      <section className="tc-section">
        <div className="tc-container">
          <div className="tc-section-heading">
            <h2>Find your next trip</h2>
            <p>
              Search destinations and tour packages available on TourConnect.
            </p>
          </div>

          <div className="tc-search">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search destination, place, or tour package..."
              aria-label="Search destinations and tour packages"
            />

            <a href="#destinations" className="tc-btn tc-btn-primary">
              Search
            </a>
          </div>

          {loading && (
            <div className="tc-alert">Loading travel information...</div>
          )}

          {error && <div className="tc-alert">{error}</div>}
        </div>
      </section>

      {/* POPULAR DESTINATIONS */}
      <section className="tc-section tc-section-white" id="destinations">
        <div className="tc-container">
          <div className="tc-section-heading">
            <h2>Popular Destinations</h2>
            <p>Explore places added to TourConnect.</p>
          </div>

          {!loading && filteredDestinations.length === 0 ? (
            <div className="tc-empty">No destinations found.</div>
          ) : (
            <div className="tc-grid">
              {filteredDestinations.map((destination, index) => {
                const image = getDestinationImage(destination);

                return (
                  <article
                    className="tc-card"
                    key={getId(destination) || index}
                  >
                    <div className="tc-card-image">
                      <img
                        src={image}
                        alt={
                          destination.name ||
                          destination.destinationName ||
                          "Destination"
                        }
                        loading="lazy"
                        onError={(event) => {
                          console.error("Destination image failed:", image);
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    </div>

                    <div className="tc-card-body">
                      <h3>
                        {destination.name ||
                          destination.destinationName ||
                          "Destination"}
                      </h3>

                      <p>
                        {destination.description ||
                          "Discover this destination."}
                      </p>

                      <div className="tc-card-meta">
                        <span>
                          {[destination.state, destination.country]
                            .filter(Boolean)
                            .join(", ") || "Explore India"}
                        </span>
                      </div>

                      <button
                        className="tc-btn tc-btn-outline"
                        onClick={() => {
                          setSearch(
                            destination.name ||
                              destination.destinationName ||
                              ""
                          );

                          document
                            .getElementById("packages")
                            ?.scrollIntoView({ behavior: "smooth" });
                        }}
                      >
                        View related packages
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* TOUR PACKAGES */}
      <section className="tc-section" id="packages">
        <div className="tc-container">
          <div className="tc-section-heading">
            <h2>Tour Packages</h2>
            <p>
              Choose a package, review its details, and add it to your cart.
            </p>
          </div>

          {/* FILTER PANEL */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
              gap: 14,
              marginBottom: 24,
              padding: 18,
              background: "#fff",
              border: "1px solid #e7edf6",
              borderRadius: 12,
            }}
          >
            <div>
              <label style={labelStyle} htmlFor="tc-sort">
                Sort packages
              </label>

              <select
                id="tc-sort"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                style={fieldStyle}
              >
                <option value="default">Default order</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="duration-low">Duration: Short to Long</option>
                <option value="duration-high">Duration: Long to Short</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>

            <div>
              <label style={labelStyle} htmlFor="tc-destination-filter">
                Destination
              </label>

              <select
                id="tc-destination-filter"
                value={destinationFilter}
                onChange={(event) => setDestinationFilter(event.target.value)}
                style={fieldStyle}
              >
                <option value="all">All destinations</option>

                {packageDestinations.map((destination) => (
                  <option key={destination} value={destination}>
                    {destination}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle} htmlFor="tc-max-price">
                Maximum price (₹)
              </label>

              <input
                id="tc-max-price"
                type="number"
                min="0"
                placeholder="Any price"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                style={fieldStyle}
              />
            </div>

            <div>
              <label style={labelStyle} htmlFor="tc-min-duration">
                Minimum days
              </label>

              <input
                id="tc-min-duration"
                type="number"
                min="1"
                placeholder="Any duration"
                value={minDuration}
                onChange={(event) => setMinDuration(event.target.value)}
                style={fieldStyle}
              />
            </div>

            <div>
              <label style={labelStyle} htmlFor="tc-max-duration">
                Maximum days
              </label>

              <input
                id="tc-max-duration"
                type="number"
                min="1"
                placeholder="Any duration"
                value={maxDuration}
                onChange={(event) => setMaxDuration(event.target.value)}
                style={fieldStyle}
              />
            </div>

            <div style={{ display: "flex", alignItems: "end" }}>
              <button
                className="tc-btn tc-btn-outline"
                style={{ width: "100%" }}
                onClick={() => {
                  setSearch("");
                  setSortBy("default");
                  setDestinationFilter("all");
                  setMaxPrice("");
                  setMinDuration("");
                  setMaxDuration("");
                }}
              >
                Clear filters
              </button>
            </div>
          </div>

          <p style={{ color: "#77849a", fontSize: 13, marginBottom: 18 }}>
            Showing {filteredPackages.length} of {packages.length} tour
            packages
          </p>

          {!loading && filteredPackages.length === 0 ? (
            <div className="tc-empty">No tour packages found.</div>
          ) : (
            <div className="tc-grid">
              {filteredPackages.map((item, index) => {
                const image = getImage(item);

                return (
                  <article className="tc-card" key={getId(item) || index}>
                    <div className="tc-card-image">
                      {image ? (
                        <img
                          src={image}
                          alt={item.name || item.packageName || "Tour package"}
                          loading="lazy"
                          onError={(event) => {
                            console.error("Package image failed:", image);
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        "🎒"
                      )}
                    </div>

                    <div className="tc-card-body">
                      <h3>
                        {item.name || item.packageName || "Tour Package"}
                      </h3>

                      <p>
                        {item.description || "Explore this tour package."}
                      </p>

                      <div className="tc-card-meta">
                        <span>{getDestinationName(item)}</span>
                        <span>{getPackageDuration(item) || "—"} days</span>
                      </div>

                      <div className="tc-card-meta">
                        <span>
                          Available slots: {item.availableSlots ?? "—"}
                        </span>

                        <strong className="tc-price">
                          {money(getPackagePrice(item))}
                        </strong>
                      </div>

                      <div className="tc-card-actions">
                        <button
                          className="tc-btn tc-btn-outline"
                          onClick={() => {
                            const packageId = getId(item);

                            if (!packageId) {
                              setCheckoutMessage(
                                "This package has no valid ID."
                              );
                              return;
                            }

                            navigate(`/package/${packageId}`);
                          }}
                        >
                          Details
                        </button>

                        <button
                          className="tc-btn tc-btn-primary"
                          onClick={() => addToCart(item)}
                        >
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* PACKAGE DETAILS MODAL */}
      {selectedPackage && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedPackage(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 200,
            background: "#101d35aa",
            display: "grid",
            placeItems: "center",
            padding: 18,
          }}
        >
          <div
            className="tc-card"
            onClick={(event) => event.stopPropagation()}
            style={{ width: "min(560px,100%)", padding: 24 }}
          >
            <h2>
              {selectedPackage.name ||
                selectedPackage.packageName ||
                "Tour Package"}
            </h2>

            <p>
              {selectedPackage.description ||
                "No additional description available."}
            </p>

            <p>
              <strong>Destination:</strong>{" "}
              {getDestinationName(selectedPackage)}
            </p>

            <p>
              <strong>Duration:</strong>{" "}
              {getPackageDuration(selectedPackage) || "—"} days
            </p>

            <p>
              <strong>Price:</strong>{" "}
              {money(getPackagePrice(selectedPackage))}
            </p>

            <div className="tc-card-actions">
              <button
                className="tc-btn tc-btn-outline"
                onClick={() => setSelectedPackage(null)}
              >
                Close
              </button>

              <button
                className="tc-btn tc-btn-primary"
                onClick={() => {
                  addToCart(selectedPackage);
                  setSelectedPackage(null);

                  document
                    .getElementById("cart")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CART AND ORDER SUMMARY */}
      <section className="tc-section tc-section-white" id="cart">
        <div className="tc-container">
          <div className="tc-section-heading">
            <h2>Your Cart & Order Summary</h2>
            <p>
              Review your tour packages. Hotel accommodation is included in
              the package price.
            </p>
          </div>

          {!isTourist && (
            <div className="tc-alert">
              Log in with a Tourist account to use booking features.{" "}
              <Link to="/login">Login</Link>
            </div>
          )}

          {checkoutMessage && (
            <div className="tc-alert" role="status">
              {checkoutMessage}

              <button
                onClick={() => setCheckoutMessage("")}
                style={{
                  float: "right",
                  border: 0,
                  background: "transparent",
                  cursor: "pointer",
                }}
                aria-label="Dismiss message"
              >
                ×
              </button>
            </div>
          )}

          {cart.length === 0 ? (
            <div className="tc-empty">
              Your cart is empty. Add a tour package to get started.
            </div>
          ) : (
            <div className="tc-cart-layout">
              <div className="tc-card" style={{ padding: 20 }}>
                {cart.map((item, index) => {
                  const cartImage = getImage(item);

                  return (
                    <div
                      className="tc-cart-item"
                      key={getId(item) || index}
                    >
                      <div className="tc-cart-item-info">
                        <div className="tc-cart-item-image">
                          {cartImage ? (
                            <img
                              src={cartImage}
                              alt={
                                item.name ||
                                item.packageName ||
                                "Tour package"
                              }
                              onError={(event) => {
                                console.error(
                                  "Cart package image failed:",
                                  cartImage
                                );
                                event.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            "🎒"
                          )}
                        </div>

                        <div className="tc-cart-item-name">
                          <strong>
                            {item.name || item.packageName || "Tour Package"}
                          </strong>

                          <div style={{ color: "#77849a", fontSize: 13 }}>
                            {money(getPackagePrice(item))} each
                          </div>
                        </div>
                      </div>

                      <div className="tc-qty">
                        <button
                          disabled={checkoutLoading}
                          onClick={() => changeQuantity(getId(item), -1)}
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          disabled={
                            checkoutLoading ||
                            (item.availableSlots != null &&
                              item.quantity >= Number(item.availableSlots))
                          }
                          onClick={() => changeQuantity(getId(item), 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                className="tc-card"
                style={{ padding: 22, alignSelf: "start" }}
              >
                <h3>Order Summary</h3>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    margin: "18px 0",
                  }}
                >
                  <span>Tour packages</span>
                  <strong>{money(packageTotal)}</strong>
                </div>

                <label style={labelStyle} htmlFor="tc-booking-date">
                  Travel start date
                </label>

                <input
                  id="tc-booking-date"
                  type="date"
                  min={getToday()}
                  value={bookingDate}
                  onChange={(event) => setBookingDate(event.target.value)}
                  disabled={checkoutLoading}
                  style={fieldStyle}
                />

                <div
                  style={{
                    background: "#f0f6ff",
                    border: "1px solid #dbe8ff",
                    borderRadius: 8,
                    padding: 12,
                    marginTop: 16,
                    color: "#31527f",
                    fontSize: 13,
                    lineHeight: 1.6,
                  }}
                >
                  Secure checkout with Razorpay Test Mode.
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    margin: "20px 0",
                  }}
                >
                  <span>Total</span>
                  <strong className="tc-price">
                    {money(checkoutTotal)}
                  </strong>
                </div>

                <button
                  className="tc-btn tc-btn-primary"
                  style={{ width: "100%" }}
                  onClick={razorpayCheckout}
                  disabled={!isTourist || checkoutLoading}
                >
                  {checkoutLoading
                    ? "Opening secure checkout..."
                    : "Pay securely with Razorpay"}
                </button>

                <p
                  style={{
                    color: "#77849a",
                    fontSize: 12,
                    lineHeight: 1.6,
                    marginTop: 12,
                  }}
                >
                  The backend must verify the Razorpay payment before
                  confirming a booking.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ABOUT */}
      <section className="tc-section" id="about">
        <div className="tc-container">
          <div className="tc-section-heading">
            <h2>Travel with TourConnect</h2>
            <p>
              Discover destinations, compare packages, and plan your next
              adventure.
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="tc-footer">
        <div className="tc-container tc-footer-inner">
          <strong>TourConnect</strong>

          <span>
            © {new Date().getFullYear()} TourConnect. All rights reserved.
          </span>
        </div>
      </footer>
    </div>
  );
}
