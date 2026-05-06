import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, ThumbsUp, AlertCircle, Heart, Star } from 'lucide-react';

const FeedbackPage = () => {
    const [submitted, setSubmitted] = useState(false);
    const [category, setCategory] = useState('Suggestion');
    const [rating, setRating] = useState(5);

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitted(true);
    };

    return (
        <div className="feedback-container">
            <div className="feedback-layout">
                <motion.div className="feedback-content" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
                    <h1>Help us build <span className="gradient-text">Invest Mitra</span></h1>
                    <p>Your insights directly shape the future of our AI prediction engine. Whether it's a bug report or a feature request, we're all ears.</p>

                    <div className="stats-row">
                        <div className="mini-stat">
                            <span className="value">4.9/5</span>
                            <span className="label">User Rating</span>
                        </div>
                        <div className="mini-stat">
                            <span className="value">24h</span>
                            <span className="label">Avg. Response</span>
                        </div>
                    </div>

                    <div className="contact-info glass">
                        <AlertCircle size={20} color="#3b82f6" />
                        <span>Need urgent help? Visit our <a href="#">Support Center</a></span>
                    </div>
                </motion.div>

                <motion.div className="feedback-form-card glass" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
                    <AnimatePresence mode="wait">
                        {!submitted ? (
                            <motion.form key="form" onSubmit={handleSubmit} exit={{ opacity: 0, y: 20 }}>
                                <h3>Send Feedback</h3>

                                <div className="form-group">
                                    <label>Category</label>
                                    <div className="category-toggle">
                                        {['Suggestion', 'Bug Report', 'Interface'].map(cat => (
                                            <button
                                                key={cat}
                                                type="button"
                                                className={category === cat ? 'active' : ''}
                                                onClick={() => setCategory(cat)}
                                            >
                                                {cat}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Experience Rating</label>
                                    <div className="rating-row">
                                        {[1, 2, 3, 4, 5].map(star => (
                                            <Star
                                                key={star}
                                                size={32}
                                                fill={rating >= star ? "#f59e0b" : "none"}
                                                color={rating >= star ? "#f59e0b" : "#475569"}
                                                style={{ cursor: 'pointer' }}
                                                onClick={() => setRating(star)}
                                            />
                                        ))}
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Your Message</label>
                                    <textarea placeholder="Tell us what's on your mind..." required></textarea>
                                </div>

                                <button type="submit" className="submit-feedback-btn">
                                    Submit Feedback <Send size={18} />
                                </button>
                            </motion.form>
                        ) : (
                            <motion.div key="success" className="success-message" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
                                <div className="icon-wrap">
                                    <Heart size={48} fill="#ef4444" color="#ef4444" />
                                </div>
                                <h2>Thank You!</h2>
                                <p>We've received your feedback. Our team will review it and get back to you if needed.</p>
                                <button className="reset-btn" onClick={() => setSubmitted(false)}>Send Another</button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
        .feedback-container { padding: 120px 2rem 50px; min-height: 100vh; max-width: 1200px; margin: 0 auto; display: flex; align-items: center; }
        .feedback-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; align-items: center; }
        
        .feedback-content h1 { font-size: 3.5rem; line-height: 1.1; font-weight: 800; margin-bottom: 1.5rem; }
        .feedback-content p { font-size: 1.15rem; color: var(--text-secondary); line-height: 1.6; margin-bottom: 2.5rem; }
        
        .stats-row { display: flex; gap: 3rem; margin-bottom: 2.5rem; }
        .mini-stat .value { display: block; font-size: 2rem; font-weight: 800; color: var(--text-main); }
        .mini-stat .label { font-size: 0.875rem; color: var(--text-secondary); font-weight: 600; }
        
        .contact-info { display: flex; align-items: center; gap: 12px; padding: 1rem 1.5rem; border-radius: 12px; font-size: 0.9rem; }
        .contact-info a { color: var(--primary-color); font-weight: 700; }
        
        .feedback-form-card { padding: 3rem; border-radius: 32px; }
        .feedback-form-card h3 { font-size: 1.5rem; margin-bottom: 2rem; }
        
        .form-group { margin-bottom: 2rem; }
        .form-group label { display: block; font-size: 0.875rem; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; margin-bottom: 0.75rem; }
        
        .category-toggle { display: flex; gap: 10px; }
        .category-toggle button { flex: 1; padding: 0.75rem; border-radius: 10px; background: rgba(128,128,128,0.05); color: var(--text-secondary); font-weight: 600; font-size: 0.875rem; }
        .category-toggle button.active { background: var(--primary-color); color: white; }
        
        .rating-row { display: flex; gap: 12px; }
        
        .form-group textarea { width: 100%; min-height: 150px; background: rgba(128,128,128,0.05); border: 1px solid var(--border-glass); border-radius: 12px; padding: 1.2rem; color: var(--text-main); font-family: inherit; font-size: 1rem; outline: none; }
        .form-group textarea:focus { border-color: var(--primary-color); }
        
        .submit-feedback-btn { width: 100%; background: var(--primary-color); color: white; padding: 1.2rem; border-radius: 14px; font-weight: 700; font-size: 1.1rem; display: flex; align-items: center; justify-content: center; gap: 10px; transition: all 0.3s; }
        .submit-feedback-btn:hover { background: #2563eb; transform: translateY(-2px); }
        
        .success-message { text-align: center; padding: 3rem 0; }
        .success-message .icon-wrap { margin-bottom: 2rem; }
        .success-message h2 { font-size: 2rem; margin-bottom: 1rem; }
        .success-message p { color: var(--text-secondary); margin-bottom: 2.5rem; }
        .reset-btn { color: var(--primary-color); font-weight: 700; background: transparent; border-bottom: 2px solid transparent; }
        .reset-btn:hover { border-bottom-color: var(--primary-color); }

        @media (max-width: 968px) { .feedback-layout { grid-template-columns: 1fr; gap: 2rem; } .feedback-content { text-align: center; } .stats-row { justify-content: center; } .contact-info { justify-content: center; } }
      `}} />
        </div>
    );
};

export default FeedbackPage;
