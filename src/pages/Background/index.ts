import { addCardData, ResturantDetail, saveCityHistory, getCityHistory, saveCityRestaurants, getCityRestaurants, deleteCityHistory } from '../Popup/addData';

let activeTimeouts: any[] = [];
let aggregateQueue: Promise<void> = Promise.resolve();

const clearActiveTimeouts = () => {
    activeTimeouts.forEach((timeoutId) => clearTimeout(timeoutId));
    activeTimeouts = [];
};


const getTargetTab = (sender: chrome.runtime.MessageSender, callback: (tabId: number | undefined) => void) => {
    if (sender.tab?.id) {
        callback(sender.tab.id);
    } else {
        chrome.tabs.query({ url: "*://*.google.com/maps*" }, (tabs) => {
            if (tabs.length > 0 && tabs[0].id) {
                callback(tabs[0].id);
            } else {
                callback(undefined);
            }
        });
    }
};

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    // Handle async response for DATA_FROM_PAGE
    if (msg.action === "DATA_FROM_PAGE") {
        getTargetTab(sender, (tabId) => {
            if (tabId) {
                chrome.tabs.sendMessage(tabId, { action: "SHOW_PAGE_DATA", pageload: msg.pageload }, (response) => {
                    sendResponse(response);
                });
            }
        });
        return true;
    }

    if (msg.action === "START_SCROLL") {
        getTargetTab(sender, (tabId) => {
            if (tabId) {
                chrome.tabs.sendMessage(tabId, { action: "START_SCROLL" });
            }
        });
    } else if (msg.type === "SCROLL_COMPLETE") {
        console.log("Scroll complete received in background. Triggering sequential clicks.");
        chrome.storage.local.set({ shouldScroll: false });
        // Send message back to the sender tab (Content Script) instead of active tab
        if (sender.tab?.id) {
            chrome.tabs.sendMessage(sender.tab.id, { action: "START_CLICKING" });
        }
    } else if (msg.action === "VIEW_DETAIL") {
        if (sender.tab?.id) {
            chrome.tabs.sendMessage(sender.tab.id, { action: "viewDetail", payload: msg.data });
        }
    } else if (msg.action === "OPEN_RESTAURANT") {
        if (sender.tab?.id) {
            chrome.tabs.sendMessage(sender.tab.id, { action: "openRestaurant", index: msg.index });
        }
    } else if (msg.action === "START_CLICKING") {
        getTargetTab(sender, (tabId) => {
            if (tabId) {
                chrome.tabs.sendMessage(tabId, { action: "START_CLICKING" });
            }
        });
    } else if (msg.action === "STOP_CLICKING") {
        clearActiveTimeouts();
        getTargetTab(sender, (tabId) => {
            if (tabId) {
                chrome.tabs.sendMessage(tabId, { action: "STOP_CLICKING" });
            }
        });
    } else if (msg.action === "CLICK_MENU") {
        getTargetTab(sender, (tabId) => {
            if (tabId) {
                chrome.tabs.sendMessage(tabId, { action: "CLICK_MENU", data: msg.data });
            }
        });
    } else if (msg.action === "DELAYED_CLICK_MENU") {
        getTargetTab(sender, (tabId) => {
            if (tabId) {
                const timeoutId = setTimeout(() => {
                    chrome.tabs.sendMessage(tabId, { action: "CLICK_MENU", data: msg.data });
                    activeTimeouts = activeTimeouts.filter(id => id !== timeoutId);
                }, 10000);
                activeTimeouts.push(timeoutId);
            }
        });

    } else if (msg.action === "ReviewsSection") {
        getTargetTab(sender, (tabId) => {
            if (tabId) {
                chrome.tabs.sendMessage(tabId, { action: "ReviewsSection", data: msg.data });
            }
        });
    } else if (msg.action === "DELAYED_CLICK_REVIEWS") {
        getTargetTab(sender, (tabId) => {
            if (tabId) {
                const timeoutId = setTimeout(() => {
                    chrome.tabs.sendMessage(tabId, { action: "ReviewsSection", data: msg.data });
                    activeTimeouts = activeTimeouts.filter(id => id !== timeoutId);
                }, 18000);
                activeTimeouts.push(timeoutId);
            }
        });

    } else if (msg.action === "AboutSection") {
        getTargetTab(sender, (tabId) => {
            if (tabId) {
                chrome.tabs.sendMessage(tabId, { action: "AboutSection", data: msg.data });
            }
        });
    } else if (msg.action === "DELAYED_CLICK_ABOUT") {
        getTargetTab(sender, (tabId) => {
            if (tabId) {
                const timeoutId = setTimeout(() => {
                    chrome.tabs.sendMessage(tabId, { action: "AboutSection", data: msg.data });
                    activeTimeouts = activeTimeouts.filter(id => id !== timeoutId);
                }, 26000);
                activeTimeouts.push(timeoutId);
            }
        });

    } else if (msg.action === "AGGREGATE_DATA") {
        aggregateQueue = aggregateQueue.then(async () => {
            console.log("Received AGGREGATE_DATA message");
            const result = await chrome.storage.local.get(['tempScrape']);
            const tempScrape = result.tempScrape || {};
            const updatedScrape = { ...tempScrape, ...msg.data };
            await chrome.storage.local.set({ tempScrape: updatedScrape, restaurantDetail: updatedScrape });
            sendResponse({ success: true, current: updatedScrape });
        }).catch((error) => {
            console.error("AGGREGATE_DATA queue error:", error);
            sendResponse({ success: false, reason: (error as any)?.message || "Aggregate failed" });
        });
        return true;
    } else if (msg.action === "COMMIT_DATA") {
        (async () => {
            try {
                // Ensure all pending AGGREGATE_DATA writes are flushed before commit.
                await aggregateQueue;

                const result = await chrome.storage.local.get(['tempScrape', 'allDetail']);
                const allDetail = result.allDetail || [];
                const dataToSave = msg.data || result.tempScrape;

                if (!dataToSave || (Array.isArray(dataToSave) ? dataToSave.length === 0 : Object.keys(dataToSave).length === 0)) {
                    console.warn("No data to commit");
                    sendResponse({ success: false, reason: "No data to commit" });
                    return;
                }

                console.log("Starting Firebase commit for:", dataToSave);
                await ResturantDetail(dataToSave);
                console.log("Firebase commit successful");

                let newAllDetail;
                if (Array.isArray(dataToSave)) {
                    const existingNames = new Set(allDetail.map((r: any) => r.name));
                    const uniqueNew = dataToSave.filter((r: any) => !existingNames.has(r.name));
                    newAllDetail = [...allDetail, ...uniqueNew];
                } else {
                    if (!allDetail.some((r: any) => r.name === dataToSave.name)) {
                        newAllDetail = [...allDetail, dataToSave];
                    } else {
                        newAllDetail = allDetail.map((r: any) => r.name === dataToSave.name ? { ...r, ...dataToSave } : r);
                    }
                }

                await chrome.storage.local.set({
                    allDetail: newAllDetail,
                    tempScrape: {},
                    restaurantDetail: Array.isArray(dataToSave) ? dataToSave[0] : dataToSave
                });

                console.log("Data saved to allDetail in local storage. Total count:", newAllDetail.length);
                sendResponse({ success: true });
            } catch (error) {
                console.error("Error adding data to Firebase:", error);
                sendResponse({
                    success: false,
                    error: (error as any)?.message || "Unknown error",
                    reason: (error as any)?.message || "Unknown error"
                });
            }
        })();
        return true;
    } else if (msg.action === "SAVE_CITY_HISTORY") {
        const city = typeof msg.city === 'string' ? msg.city.trim() : '';
        const historyId = typeof msg.historyId === 'string' ? msg.historyId.trim() : '';
        if (!city) {
            sendResponse({ success: false, reason: "City is required" });
            return true;
        }

        (async () => {
            try {
                const id = await saveCityHistory(city, historyId);
                sendResponse({ success: true, id });
            } catch (error) {
                console.error("Error saving city history:", error);
                sendResponse({ success: false, reason: (error as any)?.message || "Unknown error" });
            }
        })();
        return true;
    } else if (msg.action === "GET_CITY_HISTORY") {
        const maxItems = typeof msg.maxItems === 'number' && msg.maxItems > 0 ? msg.maxItems : undefined;

        (async () => {
            try {
                const history = await getCityHistory(maxItems);
                sendResponse({ success: true, history });
            } catch (error) {
                console.error("Error fetching city history:", error);
                sendResponse({ success: false, reason: (error as any)?.message || "Unknown error", history: [] });
            }
        })();
        return true;
    } else if (msg.action === "SAVE_CITY_RESTAURANTS") {
        const city = typeof msg.city === 'string' ? msg.city.trim() : '';
        const restaurants = Array.isArray(msg.restaurants) ? msg.restaurants : [];
        const historyId = typeof msg.historyId === 'string' ? msg.historyId.trim() : '';
        if (!city || restaurants.length === 0) {
            sendResponse({ success: false, reason: "City and restaurants are required" });
            return true;
        }

        (async () => {
            try {
                const count = await saveCityRestaurants(city, restaurants, historyId);
                sendResponse({ success: true, count });
            } catch (error) {
                console.error("Error saving city restaurants:", error);
                sendResponse({ success: false, reason: (error as any)?.message || "Unknown error" });
            }
        })();
        return true;
    } else if (msg.action === "GET_CITY_RESTAURANTS") {
        const city = typeof msg.city === 'string' ? msg.city.trim() : '';
        const historyId = typeof msg.historyId === 'string' ? msg.historyId.trim() : '';
        if (!city && !historyId) {
            sendResponse({ success: false, reason: "City is required", restaurants: [] });
            return true;
        }

        (async () => {
            try {
                const restaurants = await getCityRestaurants(city, historyId);
                sendResponse({ success: true, restaurants });
            } catch (error) {
                console.error("Error getting city restaurants:", error);
                sendResponse({ success: false, reason: (error as any)?.message || "Unknown error", restaurants: [] });
            }
        })();
        return true;
    } else if (msg.action === "DELETE_CITY_HISTORY") {
        const id = typeof msg.id === 'string' ? msg.id.trim() : '';
        if (!id) {
            sendResponse({ success: false, reason: "History id is required" });
            return true;
        }

        (async () => {
            try {
                await deleteCityHistory(id);
                sendResponse({ success: true });
            } catch (error) {
                console.error("Error deleting city history:", error);
                sendResponse({ success: false, reason: (error as any)?.message || "Unknown error" });
            }
        })();
        return true;
    }
});










chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    // if (changeInfo.status === 'loading') {
    //     chrome.storage.local.remove('restaurantDetail');
    // }
    // if (changeInfo.status === 'loading') {
    //     chrome.storage.local.remove('restaurantDetail');
    // }

    if (changeInfo.status === 'complete' && tab.url && tab.url.includes("google.com/maps")) {
        chrome.storage.local.get(['shouldScroll'], (result) => {
            if (result.shouldScroll) {
                chrome.scripting.executeScript({
                    target: { tabId: tabId },
                    files: ['contentScript.bundle.js']
                }, () => {
                    // Ignore errors if script is already injected, just send the message
                    chrome.tabs.sendMessage(tabId, { action: "START_SCROLL" });
                    chrome.storage.local.set({ shouldScroll: false });
                });
            }
        });
    }
});

// chrome.tabs.onActivated.addListener(() => {
//     chrome.storage.local.remove('restaurantDetail');
// });
// chrome.tabs.onActivated.addListener(() => {
//     chrome.storage.local.remove('restaurantDetail');
// });
