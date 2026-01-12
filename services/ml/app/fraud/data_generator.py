"""
Synthetic Transaction Generator (Indian Context)
Generates realistic Indian banking data for fraud detection model training.
"""

import numpy as np
import pandas as pd
from datetime import datetime, timedelta
import random
from typing import List, Dict, Tuple

class IndianDataGenerator:
    """Generates realistic Indian financial transaction data"""
    
    # Currency: INR (₹)
    
    CATEGORIES = {
        'Food & Dining': {'range': (50, 2500), 'merchants': ['Swiggy', 'Zomato', 'McDonalds', 'Starbucks', 'Chai Point', 'Dominos', 'Haldirams', 'Saravana Bhavan']},
        'Groceries': {'range': (100, 5000), 'merchants': ['Blinkit', 'Zepto', 'BigBasket', 'Instamart', 'Reliance Fresh', 'DMart', 'Local Kirana']},
        'Travel': {'range': (50, 15000), 'merchants': ['Uber', 'Ola', 'Rapido', 'IRCTC', 'MakeMyTrip', 'Indigo', 'RedBus']},
        'Shopping': {'range': (500, 50000), 'merchants': ['Amazon India', 'Flipkart', 'Myntra', 'Ajio', 'Nykaa', 'Reliance Digital', 'Croma']},
        'Utilities': {'range': (200, 5000), 'merchants': ['Jio Prepaid', 'Airtel', 'BESCOM', 'Adani Gas', 'Tata Play']},
        'Entertainment': {'range': (150, 3000), 'merchants': ['Netflix', 'Spotify', 'BookMyShow', 'PVR Cinemas', 'Hotstar']},
        'Healthcare': {'range': (100, 10000), 'merchants': ['Apollo Pharmacy', 'Practo', 'Netmeds', 'Fortis Hospital', 'Dr Lal PathLabs']},
        'Fuel': {'range': (500, 4000), 'merchants': ['Indian Oil', 'Shell', 'Bharat Petroleum', 'HP Petrol']},
        'UPI': {'range': (10, 10000), 'merchants': ['GooglePay', 'PhonePe', 'Paytm', 'Cred']},
    }
    
    FRAUD_SCENARIOS = [
        # Scenario 1: High value electronics at odd hours
        {
            'category': 'Shopping',
            'merchants': ['Croma', 'Reliance Digital', 'Apple Store'],
            'amount_range': (40000, 150000),
            'hour_range': (1, 4),  # 1 AM - 4 AM
            'weight': 0.3
        },
        # Scenario 2: Rapid burst of small UPI transactions
        {
            'category': 'UPI',
            'merchants': ['Paytm', 'GooglePay'],
            'amount_range': (4000, 9000), # Just below 10k limit usually
            'hour_range': (0, 23),
            'weight': 0.3
        },
        # Scenario 3: International/Unknown large purchase
        {
            'category': 'Shopping',
            'merchants': ['Unknown International', 'Crypto Exchange', 'Offshore Gaming'],
            'amount_range': (20000, 80000),
            'hour_range': (22, 5),
            'weight': 0.2
        },
        # Scenario 4: Maxing out credit on jewelry
        {
            'category': 'Shopping',
            'merchants': ['Tanishq', 'Malabar Gold', 'Kalyan Jewellers'],
            'amount_range': (50000, 200000),
            'hour_range': (10, 20),
            'weight': 0.2
        }
    ]

    def __init__(self, n_customers=1000):
        self.n_customers = n_customers
        # Assign random "profiles" to customers (wealthy, student, average)
        self.customer_profiles = self._generate_customer_profiles()

    def _generate_customer_profiles(self):
        profiles = []
        for _ in range(self.n_customers):
            p_type = np.random.choice(['student', 'professional', 'wealthy'], p=[0.3, 0.6, 0.1])
            if p_type == 'student':
                multiplier = 0.5
            elif p_type == 'professional':
                multiplier = 1.0
            else:
                multiplier = 3.0
            profiles.append({'id': _, 'type': p_type, 'multiplier': multiplier})
        return profiles

    def generate_transactions(self, n_transactions=50000, fraud_ratio=0.02):
        """Generate transactions with embedded fraud patterns"""
        print(f"Generating {n_transactions} transactions (Fraud ratio: {fraud_ratio*100}%)...")
        
        data = []
        start_date = datetime.now() - timedelta(days=90)
        
        n_fraud = int(n_transactions * fraud_ratio)
        n_legit = n_transactions - n_fraud
        
        # --- Generate Legitimate Transactions ---
        for _ in range(n_legit):
            customer = random.choice(self.customer_profiles)
            
            # Weighted category choice
            cat = random.choices(
                list(self.CATEGORIES.keys()), 
                weights=[25, 20, 15, 10, 5, 5, 5, 5, 10]
            )[0]
            
            merchant = random.choice(self.CATEGORIES[cat]['merchants'])
            
            # Amount based on category + customer profile
            base_min, base_max = self.CATEGORIES[cat]['range']
            amt = random.uniform(base_min, base_max) * customer['multiplier']
            
            # Valid hours (mostly day time)
            hour = int(np.random.normal(14, 4)) % 24  # Peak at 2 PM
            if hour < 6: hour += 6 # Shift extremely early hours
            
            date = start_date + timedelta(days=random.randint(0, 90), hours=hour, minutes=random.randint(0, 59))
            
            data.append({
                'amount': round(amt, 2),
                'merchant': merchant,
                'category': cat,
                'timestamp': date,
                'is_fraud': 0,
                'customer_id': customer['id']
            })

        # --- Generate Fraud Transactions ---
        for _ in range(n_fraud):
            customer = random.choice(self.customer_profiles)
            scenario = random.choices(self.FRAUD_SCENARIOS, weights=[s['weight'] for s in self.FRAUD_SCENARIOS])[0]
            
            merchant = random.choice(scenario['merchants'])
            min_amt, max_amt = scenario['amount_range']
            amt = random.uniform(min_amt, max_amt)
            
            min_h, max_h = scenario['hour_range']
            if min_h > max_h: # Crosses midnight
                hour = random.choice(list(range(min_h, 24)) + list(range(0, max_h + 1)))
            else:
                hour = random.randint(min_h, max_h)
                
            date = start_date + timedelta(days=random.randint(0, 90), hours=hour, minutes=random.randint(0, 59))
            
            data.append({
                # Fraudsters usually use round numbers or max out limits
                'amount': round(amt, -2) if random.random() > 0.3 else round(amt, 2), 
                'merchant': merchant,
                'category': scenario['category'],
                'timestamp': date,
                'is_fraud': 1,
                'customer_id': customer['id']
            })
            
        # Convert to DataFrame
        df = pd.DataFrame(data)
        
        # Shuffle
        df = df.sample(frac=1).reset_index(drop=True)
        
        return df

if __name__ == "__main__":
    gen = IndianDataGenerator()
    df = gen.generate_transactions(50000)
    print(df.head())
    print(df['is_fraud'].value_counts())
