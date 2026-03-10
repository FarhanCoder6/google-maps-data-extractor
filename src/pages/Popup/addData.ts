import {
  collection,
  addDoc,
  setDoc,
  getDocs,
  query,
  orderBy,
  limit,
  Timestamp,
  where,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { db } from "./firebase";

console.log("addData.ts file loaded"); // Check if file is loaded

const sanitizeForFirestore = (value: any): any => {
  if (value === undefined) return null;
  if (value === null) return null;
  if (typeof value === "number" && !Number.isFinite(value)) return null;
  if (Array.isArray(value)) return value.map((item) => sanitizeForFirestore(item));
  if (value instanceof Date || value instanceof Timestamp) return value;
  if (typeof value === "object") {
    const clean: Record<string, any> = {};
    Object.entries(value).forEach(([key, val]) => {
      const cleaned = sanitizeForFirestore(val);
      if (cleaned !== undefined) clean[key] = cleaned;
    });
    return clean;
  }
  return value;
};

const truncateString = (value: string, maxChars: number) => {
  if (value.length <= maxChars) return value;
  return `${value.slice(0, maxChars)}...`;
};

export const shrinkRestaurantPayload = (raw: any) => {
  const data = sanitizeForFirestore(raw || {});

  // Deduplicate reviews: Prefer reviewsInfo (usually top 10) over allReviews if both exist
  if (data.reviewsInfo && data.allReviews) {
    console.log("Deduplicating reviews: preferring reviewsInfo");
    delete data.allReviews;
  }

  const shrinkReview = (review: any) => ({
    reviewName: truncateString(String(review?.reviewName || ""), 100),
    reviewLocal: truncateString(String(review?.reviewLocal || ""), 100),
    reviewText: truncateString(String(review?.reviewText || ""), 800),
    reviewimgs: truncateString(String(review?.reviewimgs || ""), 1000), // usually an <img> tag src
    starTotal: truncateString(String(review?.starTotal || ""), 300),
    timestar: truncateString(String(review?.timestar || ""), 50),
    doticon: truncateString(String(review?.doticon || ""), 150),
    likeicon: truncateString(String(review?.likeicon || ""), 150),
    shareicon: truncateString(String(review?.shareicon || ""), 150),
    likebutton: truncateString(String(review?.likebutton || ""), 100),
    sharebutton: truncateString(String(review?.sharebutton || ""), 100),
    services: Array.isArray(review?.services)
      ? review.services.slice(0, 3).map((service: any) => ({
        price: truncateString(String(service?.price || ""), 100),
        priceText: truncateString(String(service?.priceText || ""), 200),
      }))
      : [],
    reviewImages: Array.isArray(review?.reviewImages)
      ? review.reviewImages.slice(0, 3).map((img: any) => truncateString(String(img || ""), 1200))
      : [],
  });

  const shrinkPeople = (person: any) => ({
    peopleName: truncateString(String(person?.peopleName || ""), 100),
    peopleRating: truncateString(String(person?.peopleRating || ""), 20),
    bakeryName: truncateString(String(person?.bakeryName || ""), 100),
    peopleImg: truncateString(String(person?.peopleImg || ""), 1000),
    peopleStar: truncateString(String(person?.peopleStar || ""), 150),
    peopleReviews: truncateString(String(person?.peopleReviews || ""), 100),
  });

  const shrinkPass = (input: any, reviewLimit: number, imageLimit: number, peopleLimit: number) => {
    const output = { ...input };
    if (Array.isArray(output.reviewsInfo)) output.reviewsInfo = output.reviewsInfo.slice(0, reviewLimit).map(shrinkReview);
    if (Array.isArray(output.allReviews)) output.allReviews = output.allReviews.slice(0, reviewLimit).map(shrinkReview);
    if (Array.isArray(output.peopleArray)) output.peopleArray = output.peopleArray.slice(0, peopleLimit).map(shrinkPeople);

    if (typeof output.imageData === "string") output.imageData = truncateString(output.imageData, imageLimit);
    if (typeof output.imagephoto === "string") output.imagephoto = truncateString(output.imagephoto, imageLimit);
    if (typeof output.imagtag === "string") output.imagtag = truncateString(output.imagtag, 1200);
    return output;
  };

  const getBytes = (value: any) => {
    try {
      return new TextEncoder().encode(JSON.stringify(value)).length;
    } catch {
      return 0;
    }
  };

  let output = shrinkPass(data, 10, 30000, 10);
  let size = getBytes(output);
  console.log("Initial payload size:", size);

  if (size > 800000) {
    output = shrinkPass(output, 6, 10000, 5);
    size = getBytes(output);
    console.log("Shrink pass 1 (800KB+), new size:", size);
  }
  if (size > 900000) {
    output = shrinkPass(output, 3, 5000, 2);
    size = getBytes(output);
    console.log("Shrink pass 2 (900KB+), new size:", size);
  }

  return output;
};



export const addCardData = async (data: any) => {
  console.log("addCardData called. Data:", data);

  try {
    if (!db) throw new Error("Database instance is undefined");

    // Check if data is an array (list of restaurants)
    if (Array.isArray(data)) {
      const promises = data.map((item) =>
        addDoc(collection(db, "cardDetails"), {
          ...item,
          createdAt: new Date(),
        })
      );
      const results = await Promise.all(promises);
      console.log("Batch card data added successfully. Count:", results.length);
      return results.map(doc => doc.id);
    } else {
      const docRef = await addDoc(collection(db, "cardDetails"), {
        ...data,
        createdAt: new Date(),
      });
      console.log("Card data added successfully with ID:", docRef.id);
      return docRef.id;
    }
  } catch (error) {
    console.error("Error adding card data: ", error);
    throw error;
  }
};




export const ResturantDetail = async (data: any) => {
  console.log("ResturantDetail called for:", data?.name);

  try {
    if (!db) throw new Error("Database instance is undefined");

    const shrunkenData = Array.isArray(data)
      ? data.map(item => ({ ...shrinkRestaurantPayload(item), createdAt: new Date() }))
      : { ...shrinkRestaurantPayload(data), createdAt: new Date() };

    if (Array.isArray(shrunkenData)) {
      const promises = shrunkenData.map((item) =>
        addDoc(collection(db, "ResturantDetail"), item)
      );
      const results = await Promise.all(promises);
      console.log("Batch ResturantDetail added successfully. Count:", results.length);
      return results.map(doc => doc.id);
    } else {
      const docRef = await addDoc(collection(db, "ResturantDetail"), shrunkenData);
      console.log("ResturantDetail saved successfully. ID:", docRef.id);
      return docRef.id;
    }
  } catch (error: any) {
    console.error("Error in ResturantDetail saving:", error);
    if (error?.code === 'out-of-range' || error?.message?.includes('too large')) {
      console.error("CRITICAL: DOCUMENT TOO LARGE even after shrinking!");
    }
    throw error;
  }
};

type CityHistory = {
  id: string;
  city: string;
  cityLower: string;
  createdAt: number;
};

const CITY_HISTORY_COLLECTION = "cityHistory";

export const saveCityHistory = async (
  cityName: string,
  preferredId?: string
): Promise<string | null> => {
  const city = cityName.trim();
  if (!city) return null;

  if (!db) throw new Error("Database instance is undefined");

  const cityLower = city.toLowerCase();
  const cleanPreferredId = (preferredId || "").trim();

  if (cleanPreferredId) {
    await setDoc(doc(db, CITY_HISTORY_COLLECTION, cleanPreferredId), {
      city,
      cityLower,
      createdAt: Date.now(),
    });
    return cleanPreferredId;
  }

  const docRef = await addDoc(collection(db, CITY_HISTORY_COLLECTION), {
    city,
    cityLower,
    createdAt: Date.now(),
  });

  return docRef.id;
};

export const getCityHistory = async (maxItems = 20): Promise<CityHistory[]> => {
  if (!db) throw new Error("Database instance is undefined");

  const historyQuery = query(
    collection(db, CITY_HISTORY_COLLECTION),
    orderBy("createdAt", "desc"),
    limit(maxItems)
  );
  const snapshot = await getDocs(historyQuery);

  const rows = snapshot.docs.map((doc) => {
    const data = doc.data() as {
      city?: string;
      cityLower?: string;
      createdAt?: number | Timestamp;
    };

    const createdAt =
      typeof data.createdAt === "number"
        ? data.createdAt
        : data.createdAt instanceof Timestamp
          ? data.createdAt.toMillis()
          : 0;

    return {
      id: doc.id,
      city: data.city || "",
      cityLower: data.cityLower || "",
      createdAt,
    };
  });

  // Defensive sort to keep stable "latest first" ordering even if old docs use mixed timestamp formats.
  rows.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  return rows;
};

export const deleteCityHistory = async (id: string): Promise<void> => {
  if (!db) throw new Error("Database instance is undefined");
  if (!id.trim()) return;

  await deleteDoc(doc(db, CITY_HISTORY_COLLECTION, id));
};

export const saveCityRestaurants = async (
  cityName: string,
  restaurants: any[],
  historyId?: string
): Promise<number> => {
  const city = cityName.trim();
  if (!city || !Array.isArray(restaurants) || restaurants.length === 0) return 0;
  if (!db) throw new Error("Database instance is undefined");

  const cityLower = city.toLowerCase();
  const savedAt = Date.now();
  const cleanHistoryId = (historyId || "").trim();
  const promises = restaurants.map((item) =>
    addDoc(collection(db, "cardDetails"), {
      ...item,
      city,
      cityLower,
      historyId: cleanHistoryId,
      savedAt,
    })
  );

  const result = await Promise.all(promises);
  return result.length;
};

export const getCityRestaurants = async (cityName: string, historyId?: string): Promise<any[]> => {
  const city = cityName.trim();
  const cleanHistoryId = (historyId || "").trim();
  if (!city && !cleanHistoryId) return [];
  if (!db) throw new Error("Database instance is undefined");

  const fetchRowsByHistoryId = async (id: string): Promise<any[]> => {
    try {
      const orderedQuery = query(
        collection(db, "cardDetails"),
        where("historyId", "==", id),
        orderBy("savedAt", "desc"),
        limit(1000)
      );
      const orderedSnapshot = await getDocs(orderedQuery);
      return orderedSnapshot.docs.map((d) => ({ id: d.id, ...d.data() } as any));
    } catch (error) {
      // Fallback for missing composite index or any ordered-query issue.
      const fallbackQuery = query(
        collection(db, "cardDetails"),
        where("historyId", "==", id),
        limit(3000)
      );
      const fallbackSnapshot = await getDocs(fallbackQuery);
      return fallbackSnapshot.docs.map((d) => ({ id: d.id, ...d.data() } as any));
    }
  };

  const fetchRowsByCity = async (lowerCity: string): Promise<any[]> => {
    try {
      const orderedQuery = query(
        collection(db, "cardDetails"),
        where("cityLower", "==", lowerCity),
        orderBy("savedAt", "desc"),
        limit(1000)
      );
      const orderedSnapshot = await getDocs(orderedQuery);
      return orderedSnapshot.docs.map((d) => ({ id: d.id, ...d.data() } as any));
    } catch (error) {
      // Fallback for missing composite index or any ordered-query issue.
      const fallbackQuery = query(
        collection(db, "cardDetails"),
        where("cityLower", "==", lowerCity),
        limit(3000)
      );
      const fallbackSnapshot = await getDocs(fallbackQuery);
      return fallbackSnapshot.docs.map((d) => ({ id: d.id, ...d.data() } as any));
    }
  };

  const toRestaurant = (row: any) => {
    const {
      id,
      city: _city,
      cityLower: _cityLower,
      historyId: _historyId,
      savedAt: _savedAt,
      ...restaurant
    } = row;
    return restaurant;
  };

  const dedupeRows = (rows: any[], includeSavedAt = false) => {
    const unique = new Map<string, any>();
    for (const row of rows) {
      const name = (row.name || "").toString().trim().toLowerCase();
      const address = (row.address || "").toString().trim().toLowerCase();
      const savedAt = includeSavedAt ? (row.savedAt || 0) : "";
      // If name/address are missing, fallback to row id so items don't collapse into one.
      const baseKey = name || address ? `${name}|${address}` : `id:${row.id}`;
      const key = includeSavedAt ? `${savedAt}|${baseKey}` : baseKey;
      if (unique.has(key)) continue;
      unique.set(key, row);
    }
    return Array.from(unique.values());
  };

  if (cleanHistoryId) {
    const historyRows = await fetchRowsByHistoryId(cleanHistoryId);

    historyRows.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
    return dedupeRows(historyRows).map(toRestaurant);
  }

  const cityLower = city.toLowerCase();
  const cityRows = await fetchRowsByCity(cityLower);
  cityRows.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));

  // Return all saved batches for the city (newest first).
  // Keep de-duplication only within each batch so repeated scrapes remain visible.
  return dedupeRows(cityRows, true).map(toRestaurant);
};
