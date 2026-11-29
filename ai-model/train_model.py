"""
AI Anomaly Detection Model for Insurance Claims
Trains multiple ML models and saves the best performer
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestClassifier, IsolationForest
from sklearn.tree import DecisionTreeClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score, precision_score, recall_score, f1_score
import joblib
import json
import os

# Load dataset
def load_data():
    print("Loading dataset...")
    df = pd.read_csv('claims_dataset.csv')
    print(f"Dataset loaded with {len(df)} records")
    return df

# Preprocess data
def preprocess_data(df):
    print("Preprocessing data...")
    
    # Create a copy to avoid modifying original
    df_processed = df.copy()
    
    # Normalize anomaly sub-labels (e.g., Duplicate -> Anomaly) for binary classification
    df_processed['result'] = df_processed['result'].astype(str).str.strip().replace({'Duplicate': 'Anomaly'})
    
    # Encode categorical variables
    le_procedure = LabelEncoder()
    df_processed['procedure_encoded'] = le_procedure.fit_transform(df_processed['procedure'])
    
    le_result = LabelEncoder()
    df_processed['result_encoded'] = le_result.fit_transform(df_processed['result'])
    
    # Select features for training
    features = ['claim_amount', 'previous_claims', 'days_since_last_claim', 
                'procedure_frequency', 'duplicate_claim', 'procedure_encoded']
    
    X = df_processed[features]
    y = df_processed['result_encoded']
    
    # Scale numerical features
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    # Save encoders and scaler for later use
    joblib.dump(le_procedure, 'procedure_encoder.pkl')
    joblib.dump(le_result, 'result_encoder.pkl')
    joblib.dump(scaler, 'scaler.pkl')
    
    return X_scaled, y, features

# Train and evaluate models
def train_models(X, y):
    print("Training models...")
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    models = {
        'Random Forest': RandomForestClassifier(n_estimators=100, random_state=42),
        'Decision Tree': DecisionTreeClassifier(random_state=42),
        'Logistic Regression': LogisticRegression(random_state=42, max_iter=1000)
    }
    
    results = {}
    best_model = None
    best_score = 0
    best_model_name = ''
    
    for name, model in models.items():
        print(f"\nTraining {name}...")
        model.fit(X_train, y_train)
        
        # Predictions
        y_pred = model.predict(X_test)
        
        # Metrics
        accuracy = accuracy_score(y_test, y_pred)
        precision = precision_score(y_test, y_pred, average='weighted', zero_division=0)
        recall = recall_score(y_test, y_pred, average='weighted', zero_division=0)
        f1 = f1_score(y_test, y_pred, average='weighted', zero_division=0)
        
        # Cross-validation
        min_class_count = int(np.bincount(y_train).min())
        cv_folds = min(5, min_class_count)
        cv_scores = cross_val_score(model, X_train, y_train, cv=cv_folds) if cv_folds >= 2 else np.array([accuracy])
        
        results[name] = {
            'accuracy': accuracy,
            'precision': precision,
            'recall': recall,
            'f1_score': f1,
            'cv_mean': cv_scores.mean(),
            'cv_std': cv_scores.std(),
            'confusion_matrix': confusion_matrix(y_test, y_pred).tolist(),
            'classification_report': classification_report(y_test, y_pred, output_dict=True)
        }
        
        print(f"{name} - Accuracy: {accuracy:.4f}, F1: {f1:.4f}")
        
        # Track best model
        if f1 > best_score:
            best_score = f1
            best_model = model
            best_model_name = name
    
    # Save best model
    joblib.dump(best_model, 'best_model.pkl')
    joblib.dump(best_model_name, 'best_model_name.pkl')
    
    print(f"\nBest model: {best_model_name} with F1 score: {best_score:.4f}")
    
    return results, best_model_name

# Generate feature importance
def get_feature_importance(model, feature_names):
    if hasattr(model, 'feature_importances_'):
        importance = dict(zip(feature_names, model.feature_importances_))
        return dict(sorted(importance.items(), key=lambda x: x[1], reverse=True))
    return {}

# Save results
def save_results(results, best_model_name, feature_importance):
    print("Saving results...")
    
    output = {
        'best_model': best_model_name,
        'model_comparison': results,
        'feature_importance': feature_importance,
        'training_date': pd.Timestamp.now().isoformat()
    }
    
    with open('training_results.json', 'w') as f:
        json.dump(output, f, indent=2)
    
    print("Results saved to training_results.json")

# Print summary
def print_summary(results, best_model_name):
    print("\n" + "="*60)
    print("TRAINING SUMMARY")
    print("="*60)
    print(f"\nBest Model: {best_model_name}")
    print("\nModel Performance Comparison:")
    print("-" * 60)
    print(f"{'Model':<25} {'Accuracy':<12} {'Precision':<12} {'Recall':<12} {'F1-Score':<12}")
    print("-" * 60)
    
    for name, metrics in results.items():
        print(f"{name:<25} {metrics['accuracy']:<12.4f} {metrics['precision']:<12.4f} {metrics['recall']:<12.4f} {metrics['f1_score']:<12.4f}")
    
    print("-" * 60)

def main():
    print("="*60)
    print("AI ANOMALY DETECTION MODEL TRAINING")
    print("="*60)
    
    # Load and preprocess data
    df = load_data()
    X, y, feature_names = preprocess_data(df)
    
    # Train models
    results, best_model_name = train_models(X, y)
    
    # Get feature importance
    best_model = joblib.load('best_model.pkl')
    feature_importance = get_feature_importance(best_model, feature_names)
    
    # Save results
    save_results(results, best_model_name, feature_importance)
    
    # Print summary
    print_summary(results, best_model_name)
    
    print("\nTraining complete! Model saved as 'best_model.pkl'")
    print("Use 'predict.py' to make predictions on new claims")

if __name__ == "__main__":
    main()
