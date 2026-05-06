import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [wallet, setWallet] = useState(0);
    const [portfolio, setPortfolio] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [profileData, setProfileData] = useState({
        name: '',
        age: '',
        gender: '',
        location: '',
        occupation: '',
        education: '',
        goals: {
            short: '',
            medium: '',
            long: '',
            interests: []
        },
        skills: {
            professional: 1,
            personal: 1,
            hobbies: 1
        },
        preferences: {
            style: 'Visual',
            format: 'Videos',
            frequency: 'Daily'
        },
        motivation: '',
        barriers: '',
        support: {
            hasMentor: false,
            groups: ''
        },
        feedbackFrequency: 'Weekly',
        desiredFeatures: '',
        privacy: {
            sharingComfort: 'Somewhat comfortable',
            accountability: true
        }
    });

    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        const savedWallet = localStorage.getItem('wallet');
        const savedPortfolio = localStorage.getItem('portfolio');
        const savedTransactions = localStorage.getItem('transactions');
        const savedProfile = localStorage.getItem('profileData');

        if (savedUser) setUser(JSON.parse(savedUser));
        // Force wallet to 0 as requested explicitly by user instead of cache
        // if (savedWallet) setWallet(parseFloat(savedWallet));
        if (savedPortfolio) setPortfolio(JSON.parse(savedPortfolio));
        if (savedTransactions) setTransactions(JSON.parse(savedTransactions));
        if (savedProfile) setProfileData(JSON.parse(savedProfile));

        setLoading(false);
    }, []);

    const login = async (email, password) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                const mockUser = { id: '1', username: email.split('@')[0], email };
                localStorage.setItem('user', JSON.stringify(mockUser));
                localStorage.setItem('token', 'mock-jwt-token');
                setUser(mockUser);
                resolve({ success: true });
            }, 800);
        });
    };

    const googleLogin = async (googleUser) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                try {
                    const mockUser = {
                        id: googleUser.sub || Date.now().toString(),
                        username: googleUser.name || googleUser.email.split('@')[0],
                        email: googleUser.email,
                        picture: googleUser.picture
                    };
                    localStorage.setItem('user', JSON.stringify(mockUser));
                    localStorage.setItem('token', 'google-oauth-token');
                    setUser(mockUser);

                    const newProfile = { ...profileData, name: mockUser.username, avatar: mockUser.picture };
                    setProfileData(newProfile);
                    localStorage.setItem('profileData', JSON.stringify(newProfile));

                    resolve({ success: true });
                } catch (error) {
                    console.error("Google login context error:", error);
                    resolve({ success: false, error: 'Google login failed' });
                }
            }, 500);
        });
    };

    const register = async (username, email, password) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                const mockUser = { id: Date.now().toString(), username, email };
                localStorage.setItem('user', JSON.stringify(mockUser));
                localStorage.setItem('token', 'mock-jwt-token');
                setUser(mockUser);
                // Initialize profile name with username
                const newProfile = { ...profileData, name: username };
                setProfileData(newProfile);
                localStorage.setItem('profileData', JSON.stringify(newProfile));
                resolve({ success: true });
            }, 1000);
        });
    };

    const logout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setUser(null);
    };

    const updateProfile = (data) => {
        setProfileData(data);
        localStorage.setItem('profileData', JSON.stringify(data));
    };

    const executeTrade = (trade) => {
        const { symbol, quantity, price, type } = trade;
        const total = quantity * price;

        if (type === 'BUY') {
            if (wallet < total) return { success: false, error: 'Insufficient funds' };
            setWallet(prev => {
                const newWallet = prev - total;
                localStorage.setItem('wallet', newWallet.toString());
                return newWallet;
            });

            setPortfolio(prev => {
                const newPortfolio = [...prev];
                const index = newPortfolio.findIndex(p => p.symbol === symbol);
                if (index > -1) {
                    const existing = newPortfolio[index];
                    const newTotalQty = existing.quantity + quantity;
                    const newAvgPrice = ((existing.quantity * existing.avgPrice) + (quantity * price)) / newTotalQty;
                    newPortfolio[index] = { ...existing, quantity: newTotalQty, avgPrice: newAvgPrice };
                } else {
                    newPortfolio.push({ symbol, quantity, avgPrice: price });
                }
                localStorage.setItem('portfolio', JSON.stringify(newPortfolio));
                return newPortfolio;
            });
        } else {
            const index = portfolio.findIndex(p => p.symbol === symbol);
            if (index === -1 || portfolio[index].quantity < quantity) return { success: false, error: 'Insufficient quantity' };

            setWallet(prev => {
                const newWallet = prev + total;
                localStorage.setItem('wallet', newWallet.toString());
                return newWallet;
            });

            setPortfolio(prev => {
                const newPortfolio = [...prev];
                const item = newPortfolio[index];
                item.quantity -= quantity;
                if (item.quantity === 0) newPortfolio.splice(index, 1);
                localStorage.setItem('portfolio', JSON.stringify(newPortfolio));
                return newPortfolio;
            });
        }

        const newTrade = { ...trade, id: Date.now(), date: new Date().toISOString() };
        setTransactions(prev => {
            const newTs = [newTrade, ...prev];
            localStorage.setItem('transactions', JSON.stringify(newTs));
            return newTs;
        });

        return { success: true };
    };

    const depositFunds = (amount) => {
        setWallet(prev => {
            const newWallet = prev + amount;
            localStorage.setItem('wallet', newWallet.toString());
            return newWallet;
        });
    };

    return (
        <AuthContext.Provider value={{
            user, login, googleLogin, register, logout, loading,
            wallet, portfolio, transactions, executeTrade, depositFunds,
            profileData, updateProfile
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
