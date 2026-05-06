import React, { useState, useEffect, useRef } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { useNavigate } from 'react-router-dom';
import { Search, TrendingUp, TrendingDown, Clock, Info, Bell, Plus, Star, Wallet, ArrowUpRight, ArrowDownRight, CheckCircle, XCircle, CreditCard, Landmark, Smartphone, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Simple Linear Regression algorithm
const predictNext = (data, points = 7) => {
  const n = data.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += data[i];
    sumXY += i * data[i];
    sumXX += i * i;
  }
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  const predictions = [];
  for (let i = n; i < n + points; i++) {
    predictions.push(slope * i + intercept);
  }
  return predictions;
};

const DashboardPage = () => {
  const { wallet, portfolio, executeTrade, depositFunds } = useAuth();
  const [symbol, setSymbol] = useState('AAPL');
  const [stockData, setStockData] = useState([150, 152, 148, 155, 157, 160, 158, 162, 165, 163, 168, 170]);
  const [prediction, setPrediction] = useState([]);
  const [realtimePrice, setRealtimePrice] = useState(170);
  const [notifications, setNotifications] = useState([]);
  const [isBullish, setIsBullish] = useState(true);
  const [timeframe, setTimeframe] = useState('1D');
  const [isFavorited, setIsFavorited] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [usStocks, setUsStocks] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();


  useEffect(() => {
    fetch('http://localhost:8000/api/stocks')
      .then(res => res.json())
      .then(data => setUsStocks(data.symbols || []))
      .catch(err => console.error(err));
  }, []);

  const filteredStocks = usStocks
    .filter(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
    .slice(0, 50);

  const handleStockSelect = (selectedSymbol) => {
    setSearchTerm('');
    setShowDropdown(false);
    navigate(`/live-market?symbol=${selectedSymbol}`);
  };

  // Trade state
  const [tradeQty, setTradeQty] = useState(1);
  const [tradeType, setTradeType] = useState('BUY');
  const [showTradeModal, setShowTradeModal] = useState(false);
  const [tradeStatus, setTradeStatus] = useState(null); // 'pending', 'success', 'error'
  const [paymentMethod, setPaymentMethod] = useState('UPI');

  const prevPriceRef = useRef(realtimePrice);

  useEffect(() => {
    const pred = predictNext(stockData);
    setPrediction(pred);
    setIsBullish(pred[pred.length - 1] > stockData[stockData.length - 1]);

    const interval = setInterval(() => {
      setRealtimePrice(prev => {
        const change = (Math.random() - 0.48) * 1.5;
        const newPrice = prev + change;
        if (Math.abs(newPrice - prevPriceRef.current) > 2.5) {
          addNotification(`${symbol} ${newPrice > prevPriceRef.current ? 'surged' : 'dropped'} to ₹${newPrice.toFixed(2)}`);
          prevPriceRef.current = newPrice;
        }
        return newPrice;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [symbol, stockData]);

  const addNotification = (msg) => {
    const id = Date.now();
    setNotifications(prev => [{ id, msg }, ...prev].slice(0, 3));
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  const handleTrade = (type) => {
    setTradeType(type);
    setShowTradeModal(true);
    setTradeStatus(null);
  };

  const processTrade = () => {
    setTradeStatus('pending');
    setTimeout(() => {
      const result = executeTrade({
        symbol,
        quantity: parseInt(tradeQty),
        price: realtimePrice,
        type: tradeType
      });
      if (result.success) {
        setTradeStatus('success');
        addNotification(`Successfully ${tradeType === 'BUY' ? 'purchased' : 'sold'} ${tradeQty} shares of ${symbol}`);
      } else {
        setTradeStatus('error');
        addNotification(`Trade failed: ${result.error}`);
      }
    }, 1500);
  };

  const handleTimeframeChange = (newTimeframe) => {
    setTimeframe(newTimeframe);
    const basePrice = stockData[0];
    let points = 12;
    if (newTimeframe === '1W') points = 24;
    if (newTimeframe === '1M') points = 30;
    if (newTimeframe === '1Y') points = 52;

    const newData = Array.from({ length: points }, (_, i) =>
      basePrice + (Math.random() * 40 - 20) + (i * 1.5)
    );
    setStockData(newData);
    setRealtimePrice(newData[newData.length - 1]);
    prevPriceRef.current = newData[newData.length - 1];
    addNotification(`Switched chart to ${newTimeframe} view`);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    navigate(`/live-market?symbol=${searchTerm.trim().toUpperCase()}`);
    setSearchTerm('');
  };

  const chartData = {
    labels: [...Array(stockData.length).keys()].map(i => `${timeframe} pt ${i + 1}`).concat([...Array(7).keys()].map(i => `Future ${i + 1}`)),
    datasets: [
      {
        label: `${symbol} Historical`,
        data: stockData,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        shadowColor: 'rgba(59, 130, 246, 0.5)',
        shadowBlur: 10,
        fill: true,
        tension: 0.4,
        pointRadius: stockData.length > 20 ? 0 : 4,
        pointBackgroundColor: '#3b82f6',
      },
      {
        label: `${symbol} Predicted`,
        data: [...Array(stockData.length - 1).fill(null), stockData[stockData.length - 1], ...prediction],
        borderColor: isBullish ? '#10b981' : '#ef4444',
        borderDash: [5, 5],
        backgroundColor: 'transparent',
        tension: 0.4,
        pointRadius: 0,
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e293b',
        titleColor: '#94a3b8',
        bodyColor: '#f8fafc',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        padding: 12,
        displayColors: false,
      },
    },
    scales: {
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)', drawBorder: false },
        ticks: { color: '#94a3b8', font: { size: 10 } }
      },
      x: {
        grid: { display: false },
        ticks: { color: '#94a3b8', font: { size: 10 } }
      }
    },
    interaction: { intersect: false, mode: 'index' },
  };

  return (
    <div className="dashboard-container">
      <div className="notification-toast">
        <AnimatePresence>
          {notifications.map(n => (
            <motion.div key={n.id} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 0.5 }} className="toast glass">
              <Bell size={16} color="#3b82f6" />
              <span>{n.msg}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="dashboard-header">
        <div className="header-left">
          <motion.h1 initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>Invest Mitra Dashboard</motion.h1>
          <p>Experience seamless trading with AI-driven insights.</p>
        </div>
        <div className="header-right">
          <div className="search-bar" style={{ position: 'relative' }}>
            <Search size={20} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search US Stock..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value.toUpperCase());
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
              style={{ width: '100%', outline: 'none', background: 'transparent', border: 'none', color: 'inherit' }}
            />
            <AnimatePresence>
              {showDropdown && searchTerm && (
                <motion.div
                  className="search-dropdown glass"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '10px', maxHeight: '250px', overflowY: 'auto', borderRadius: '12px', zIndex: 100, background: 'var(--bg-card)', border: '1px solid var(--border-glass)' }}
                >
                  {filteredStocks.length > 0 ? (
                    filteredStocks.map(stock => (
                      <div
                        key={stock}
                        className="dropdown-item"
                        onClick={() => handleStockSelect(stock)}
                        style={{ padding: '12px 18px', cursor: 'pointer', borderBottom: '1px solid var(--border-glass)', display: 'flex', alignItems: 'center', gap: '10px' }}
                      >
                        <TrendingUp size={14} color="#3b82f6" />
                        <strong>{stock}</strong>
                      </div>
                    ))
                  ) : (
                    <div style={{ padding: '12px 18px', color: 'var(--text-secondary)' }}>No symbols found</div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="wallet-badge glass">
            <Wallet size={20} color="#3b82f6" />
            <div className="wallet-info">
              <span className="label">Wallet Balance</span>
              <span className="value">${wallet.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
            <button className="add-funds-btn" onClick={() => navigate('/payment')} title="Add Funds">
              <Plus size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="main-content">
          <motion.div className="chart-section glass" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="chart-header">
              <div className="stock-info">
                <div className="stock-title-row">
                  <span className="stock-name">{symbol} / INR</span>
                  <span className="badge-live pulse-animation">LIVE</span>
                </div>
                <span className="stock-price">${realtimePrice.toFixed(2)}</span>
                <div className={`stock-change ${isBullish ? 'pos' : 'neg'}`}>
                  {isBullish ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                  <span>{isBullish ? '+3.2' : '-1.5'}%</span>
                </div>
              </div>
              <div className="chart-actions">
                {['1D', '1W', '1M', '1Y'].map(tf => (
                  <button
                    key={tf}
                    className={timeframe === tf ? 'active' : ''}
                    onClick={() => handleTimeframeChange(tf)}
                  >
                    {tf}
                  </button>
                ))}
                <button
                  className={`icon-btn ${isFavorited ? 'favorited' : ''}`}
                  onClick={() => {
                    setIsFavorited(!isFavorited);
                    addNotification(`${symbol} ${!isFavorited ? 'added to' : 'removed from'} favorites`);
                  }}
                >
                  <Star size={18} fill={isFavorited ? "#fbbf24" : "none"} color={isFavorited ? "#fbbf24" : "currentColor"} />
                </button>
              </div>
            </div>

            <div className="chart-wrapper">
              <Line data={chartData} options={options} />
            </div>

            <div className="trade-actions-bar">
              <button className="trade-btn buy" onClick={() => handleTrade('BUY')}>Buy {symbol}</button>
              <button className="trade-btn sell" onClick={() => handleTrade('SELL')}>Sell {symbol}</button>
            </div>
          </motion.div>

          <motion.div className="portfolio-mini-card glass" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <div className="card-header">
              <h3>Active Portfolio</h3>
              <button className="view-all" onClick={() => navigate('/portfolio')}>View Full Portfolio</button>
            </div>
            <div className="portfolio-list">
              {portfolio.length === 0 ? (
                <div className="empty-portfolio">No active positions in your holdings.</div>
              ) : (
                portfolio.slice(0, 2).map(p => (
                  <div key={p.symbol} className="portfolio-item">
                    <div className="item-info">
                      <span className="item-symbol">{p.symbol}</span>
                      <span className="item-qty">{p.quantity} Units Owned</span>
                    </div>
                    <div className="item-stats">
                      <span className="item-value">${(p.quantity * realtimePrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      <span className="item-pnl pos">+12.4%</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </div>

        <div className="sidebar-section">
          <motion.div className="prediction-card glass" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="card-title">
              <h3>AI Intelligence</h3>
              <Info size={18} color="#94a3b8" />
            </div>
            <div className="pred-content">
              <div className="pred-item">
                <span className="label">Forecast Outlook</span>
                <span className={`value ${isBullish ? 'pos' : 'neg'}`}>{isBullish ? 'Strong Bullish' : 'Bearish Warning'}</span>
              </div>
              <div className="pred-item">
                <span className="label">Price Target (7D)</span>
                <span className="value">${prediction[prediction.length - 1]?.toFixed(2)}</span>
              </div>
              <div className="pred-item">
                <span className="label">Confidence Score</span>
                <div className="confidence-pills-wrap">
                  <div className="confidence-pill">
                    <div className="fill" style={{ width: '88%' }}></div>
                  </div>
                  <span className="value">88%</span>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div className="news-card glass" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
            <div className="card-title">
              <h3>Market Pulse</h3>
              <Zap size={18} color="#3b82f6" />
            </div>
            <div className="news-feed">
              <div className="news-item">
                <div className="news-content">
                  <span className="time">JUST NOW</span>
                  <p>Investors analyzing {symbol} volatility clusters ahead of market close.</p>
                </div>
              </div>
              <div className="news-item">
                <div className="news-content">
                  <span className="time">15 MIN AGO</span>
                  <p>Quantum-AI models suggest resistance at ${(realtimePrice * 1.05).toFixed(2)} level.</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Trade Modal */}
      <AnimatePresence>
        {showTradeModal && (
          <div
            className="modal-overlay"
            onClick={(e) => {
              if (e.target.className === 'modal-overlay' && tradeStatus !== 'pending') {
                setShowTradeModal(false);
              }
            }}
          >
            <motion.div className="trade-modal glass" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
              <div className="modal-header">
                <h2>{tradeType === 'BUY' ? 'Buy' : 'Sell'} {symbol}</h2>
                <button className="close-btn" onClick={() => setShowTradeModal(false)}>×</button>
              </div>

              {tradeStatus === null ? (
                <div className="modal-body">
                  <div className="price-display">
                    <span className="label">Market Price</span>
                    <span className="price">${realtimePrice.toFixed(2)}</span>
                  </div>
                  <div className="input-section">
                    <label>Quantity</label>
                    <div className="qty-input">
                      <button onClick={() => setTradeQty(Math.max(1, tradeQty - 1))}>-</button>
                      <input type="number" value={tradeQty} onChange={(e) => setTradeQty(Math.max(1, parseInt(e.target.value) || 1))} />
                      <button onClick={() => setTradeQty(tradeQty + 1)}>+</button>
                    </div>
                  </div>
                  <div className="payment-options">
                    <label>Payment Method</label>
                    <div className="methods-grid">
                      <div className={`method-item ${paymentMethod === 'UPI' ? 'active' : ''}`} onClick={() => setPaymentMethod('UPI')}>
                        <Smartphone size={20} />
                        <span>UPI</span>
                      </div>
                      <div className={`method-item ${paymentMethod === 'Bank' ? 'active' : ''}`} onClick={() => setPaymentMethod('Bank')}>
                        <Landmark size={20} />
                        <span>NetBanking</span>
                      </div>
                      <div className={`method-item ${paymentMethod === 'Card' ? 'active' : ''}`} onClick={() => setPaymentMethod('Card')}>
                        <CreditCard size={20} />
                        <span>Card</span>
                      </div>
                    </div>
                  </div>
                  <div className="order-summary">
                    <div className="summary-row">
                      <span>Subtotal</span>
                      <span>${(tradeQty * realtimePrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                    <div className="summary-row">
                      <span>Brokerage (0.01%)</span>
                      <span>${(tradeQty * realtimePrice * 0.0001).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                    <div className="summary-row total">
                      <span>Total Amount</span>
                      <span>${(tradeQty * realtimePrice * 1.0001).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                  <button className={`confirm-trade-btn ${tradeType.toLowerCase()}`} onClick={processTrade}>
                    Confirm {tradeType === 'BUY' ? 'Purchase' : 'Sale'}
                  </button>
                </div>
              ) : tradeStatus === 'pending' ? (
                <div className="modal-status pending">
                  <div className="loader"></div>
                  <h3>Processing Transaction...</h3>
                  <p>Please do not close the window while we confirm your order with the exchange.</p>
                </div>
              ) : tradeStatus === 'success' ? (
                <div className="modal-status success">
                  <CheckCircle size={64} color="#10b981" />
                  <h3>Order Confirmed!</h3>
                  <p>Your order for {tradeQty} shares of {symbol} has been executed successfully.</p>
                  <div className="order-id">Transaction ID: IM-{Date.now().toString().slice(-8)}</div>
                  <button className="done-btn" onClick={() => setShowTradeModal(false)}>Back to Dashboard</button>
                </div>
              ) : (
                <div className="modal-status error">
                  <XCircle size={64} color="#ef4444" />
                  <h3>Transaction Failed</h3>
                  <p>We couldn't process your order at this time. Please check your balance and try again.</p>
                  <button className="retry-btn" onClick={() => setTradeStatus(null)}>Try Again</button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style dangerouslySetInnerHTML={{
        __html: `
        .dashboard-container {
          padding: 100px 2rem 50px;
          min-height: 100vh;
          background: #0b0f1a;
          color: var(--text-main);
        }

        /* Header Section */
        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2.5rem;
          gap: 2rem;
        }
        .header-left h1 { font-size: 2.25rem; font-weight: 800; margin-bottom: 0.25rem; }
        .header-left p { color: var(--text-secondary); font-size: 1rem; }

        .header-right { 
          display: flex; 
          align-items: center; 
          gap: 1.5rem; 
          flex: 1;
          justify-content: flex-end;
        }

        .search-bar {
          display: flex;
          align-items: center;
          gap: 12px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          padding: 0.75rem 1.5rem;
          border-radius: 12px;
          width: 100%;
          max-width: 320px;
          transition: all 0.33s;
        }
        .search-bar:focus-within {
          border-color: var(--primary-color);
          background: rgba(59, 130, 246, 0.05);
          box-shadow: 0 0 25px rgba(59, 130, 246, 0.15);
        }
        .search-bar input {
          background: transparent;
          border: none;
          color: var(--text-main);
          width: 100%;
          font-size: 0.95rem;
          outline: none;
        }

        .wallet-badge {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0.75rem 1.25rem;
          border-radius: 12px;
          background: rgba(59, 130, 246, 0.05);
          border: 1px solid rgba(59, 130, 246, 0.2);
          white-space: nowrap;
        }
        .wallet-info .label { font-size: 0.65rem; color: var(--text-secondary); text-transform: uppercase; font-weight: 800; display: block; margin-bottom: 2px; }
        .wallet-info .value { font-size: 1.1rem; font-weight: 700; color: var(--text-main); }
        .add-funds-btn { 
          background: var(--primary-color); 
          color: white; 
          padding: 6px; 
          border-radius: 8px; 
          display: flex; 
          align-items: center; 
          justify-content: center;
          transition: all 0.3s;
        }
        .add-funds-btn:hover { transform: scale(1.1); box-shadow: 0 0 15px var(--primary-color); }

        /* Grid Layout */
        .dashboard-grid {
          display: grid;
          grid-template-columns: 1fr 340px;
          gap: 2rem;
          align-items: start;
        }

        /* Chart Section */
        .chart-section {
          padding: 2.5rem;
          border-radius: 28px;
          margin-bottom: 2rem;
          background: rgba(30, 41, 59, 0.4);
        }
        .chart-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 2.5rem;
        }
        .stock-title-row { display: flex; align-items: center; gap: 12px; margin-bottom: 0.75rem; }
        .stock-name { font-size: 1.5rem; font-weight: 800; color: var(--text-main); }
        .badge-live { 
          font-size: 0.65rem; 
          font-weight: 900; 
          color: #10b981; 
          background: rgba(16, 185, 129, 0.1); 
          padding: 4px 10px; 
          border-radius: 6px; 
          border: 1px solid rgba(16, 185, 129, 0.2);
          letter-spacing: 0.05em;
        }
        .pulse-animation {
          animation: pulse-live 2s infinite;
        }
        @keyframes pulse-live {
          0% { opacity: 1; }
          50% { opacity: 0.6; }
          100% { opacity: 1; }
        }
        .stock-price { font-size: 3.5rem; font-weight: 800; display: block; margin-bottom: 0.75rem; letter-spacing: -0.02em; }
        .stock-change { display: flex; align-items: center; gap: 8px; font-weight: 800; font-size: 1.1rem; }
        .stock-change.pos { color: #10b981; }
        .stock-change.neg { color: #ef4444; }

        .chart-actions { display: flex; align-items: center; gap: 8px; background: rgba(0,0,0,0.2); padding: 6px; border-radius: 12px; }
        .chart-actions button { 
          padding: 8px 16px; 
          border-radius: 8px; 
          font-size: 0.85rem; 
          font-weight: 700; 
          color: var(--text-secondary);
          transition: all 0.3s;
        }
        .chart-actions button.active { 
          background: var(--primary-color); 
          color: white; 
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }
        .icon-btn { 
          padding: 10px !important; 
          display: flex; 
          align-items: center; 
          justify-content: center;
          margin-left: 10px;
          background: rgba(255,255,255,0.03);
          border-radius: 10px;
          color: var(--text-secondary);
        }
        .icon-btn.favorited { color: #fbbf24; background: rgba(251, 191, 36, 0.1); }

        .chart-wrapper { height: 420px; margin: 2rem 0; width: 100%; }

        .trade-actions-bar {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          margin-top: 2rem;
          padding-top: 2rem;
          border-top: 1px solid rgba(255,255,255,0.05);
        }
        .trade-btn {
          padding: 1.5rem;
          border-radius: 18px;
          font-weight: 800;
          font-size: 1.25rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .trade-btn.buy { 
          background: #10b981; 
          color: white; 
          box-shadow: 0 10px 25px rgba(16, 185, 129, 0.2); 
        }
        .trade-btn.sell { 
          background: #ef4444; 
          color: white; 
          box-shadow: 0 10px 25px rgba(239, 68, 68, 0.2); 
        }
        .trade-btn:hover {
          transform: translateY(-4px);
          filter: brightness(1.1);
        }

        /* Info Cards */
        .sidebar-section { display: flex; flex-direction: column; gap: 2rem; }
        .prediction-card, .news-card, .portfolio-mini-card { 
          padding: 2.5rem; 
          border-radius: 28px; 
          background: rgba(30, 41, 59, 0.4); 
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.05);
        }
        .prediction-card { margin-bottom: 0; }
        .portfolio-mini-card { margin-top: 2rem; }
        .card-title { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2.5rem; }
        .card-title h3 { font-size: 1.35rem; font-weight: 800; color: var(--text-main); }
        
        .pred-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          padding-bottom: 1.25rem;
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }
        .pred-item:last-child { border-bottom: none; margin-bottom: 0; }
        .pred-item .label { color: var(--text-secondary); font-weight: 700; font-size: 0.95rem; }
        .pred-item .value { font-weight: 800; font-size: 1.1rem; color: var(--text-main); }
        .pred-item .value.pos { color: #10b981; }
        .pred-item .value.neg { color: #ef4444; }

        .confidence-pills-wrap { display: flex; align-items: center; gap: 12px; margin-top: 8px; }
        .confidence-pill {
          flex: 1;
          height: 8px;
          background: rgba(255,255,255,0.05);
          border-radius: 10px;
          position: relative;
          overflow: hidden;
        }
        .confidence-pill .fill {
          height: 100%;
          background: linear-gradient(to right, #3b82f6, #60a5fa);
          box-shadow: 0 0 15px rgba(59, 130, 246, 0.5);
        }
        
        .news-item { display: flex; gap: 1.25rem; margin-bottom: 2rem; }
        .news-item:last-child { margin-bottom: 0; }
        .news-content .time { font-size: 0.7rem; font-weight: 900; color: var(--primary-color); display: block; margin-bottom: 6px; letter-spacing: 0.05em; }
        .news-content p { font-size: 1.05rem; line-height: 1.6; color: var(--text-secondary); font-weight: 500; }

        .no-positions { color: var(--text-secondary); text-align: center; padding: 2rem; font-style: italic; font-weight: 500; opacity: 0.7; }

        /* Portfolio Card */
        .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2.5rem; }
        .card-header h3 { font-size: 1.35rem; font-weight: 800; }
        .view-all { 
          background: rgba(59, 130, 246, 0.1); 
          color: var(--primary-color); 
          padding: 10px 20px; 
          border-radius: 12px; 
          font-weight: 700; 
          font-size: 0.85rem;
          transition: all 0.3s;
        }
        .view-all:hover { background: var(--primary-color); color: white; }
        
        .portfolio-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.04);
          border-radius: 20px;
          margin-bottom: 1.25rem;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .portfolio-item:hover { 
          background: rgba(255, 255, 255, 0.05); 
          transform: translateX(8px);
          border-color: rgba(59, 130, 246, 0.3);
        }
        .item-symbol { font-size: 1.25rem; font-weight: 800; color: var(--text-main); margin-bottom: 4px; display: block; }
        .item-qty { font-size: 0.85rem; color: var(--text-secondary); font-weight: 600; }
        .item-stats { text-align: right; }
        .item-value { font-size: 1.25rem; font-weight: 800; color: var(--text-main); display: block; margin-bottom: 4px; }
        .item-pnl { font-size: 0.8rem; font-weight: 800; padding: 4px 10px; border-radius: 6px; }
        .item-pnl.pos { color: #10b981; background: rgba(16, 185, 129, 0.15); }


        /* Modal & Layout Tweaks */
        @media (max-width: 1200px) { 
          .dashboard-grid { grid-template-columns: 1fr; }
          .sidebar-section { order: 2; }
          .main-content { order: 1; }
        }
      `}} />
    </div>
  );
};

export default DashboardPage;
