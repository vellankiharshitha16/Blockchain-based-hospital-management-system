"""
Batch AI Anomaly Detection for Insurance Claims
Processes multiple claims from CSV file
"""

import os
import sys
import json
import joblib
import pandas as pd
import numpy as np
from datetime import datetime

MODEL_DIR = os.path.dirname(os.path.abspath(__file__))

# Load trained model and preprocessing objects
def load_model():
    try:
        model = joblib.load(os.path.join(MODEL_DIR, 'best_model.pkl'))
        scaler = joblib.load(os.path.join(MODEL_DIR, 'scaler.pkl'))
        le_procedure = joblib.load(os.path.join(MODEL_DIR, 'procedure_encoder.pkl'))
        le_result = joblib.load(os.path.join(MODEL_DIR, 'result_encoder.pkl'))
        best_model_name = joblib.load(os.path.join(MODEL_DIR, 'best_model_name.pkl'))
        return model, scaler, le_procedure, le_result, best_model_name
    except Exception as e:
        print(f"Error loading model: {e}", file=sys.stderr)
        print("Please train the model first using train_model.py", file=sys.stderr)
        sys.exit(1)

# Preprocess batch of claims
def preprocess_claims(df, le_procedure, scaler):
    processed_claims = []
    
    for _, row in df.iterrows():
        # Encode procedure
        try:
            procedure_encoded = le_procedure.transform([row['procedure']])[0]
        except ValueError:
            procedure_encoded = 0
        
        # Create feature array
        features = np.array([[
            row['claim_amount'],
            row['previous_claims'],
            row['days_since_last_claim'],
            row.get('procedure_frequency', 1),
            row.get('duplicate_claim', 0),
            procedure_encoded
        ]])
        
        processed_claims.append(features)
    
    # Stack and scale
    features_array = np.vstack(processed_claims)
    features_scaled = scaler.transform(features_array)
    
    return features_scaled

# Analyze batch of claims
def analyze_batch(model, scaler, le_procedure, df, le_result, best_model_name):
    # Preprocess
    features_scaled = preprocess_claims(df, le_procedure, scaler)
    
    # Predict
    predictions = model.predict(features_scaled)
    prediction_proba = model.predict_proba(features_scaled)
    
    # Process results
    results = []
    normal_count = 0
    anomaly_count = 0
    
    classes = list(le_result.classes_)
    normal_idx = classes.index('Normal') if 'Normal' in classes else None

    for i, (idx, row) in enumerate(df.iterrows()):
        prediction = int(predictions[i])
        confidence = float(max(prediction_proba[i]))
        anomaly_score = float(1.0 - prediction_proba[i][normal_idx]) if normal_idx is not None else 0.0
        
        result_label = le_result.inverse_transform([prediction])[0]
        is_anomaly = str(result_label).lower() != 'normal'
        
        # Generate risk factors
        risk_factors = []
        if is_anomaly:
            if row['previous_claims'] > 5:
                risk_factors.append(f"High claim frequency: {row['previous_claims']}")
            if row['days_since_last_claim'] < 7:
                risk_factors.append(f"Recent claim: {row['days_since_last_claim']} days")
            if row['claim_amount'] > 70000:
                risk_factors.append(f"High amount: ₹{row['claim_amount']}")
            if row.get('duplicate_claim', 0) == 1:
                risk_factors.append("Potential duplicate")
        
        if not is_anomaly:
            normal_count += 1
        else:
            anomaly_count += 1
        
        result = {
            'claim_id': row.get('claim_id', f'C{i}'),
            'patient_id': row.get('patient_id', f'P{i}'),
            'procedure': row.get('procedure', 'Unknown'),
            'claim_amount': float(row['claim_amount']),
            'prediction': prediction,
            'prediction_label': result_label,
            'confidence': confidence,
            'anomaly_score': anomaly_score,
            'risk_factors': risk_factors if risk_factors else ['None']
        }
        
        results.append(result)
    
    return {
        'total_claims': len(df),
        'normal_count': normal_count,
        'anomaly_count': anomaly_count,
        'results': results,
        'model_used': best_model_name
    }

def main():
    if len(sys.argv) < 2:
        print("Usage: python batch_predict.py <csv_file>")
        sys.exit(1)
    
    # Load CSV file
    csv_file = sys.argv[1]
    
    try:
        df = pd.read_csv(csv_file)
    except Exception as e:
        print(f"Error loading CSV: {e}", file=sys.stderr)
        sys.exit(1)
    
    # Load model
    model, scaler, le_procedure, le_result, best_model_name = load_model()
    
    # Analyze batch
    result = analyze_batch(model, scaler, le_procedure, df, le_result, best_model_name)
    
    # Output result as JSON
    print(json.dumps(result, indent=2))

if __name__ == "__main__":
    main()
