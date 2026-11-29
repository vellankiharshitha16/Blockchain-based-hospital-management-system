"""
AI Anomaly Detection Prediction for Insurance Claims
Predicts whether a claim is normal or anomalous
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

# Preprocess single claim
def preprocess_claim(claim_data, le_procedure, scaler):
    # Encode procedure
    try:
        procedure_encoded = le_procedure.transform([claim_data['procedure']])[0]
    except ValueError:
        # Handle unseen procedures
        procedure_encoded = 0
    
    # Calculate procedure frequency (simplified - in real system, query database)
    procedure_frequency = claim_data.get('procedure_frequency', 1)
    
    # Check for duplicate (simplified - in real system, check against database)
    duplicate_claim = claim_data.get('duplicate_claim', 0)
    
    # Create feature array
    features = np.array([[
        claim_data['claim_amount'],
        claim_data['previous_claims'],
        claim_data['days_since_last_claim'],
        procedure_frequency,
        duplicate_claim,
        procedure_encoded
    ]])
    
    # Scale features
    features_scaled = scaler.transform(features)
    
    return features_scaled

# Analyze claim and generate explanation
def analyze_claim(model, scaler, le_procedure, le_result, best_model_name, claim_data):
    # Preprocess
    features_scaled = preprocess_claim(claim_data, le_procedure, scaler)
    
    # Predict
    prediction = model.predict(features_scaled)[0]
    prediction_proba = model.predict_proba(features_scaled)[0]
    
    # Get confidence and anomaly probability using label names rather than class indices
    confidence = max(prediction_proba)
    classes = list(le_result.classes_)
    if 'Normal' in classes:
        normal_idx = classes.index('Normal')
        anomaly_score = float(1.0 - prediction_proba[normal_idx])
    else:
        anomaly_score = float(prediction_proba[0])
    
    # Decode result
    result_label = le_result.inverse_transform([prediction])[0]
    is_anomaly = str(result_label).lower() != 'normal'
    
    # Generate risk factors and explanation
    risk_factors = []
    reason = "No suspicious patterns detected"
    
    if is_anomaly:  # Anomaly
        if claim_data['previous_claims'] > 5:
            risk_factors.append(f"High claim frequency: {claim_data['previous_claims']} previous claims")
        
        if claim_data['days_since_last_claim'] < 7:
            risk_factors.append(f"Very recent claim: {claim_data['days_since_last_claim']} days since last claim")
        
        if claim_data['claim_amount'] > 70000:
            risk_factors.append(f"High claim amount: ₹{claim_data['claim_amount']}")
        
        if claim_data.get('duplicate_claim', 0) == 1:
            risk_factors.append("Potential duplicate claim detected")
        
        if claim_data.get('procedure_frequency', 1) > 3:
            risk_factors.append(f"Repeated procedure: {claim_data['procedure']} performed multiple times")
        
        if risk_factors:
            reason = risk_factors[0]
        else:
            reason = "Unusual claim pattern detected by AI model"
    
    # Prepare result
    result = {
        'prediction': int(prediction),
        'prediction_label': result_label,
        'confidence': float(confidence),
        'anomaly_score': float(anomaly_score),
        'reason': reason,
        'risk_factors': risk_factors if risk_factors else ['None'],
        'model_used': best_model_name,
        'claim_id': claim_data.get('claim_id', 'Unknown'),
        'patient_id': claim_data.get('patient_id', 'Unknown'),
        'procedure': claim_data.get('procedure', 'Unknown'),
        'claim_amount': claim_data.get('claim_amount', 0)
    }
    
    return result

def main():
    if len(sys.argv) < 2:
        print("Usage: python predict.py <claim_data_json_file>")
        sys.exit(1)
    
    # Load claim data from JSON file
    json_file = sys.argv[1]
    
    try:
        with open(json_file, 'r') as f:
            claim_data = json.load(f)
    except Exception as e:
        print(f"Error loading claim data: {e}")
        sys.exit(1)
    
    # Load model
    model, scaler, le_procedure, le_result, best_model_name = load_model()
    
    # Analyze claim
    result = analyze_claim(model, scaler, le_procedure, le_result, best_model_name, claim_data)
    
    # Output result as JSON
    print(json.dumps(result, indent=2))

if __name__ == "__main__":
    main()
