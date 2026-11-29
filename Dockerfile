FROM node:20-bookworm-slim

WORKDIR /app

# Install Python 3 for the AI claim anomaly model alongside Node.js
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    python3-venv \
    && rm -rf /var/lib/apt/lists/*

# Use a dedicated virtualenv so `python` and `pip` resolve cleanly on PATH
RUN python3 -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

COPY package.json ./
RUN npm install --omit=dev

COPY ai-model/requirements.txt ./ai-model/requirements.txt
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r ai-model/requirements.txt

COPY . .

# Train the anomaly-detection model inside the container image
RUN mkdir -p uploads && cd ai-model && python train_model.py

ENV NODE_ENV=production
EXPOSE 10000

CMD ["npm", "start"]
