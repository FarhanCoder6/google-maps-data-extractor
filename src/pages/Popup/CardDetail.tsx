import React, { useEffect, useState, useCallback, useRef } from 'react';
import ResturentDetail from './ResturentDetail';
import Searchbox from './Searchbox';
type Restaurant = {
  name: string;
  rating: number;
  reviews: string;
  stars: string;
  price: string;
  resturentType: string;
  wheelchairHTML: string;
  address: string;
  timeHTML: string;
  sideImage: string;
  imageHTML: string;
  review: string;
};

type CityHistoryItem = {
  id: string;
  city: string;
  createdAt?: number;
};

const CardDetail: React.FC = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [cityHistory, setCityHistory] = useState<CityHistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [historyLoading, setHistoryLoading] = useState<boolean>(false);
  const [activeCity, setActiveCity] = useState<string>("");
  const [activeCityHistoryId, setActiveCityHistoryId] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [isGoogleMapsTab, setIsGoogleMapsTab] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [openIndices, setOpenIndices] = useState<number[]>([]);
  const [isAutoView, setIsAutoView] = useState<boolean>(false);
  const [processingIndex, setProcessingIndex] = useState<number | null>(null);
  const isLooping = useRef(false);


  const fetchRestaurants = useCallback(async () => {
    setLoading(true);

    try {
      // 1. Pehlay local storage se data load karein
      const result = await chrome.storage.local.get(['data', 'activeCity', 'activeCityHistoryId']);
      const cityFromStorage = (result.activeCity || "").trim();
      const historyIdFromStorage = (result.activeCityHistoryId || "").trim();
      setActiveCity(cityFromStorage);
      setActiveCityHistoryId(historyIdFromStorage);
      if (result.data && Array.isArray(result.data)) {
        setRestaurants(result.data);
        setError("");
      }

      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true
      });
      const onGoogleMaps = Boolean(tab?.url && tab.url.includes("google.com/maps"));
      setIsGoogleMapsTab(onGoogleMaps);

      // 2. Sirf agar Google Maps khula ho to naya data scrape karein
      if (tab?.id && onGoogleMaps) {
        const requestRestaurantData = async () => {
          try {
            return await chrome.tabs.sendMessage(tab.id!, { action: 'getResturent' });
          } catch (_) {
            await chrome.scripting.executeScript({
              target: { tabId: tab.id! },
              files: ['contentScript.bundle.js']
            });
            return await chrome.tabs.sendMessage(tab.id!, { action: 'getResturent' });
          }
        };

        const response = await requestRestaurantData();
        if (response && response.data && Array.isArray(response.data)) {
          chrome.storage.local.set({ data: response.data });
          setRestaurants(response.data);
          setError("");
          if (cityFromStorage && historyIdFromStorage) {
            await chrome.runtime.sendMessage({
              action: "SAVE_CITY_RESTAURANTS",
              city: cityFromStorage,
              historyId: historyIdFromStorage,
              restaurants: response.data
            });
          }
        } else if (Array.isArray(response)) {
          chrome.storage.local.set({ data: response });
          setRestaurants(response);
          setError("");
          if (cityFromStorage && historyIdFromStorage) {
            await chrome.runtime.sendMessage({
              action: "SAVE_CITY_RESTAURANTS",
              city: cityFromStorage,
              historyId: historyIdFromStorage,
              restaurants: response
            });
          }
        } else {
          if (!result.data) setError("No data received");
        }
      } else if (!result.data) {
        // Agar Google Maps nahi hai aur purana data bhi nahi hai
        setError("");
      }
    } catch (e) {
      // Agar koi error aye to purana data check karein
      const result = await chrome.storage.local.get(['data']);
      if (!result.data) setError("Failed to connect. Open Google Maps and refresh.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  const handleViewDetail = useCallback(async (payload: Restaurant, index: number) => {
    setOpenIndices((prev) => (prev.includes(index) ? prev : [...prev, index]));
    try {
      // Target Google Maps tab specifically so it works even if another tab (like ChatGPT) is active
      const tabs = await chrome.tabs.query({ url: "*://*.google.com/maps*" });
      const tab = tabs.length > 0 ? tabs[0] : (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
      if (!tab?.id) return;
      if (!tab.url || !tab.url.includes("google.com/maps")) return;

      await chrome.tabs.sendMessage(tab.id, { action: 'viewDetail', payload });
    } catch (error) {
      console.error("Error clicking view detail:", error);
    }
  }, []);

  useEffect(() => {
    const listener = (message: any, sender: chrome.runtime.MessageSender, sendResponse: (response?: any) => void) => {
      if (message.type === 'SCROLL_COMPLETE') {
        console.log('✅ SCROLL_COMPLETE message received in CardDetail, refetching restaurants...');
        fetchRestaurants();
        setIsAutoView(true);
      }
    };

    chrome.runtime.onMessage.addListener(listener);

    return () => {
      chrome.runtime.onMessage.removeListener(listener);
    };
  }, [fetchRestaurants]);

  useEffect(() => {
    if (isAutoView && restaurants.length > 0 && !loading) {
      if (isLooping.current) return;
      isLooping.current = true;

      const automateViews = async () => {
        try {
          for (let i = 0; i < restaurants.length; i++) {

            setProcessingIndex(i);
            const card = document.getElementById(`card-${i}`);
            if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });

            await handleViewDetail(restaurants[i], i);
            // Wait for 25 seconds for detail to show before clicking next (interruptible)
            for (let j = 0; j < 25; j++) {

              await new Promise((resolve) => setTimeout(resolve, 1000));
            }
          }
        } catch (err) {
          console.error("Automation error:", err);
        }
        setIsAutoView(false);
        setProcessingIndex(null);
        isLooping.current = false;

      };

    }
  }, [isAutoView, restaurants, handleViewDetail, loading]);


  const handleSearch = async (query: string) => {
    const parsedCity = query.trim();
    if (!parsedCity) return;
    setLoading(true);
    try {
      setActiveCity(parsedCity);
      const historyId =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      await chrome.storage.local.set({
        shouldScroll: true,
        activeCity: parsedCity,
        activeCityHistoryId: historyId
      });
      setActiveCityHistoryId(historyId);

      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true
      });
      const url = `https://www.google.com/maps/search/${encodeURIComponent(query)}`;
      if (tab?.url && tab.url.includes("google.com/maps")) {
        if (tab.id) await chrome.tabs.update(tab.id, { url });
      } else {
        await chrome.tabs.create({ url });
      }

      // Save history in background so opening map remains fast.
      chrome.runtime
        .sendMessage({
          action: "SAVE_CITY_HISTORY",
          city: parsedCity,
          historyId
        })
        .catch((err) => {
          console.error("Failed to save city history:", err);
        });
    } catch (e) {
      setError("Search failed");
    } finally {
      setLoading(false);
    }
  };

  const fetchCityHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const response = await chrome.runtime.sendMessage({
        action: "GET_CITY_HISTORY",
        maxItems: 30
      });

      if (response?.success && Array.isArray(response.history)) {
        const cities = response.history
          .map((item: { id?: string; city?: string; createdAt?: number }) => ({
            id: item.id || "",
            city: item.city?.trim() || "",
            createdAt: item.createdAt,
          }))
          .filter((item: CityHistoryItem) => Boolean(item.id && item.city));
        setCityHistory(cities);
      } else {
        setCityHistory([]);
      }
    } catch (error) {
      console.error("Failed to fetch city history:", error);
      setCityHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const toggleHistory = async () => {
    const next = !showHistory;
    setShowHistory(next);
    if (next) {
      await fetchCityHistory();
    }
  };

  const handleHistoryCityClick = async (city: string, historyId: string) => {
    const selectedCity = city.trim();
    const selectedHistoryId = historyId.trim();
    if (selectedCity && selectedCity === activeCity && selectedHistoryId === activeCityHistoryId) {
      setShowHistory(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await Promise.race([
        chrome.runtime.sendMessage({
          action: "GET_CITY_RESTAURANTS",
          city: selectedCity,
          historyId: selectedHistoryId
        }),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error("History load timeout. Please try again.")), 12000)
        )
      ]) as any;

      if (response?.success && Array.isArray(response.restaurants) && response.restaurants.length > 0) {
        setRestaurants(response.restaurants);
        setActiveCity(selectedCity);
        setActiveCityHistoryId(selectedHistoryId);
        await chrome.storage.local.set({
          data: response.restaurants,
          activeCity: selectedCity,
          activeCityHistoryId: selectedHistoryId
        });
      } else {
        setRestaurants([]);
        setError(response?.reason || "Firebase me is city ka data nahi mila.");
      }
    } catch (err) {
      console.error("Failed to load city data from Firebase:", err);
      setError((err as Error)?.message || "History data load failed.");
    } finally {
      setShowHistory(false);
      setLoading(false);
    }
  };

  const handleDeleteHistoryItem = async (id: string) => {
    try {
      await chrome.runtime.sendMessage({
        action: "DELETE_CITY_HISTORY",
        id
      });
      setCityHistory((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error("Failed to delete history item:", err);
    }
  };

  const handleNewChat = async () => {
    setShowHistory(false);
    setRestaurants([]);
    setActiveCity("");
    setActiveCityHistoryId("");
    setError("");
    await chrome.storage.local.remove(['data', 'activeCity', 'activeCityHistoryId']);
  };

  if (loading && !isGoogleMapsTab) return <div className='detail'>Loading...</div>;
  if (error) return <div className='mainbody' style={{ color: 'red' }}>{error}</div>;




  const handleStart = () => {
    chrome.runtime.sendMessage({ action: 'START_CLICKING' });
  };

  const handleStop = () => {
    chrome.runtime.sendMessage({ action: 'STOP_CLICKING' });
  };

  return (
    <div
      className={`mainbody ${restaurants.length === 0 ? 'empty' : 'has-data'}`}
    >
<div style={{marginLeft:'4px',fontSize:'20px',fontWeight:'bold'}}>Restaurants Data</div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          gap: '12px',
          padding: '10px 0'
        }}
      >
      <div className="btn-container" style={{ display: 'flex', gap: '15px',marginTop:'15px' }}>
        <button onClick={handleStart} style={{ padding: '8px 15px', backgroundColor: '#007B8B', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>Start</button>
        <button onClick={handleStop} style={{ padding: '8px 15px', backgroundColor: '#007B8B', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>Stop</button>
      </div>


      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px',fontWeight:'bold' }}>
        <span
          style={{ fontSize: '16px', cursor: 'pointer', padding: '0 10px', color: '#007B8B', lineHeight: 1 }}
          onClick={handleNewChat}
          title="New Chat"
        >
          <i className="fa-solid fa-plus"></i>
        </span>
        <span
          style={{
            color: '#007B8B',
            cursor: 'pointer',
            padding: '0 10px',
            fontSize: '16px',
            lineHeight: 1
          }}
          onClick={toggleHistory}
          title='Task history'
        >
         <i className="fa-solid fa-clock-rotate-left"></i>
        </span>
      </div>
      </div>


      {showHistory && (
        <div style={{ margin: '0 auto 10px', width: '90%', border: '1px solid #d8e5e8', borderRadius: '8px', padding: '10px',maxHeight:'250px',overflowY:'auto' }}>
          {historyLoading && <div style={{ fontSize: '12px' }}>Loading history...</div>}
          {!historyLoading && cityHistory.length === 0 && (
            <div style={{ fontSize: '12px', color: '#666' }}>No city history found.</div>
          )}
          {!historyLoading && cityHistory.map((item, idx) => (
            <div
              key={item.id}
              onClick={() => handleHistoryCityClick(item.city, item.id)}
              style={{
                padding: '6px 0',
                cursor: 'pointer',
                borderBottom: idx < cityHistory.length - 1 ? '1px solid #efefef' : 'none',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <span>{item.city}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteHistoryItem(item.id);
                }}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: '#999',
                  cursor: 'pointer',
                  fontSize: '14px',
                  lineHeight: 1
                }}
                aria-label={`Delete ${item.city} from history`}
              >
                x
              </button>
            </div>
          ))}
        </div>
      )}
      {activeCity && (
        <div style={{ width: '90%', marginBottom: '15px',marginLeft:'8px',fontSize: '14px', color: '#5f6368' }}>
          Active City: <strong style={{ color: '#007B8B' }}>{activeCity}</strong>
        </div>
      )}
      <Searchbox onSearch={handleSearch} total={restaurants.length} />
      {restaurants.map((res, index) => (
        <div
          key={index}
          id={`card-${index}`}
          className="restaurantCard"
          style={{
            border: processingIndex === index ? '2px solid #007B8B' : undefined,
            backgroundColor: processingIndex === index ? '#f0f9fa' : undefined,
            
          }}
        >
          <div className='resturentMain'>
            <div>
              <div><strong>{res.name}</strong></div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px' }}>
                <span >{res.rating}</span>
                <span dangerouslySetInnerHTML={{ __html: res.stars }}></span>
                <span>{res.reviews}</span>
                <span>{res.price}</span>
              </div>

              <span className="review">
                {res.resturentType}
                {res.wheelchairHTML && (
                  <span dangerouslySetInnerHTML={{ __html: res.wheelchairHTML }} />
                )}
                {res.address && ` ${res.address}`}
              </span>

              <div style={{ marginBottom: '5px' }} dangerouslySetInnerHTML={{ __html: res.timeHTML }}></div>
            </div>
            <div dangerouslySetInnerHTML={{ __html: res.sideImage }} ></div>
          </div>

          <div style={{ display: 'flex', gap: '3px', marginBottom: '5px' }}>
            <div dangerouslySetInnerHTML={{ __html: res.imageHTML }}></div>
            <div>{res.review}</div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '12px', marginTop: '5px' }}>
            <div className='detail' onClick={() => handleViewDetail(res, index)}>view Detail</div>
          </div>

          {openIndices.includes(index) && <ResturentDetail
            data={res as any}
            autoSave={isAutoView && processingIndex === index}
          />}
        </div>
      ))}
    </div>
  );
};

export default CardDetail;
