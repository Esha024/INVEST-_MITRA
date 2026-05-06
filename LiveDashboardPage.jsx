import React, { useMemo, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { AnimatePresence, motion } from 'framer-motion';

const OptionChain = ({ symbol, currentPrice }) => {
  const { theme } = useTheme();
  const [notification, setNotification] = useState('');

  // Generate 12 realistic Mock Strike Prices based on current price
  const strikeData = useMemo(() => {
    if (!currentPrice || currentPrice === 0) return [];

    const interval = currentPrice > 1000 ? 50 : currentPrice > 100 ? 5 : 1;
    let baseStrike = Math.round(currentPrice / interval) * interval;

    const strikes = [];
    // Generate 6 ITM and OTM strikes around the base
    for (let i = -6; i <= 6; i++) {
      const strikePrice = baseStrike + (i * interval);
      const isCallITM = strikePrice < currentPrice;
      const isPutITM = strikePrice > currentPrice;

      const distance = Math.abs(currentPrice - strikePrice);
      const decayFactor = Math.exp(-distance * 0.05);

      strikes.push({
        strike: strikePrice.toFixed(2),
        callLTP: (Math.max(0, currentPrice - strikePrice) + (10 * decayFactor)).toFixed(2),
        putLTP: (Math.max(0, strikePrice - currentPrice) + (10 * decayFactor)).toFixed(2),
        callVol: Math.floor(Math.random() * 5000 * decayFactor) + 100,
        putVol: Math.floor(Math.random() * 5000 * decayFactor) + 100,
        callOI: Math.floor(Math.random() * 20000 * decayFactor) + 1000,
        putOI: Math.floor(Math.random() * 20000 * decayFactor) + 1000,
        callITM: isCallITM,
        putITM: isPutITM
      });
    }
    return strikes;
  }, [currentPrice]);

  const handleOptionTrade = (type, strike, action, price) => {
    setNotification(`Order Placed: ${action} ${type} at Strike ${strike} @ ₹${price}`);
    setTimeout(() => setNotification(''), 3000);
  };

  if (!currentPrice) {
    return <div className="options-loading">Waiting for Price Data...</div>;
  }

  return (
    <div className={`options-chain-container ${theme}-theme`}>
      <div className="options-header">
        <div className="call-header">CALLS</div>
        <div className="strike-header">STRIKE</div>
        <div className="put-header">PUTS</div>
      </div>

      <div className="table-responsive">
        <table className="options-table">
          <thead>
            <tr>
              <th className="center-align action-col">Action</th>
              <th className="left-align">OI</th>
              <th className="left-align">Vol</th>
              <th className="right-align">LTP</th>
              <th className="center-align strike-col">Price</th>
              <th className="left-align">LTP</th>
              <th className="right-align">Vol</th>
              <th className="right-align">OI</th>
              <th className="center-align action-col">Action</th>
            </tr>
          </thead>
          <tbody>
            {strikeData.map((row, idx) => (
              <tr key={idx}>
                <td className={`center-align action-col ${row.callITM ? 'itm-call' : ''}`}>
                  <div className="btn-group">
                    <button className="opt-btn buy" onClick={() => handleOptionTrade('CALL', row.strike, 'BUY', row.callLTP)}>B</button>
                    <button className="opt-btn sell" onClick={() => handleOptionTrade('CALL', row.strike, 'SELL', row.callLTP)}>S</button>
                  </div>
                </td>
                <td className={`left-align ${row.callITM ? 'itm-call' : ''}`}>{row.callOI.toLocaleString()}</td>
                <td className={`left-align ${row.callITM ? 'itm-call' : ''}`}>{row.callVol.toLocaleString()}</td>
                <td className={`right-align ltp-cell ${row.callITM ? 'itm-call' : ''}`}>₹{row.callLTP}</td>

                <td className="center-align strike-col"><strong>{row.strike}</strong></td>

                <td className={`left-align ltp-cell ${row.putITM ? 'itm-put' : ''}`}>₹{row.putLTP}</td>
                <td className={`right-align ${row.putITM ? 'itm-put' : ''}`}>{row.putVol.toLocaleString()}</td>
                <td className={`right-align ${row.putITM ? 'itm-put' : ''}`}>{row.putOI.toLocaleString()}</td>
                <td className={`center-align action-col ${row.putITM ? 'itm-put' : ''}`}>
                  <div className="btn-group">
                    <button className="opt-btn buy" onClick={() => handleOptionTrade('PUT', row.strike, 'BUY', row.putLTP)}>B</button>
                    <button className="opt-btn sell" onClick={() => handleOptionTrade('PUT', row.strike, 'SELL', row.putLTP)}>S</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {notification && (
          <motion.div
            className="trade-notification options-notif"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {notification}
          </motion.div>
        )}
      </AnimatePresence>

      <style dangerouslySetInnerHTML={{
        __html: `
        .options-chain-container {
          background: var(--glass-bg);
          backdrop-filter: blur(12px);
          border: 1px solid var(--glass-border);
          border-radius: 20px;
          padding: 1.5rem;
          color: var(--text-main);
        }
        
        .options-header {
          display: flex;
          justify-content: space-between;
          font-weight: 800;
          padding: 10px 0;
          border-bottom: 2px solid var(--primary-color);
          margin-bottom: 15px;
        }
        
        .call-header { color: #10b981; flex: 1; text-align: center; }
        .put-header { color: #ef4444; flex: 1; text-align: center; }
        .strike-header { width: 100px; text-align: center; color: var(--text-secondary); }

        .table-responsive {
          overflow-x: auto;
        }
        
        .options-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.85rem;
        }
        
        .options-table th {
          color: var(--text-secondary);
          font-weight: 800;
          padding: 8px 12px;
          border-bottom: 1px solid var(--glass-border);
          text-transform: uppercase;
          font-size: 0.75rem;
          letter-spacing: 0.05em;
        }
        
        .options-table td {
          padding: 10px 12px;
          border-bottom: 1px solid rgba(128,128,128,0.1);
          font-weight: 600;
        }
        
        .options-table tr:hover {
          background: rgba(128,128,128,0.05);
        }

        .strike-col {
          background: rgba(128,128,128,0.05);
          font-size: 0.9rem;
        }

        .ltp-cell {
          font-weight: 800;
          color: var(--text-main);
        }
        
        .itm-call { background: rgba(16, 185, 129, 0.05); }
        .itm-put { background: rgba(239, 68, 68, 0.05); }

        .left-align { text-align: left; }
        .right-align { text-align: right; }
        .center-align { text-align: center; }

        .btn-group {
            display: flex;
            gap: 4px;
            justify-content: center;
        }
        .opt-btn {
            padding: 4px 8px;
            border-radius: 6px;
            font-size: 0.75rem;
            font-weight: 800;
            color: white;
            border: none;
            cursor: pointer;
            transition: transform 0.1s, filter 0.2s;
        }
        .opt-btn:hover {
            transform: scale(1.05);
            filter: brightness(1.2);
        }
        .opt-btn.buy { background: #3b82f6; }
        .opt-btn.sell { background: #ef4444; }
        .action-col { width: 80px; }

        .options-notif {
            margin-top: 15px;
            padding: 12px;
            border-radius: 10px;
            background: rgba(16, 185, 129, 0.1);
            border: 1px solid rgba(16, 185, 129, 0.3);
            color: #10b981;
            font-weight: 600;
            text-align: center;
        }
        `
      }} />
    </div>
  );
};

export default OptionChain;
