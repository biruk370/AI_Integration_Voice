from fastapi import FastAPI

app = FastAPI(title="Voice AI API")

@app.get("/")
def home():
    return {"message": "Voice AI API is running"}
