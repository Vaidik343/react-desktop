
import React, { useEffect, useState } from "react";
import { MdLanguage, MdComputer, MdFileDownload } from "react-icons/md";
import { AiOutlineScan } from "react-icons/ai"; // scan icon replacement

import { useScan } from "../context/scanContext"; 
// import { downloadExcel } from "../utils/downloadExcel"; 
// import { scanLocalNetwork } from "../utils/networkScan"; 
// import "./Data.css";

 // CSS file with styles

const Data = () => {
  const {
    trigger,
    resetTrigger,
    allDevices,
    setAllDevices,
    filteredDevices,
    setFilteredDevices,
    searchQuery,
    setSearchQuery,
  } = useScan();

  const [loading, setLoading] = useState(false);
  const [webViewUrl, setWebViewUrl] = useState(null);

  const fetchData = async () => {
  setLoading(true);
  try {
    const devices = await window.api.scanNetwork();  // call Electron preload API
    setAllDevices(devices);
    setFilteredDevices(devices);
    setSearchQuery("");
  } catch (error) {
    console.error("Error fetching devices:", error.message);
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (trigger) {
      fetchData();
      resetTrigger();
    }
  }, [trigger]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredDevices(allDevices);
    } else {
      const q = searchQuery.toLowerCase();
      setFilteredDevices(
        allDevices.filter(
          (d) =>
            (d.ip || "").toLowerCase().includes(q) ||
            (d.mac || "").toLowerCase().includes(q) ||
            (d.hostname || "").toLowerCase().includes(q)
        )
      );
    }
  }, [searchQuery, allDevices]);

  const handleIpPress = (ip) => {
    const url = `http://${ip}`;
    window.open(url, "_blank");
  };

  if (webViewUrl) {
    return (
      <div className="webview-container">
        <div className="webview-header">
          <button onClick={() => setWebViewUrl(null)} className="back-btn">
            ← Back
          </button>
        </div>
        <iframe src={webViewUrl} title="WebView" className="webview-frame" />
      </div>
    );
  }

  return (
    <div className="container">
      {/* Top bar */}
      <div className="top-bar">
        <input
          type="text"
          placeholder="Search devices..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
        <div className="button-group">
        <button className="action-btn" onClick={fetchData}>
  <AiOutlineScan size={20} />
  <span>Scan</span>
</button>

       
        </div>
      </div>

      {loading && <p className="status-text">Loading...</p>}

      {!loading && filteredDevices.length === 0 ? (
        <p className="status-text">No devices found</p>
      ) : (
        <div className="card-wrapper">
          {filteredDevices.map((item, i) => (
            <div key={`${item.mac}-${i}`} className="device-card">
              <div className="device-info">
                {/* IP */}
                <div className="device-row clickable" onClick={() => handleIpPress(item.ip)}>
                  <MdLanguage size={20} />
                  <span><strong>IP:</strong> {item.ip}</span>
                </div>

                {/* Hostname */}
                <div className="device-row">
                  <MdComputer size={18} />
                  <span><strong>Hostname:</strong> {item.hostname}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <footer className="footer">@Dash cam</footer>
    </div>
  );
};

export default Data;

