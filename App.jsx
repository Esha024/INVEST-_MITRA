import os
from datetime import datetime, timedelta, timezone
import requests
import yfinance as yf
from pymongo import MongoClient
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
from dotenv import load_dotenv

from financial_sentiment_model import predict_sentiment

load_dotenv()

FINNHUB_TOKEN = os.getenv("FINNHUB_TOKEN")
MONGO_URI = os.getenv("MONGO_URI")

DB_NAME = "Hackathon"
COLLECTION = "articles"

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = MongoClient(MONGO_URI)
db = client[DB_NAME]
collection = db[COLLECTION]
collection.create_index([("symbol",1),("published_at",-1)])

class AnalyzeRequest(BaseModel):
    symbols: List[str]
    days_back: int = 7


def get_live_price(symbol):
    try:
        t = yf.Ticker(symbol)
        data = t.history(period="2d")
        if data.empty:
            return {"current":0,"high":0,"low":0,"prev_close":0}
        current = float(data['Close'].iloc[-1])
        return {
            "current": current,
            "high": float(data['High'].iloc[-1]),
            "low": float(data['Low'].iloc[-1]),
            "prev_close": float(data['Close'].iloc[0]) if len(data) > 1 else current
        }
    except Exception as e:
        print("yf error:", e)
        return {"current":0,"high":0,"low":0,"prev_close":0}

@app.get("/api/stocks/{symbol}/price")
def get_stock_price(symbol: str):
    return get_live_price(symbol)


@app.get("/api/stocks/{symbol}/history")
def get_stock_history(symbol: str, period: str = "1mo", interval: str = "1d"):
    try:
        t = yf.Ticker(symbol)
        data = t.history(period=period, interval=interval)
        if data.empty:
            return {"data": []}
        
        data = data.reset_index()
        ohlc_data = []
        for index, row in data.iterrows():
            # Get unix timestamp in milliseconds
            if "Datetime" in data.columns:
                ts = int(row['Datetime'].timestamp() * 1000)
            else:
                s_date = datetime(row['Date'].year, row['Date'].month, row['Date'].day, tzinfo=timezone.utc)
                ts = int(s_date.timestamp() * 1000)
                
            ohlc_data.append([
                ts,
                float(row['Open']),
                float(row['High']),
                float(row['Low']),
                float(row['Close'])
            ])
            
        return {"data": ohlc_data}
    except Exception as e:
        print("yf error history:", e)
        return {"data": []}


def load_articles(symbol,days):
    start=datetime.now(timezone.utc)-timedelta(days=days)
    db_docs = list(collection.find({
        "symbol":symbol,
        "published_at":{"$gte":start}
    }).sort("published_at",-1))

    if db_docs:
        return db_docs

    # Fallback to Finnhub if no DB data
    try:
        url = "https://finnhub.io/api/v1/company-news"
        # Finnhub requires from/to in YYYY-MM-DD
        from_date = start.strftime('%Y-%m-%d')
        to_date = datetime.now(timezone.utc).strftime('%Y-%m-%d')
        
        res = requests.get(url, params={
            "symbol": symbol,
            "from": from_date,
            "to": to_date,
            "token": FINNHUB_TOKEN
        })
        
        if res.status_code == 200:
            news = res.json()
            finnhub_docs = []
            for n in news:
                finnhub_docs.append({
                    "symbol": symbol,
                    "headline": n.get('headline', ''),
                    "summary": n.get('summary', ''),
                    "published_at": datetime.fromtimestamp(n.get('datetime', 0), tz=timezone.utc)
                })
            return finnhub_docs
        return []
    except Exception as e:
        print("Finnhub news error:", e)
        return []


def analyze_sentiment(symbol,days):

    docs=load_articles(symbol,days)
    out=[]

    for d in docs:
        text = f"{d.get('headline','')} {d.get('summary','')}"
        label, score = predict_sentiment(text)

        out.append({
            "headline":d.get("headline",""),
            "summary":d.get("summary",""),
            "sentiment":label,
            "score":score,
            "date":d["published_at"].timestamp()
        })

    return out


def generate_signal(res):

    pos=sum(r["sentiment"]=="POSITIVE" for r in res)
    neg=sum(r["sentiment"]=="NEGATIVE" for r in res)
    neu=sum(r["sentiment"]=="NEUTRAL" for r in res)

    scores=[r["score"] for r in res]

    if not scores:
        return "NO DATA",0,pos,neg,neu

    avg=sum(scores)/len(scores)

    if avg>0.6 and pos>neg:
        s="BUY"
    elif avg<0.4 and neg>pos:
        s="SELL"
    else:
        s="HOLD"

    return s,avg,pos,neg,neu


US_STOCKS_CACHE = []

@app.get("/api/stocks")
def get_all_us_stocks():
    global US_STOCKS_CACHE
    if not US_STOCKS_CACHE:
        try:
            url = "https://finnhub.io/api/v1/stock/symbol"
            res = requests.get(url, params={"exchange": "US", "token": FINNHUB_TOKEN})
            if res.status_code == 200:
                data = res.json()
                US_STOCKS_CACHE = sorted([d["symbol"] for d in data if d.get("symbol")])
        except Exception as e:
            print("Failed fetching stocks", e)
        
        # Add popular Indian stocks manually to the list for search auto-complete
        indian_stocks = ["RELIANCE.NS", "TCS.NS", "HDFCBANK.NS", "INFY.NS", "ICICIBANK.NS", "SBI.NS", "BHARTIARTL.NS", "ITC.NS", "LT.NS", "BAJFINANCE.NS"]
        US_STOCKS_CACHE.extend(indian_stocks)
        
    return {"symbols": US_STOCKS_CACHE or ["AAPL", "MSFT", "GOOGL", "AMZN", "TSLA", "RELIANCE.NS", "TCS.NS"]}

@app.post("/api/analyze")
def analyze(req:AnalyzeRequest):

    out={}

    for sym in req.symbols:

        res=analyze_sentiment(sym,req.days_back)
        sig,avg,pos,neg,neu=generate_signal(res)

        try:
            price=get_live_price(sym)
        except:
            price={}

        out[sym]={
            "signal":sig,
            "avg_score":avg,
            "sentiment_counts":{
                "positive":pos,
                "negative":neg,
                "neutral":neu
            },
            "price":price,
            "articles":res
        }

    return out


if __name__=="__main__":
    import uvicorn
    uvicorn.run(app,host="0.0.0.0",port=8000)